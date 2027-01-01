import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseServer } from '@/lib/supabase';
import { isPhoneVerified } from '@/lib/otpBook';
import { denyUnless } from '@/lib/adminGuard';

export const dynamic = 'force-dynamic';

// In-memory book (demo). Mirrored to Supabase `khanak_seller_applications`
// when env keys are configured.
const memory: any[] = ((globalThis as any).__khanakSellers ||= []);

const Body = z.object({
  businessType: z.enum(['Retail Shop', 'Wholesale / Godown', 'Karkhana / Manufacturer', 'Boutique / Designer']),
  businessName: z.string().min(2).max(80),
  ownerName: z.string().min(2).max(60),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  whatsapp: z.string().regex(/^[6-9]\d{9}$/).optional().or(z.literal('')),
  email: z.string().email('Enter a valid business email — all updates will be sent here.'),
  city: z.string().min(2).max(60),
  pincode: z.string().regex(/^\d{6}$/).optional().or(z.literal('')),
  gstin: z.string().trim().transform((s) => s.toUpperCase()).pipe(z.string().regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/, 'Invalid GSTIN format — enter the 15-digit GST number.')),
  categories: z.array(z.string()).max(12).default([]),
  capacity: z.string().max(40).optional().or(z.literal('')),
  years: z.string().max(40).optional().or(z.literal('')),
  message: z.string().max(600).optional().or(z.literal('')),
  details: z.record(z.string().max(200)).optional().default({}),
  lang: z.enum(['en', 'hi']).optional().default('en'),
});

/** Public seller onboarding submission from /sell. */
export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid application', details: parsed.error.flatten() }, { status: 422 });
  const d = parsed.data;
  const effectiveWa = (d.whatsapp || d.phone || '').replace(/\s/g, '');
  if (!isPhoneVerified(effectiveWa)) {
    return NextResponse.json({ error: 'Please verify your WhatsApp number with OTP first — then your application will be submitted.', needsOtp: true }, { status: 403 });
  }
  const application = {
    id: 'SEL' + Date.now().toString(36).toUpperCase().slice(-6),
    businessType: d.businessType, businessName: d.businessName.trim(), ownerName: d.ownerName.trim(),
    phone: d.phone, whatsapp: effectiveWa, whatsappSameAsPhone: !d.whatsapp, email: d.email, city: d.city.trim(),
    pincode: d.pincode || '', gstin: d.gstin, categories: d.categories,
    capacity: d.capacity || '', years: d.years || '',
    message: [d.message || '', ...Object.entries(d.details || {}).map(([k, v]) => `${k}: ${v}`)].filter(Boolean).join(' | '),
    details: d.details || {}, lang: d.lang || 'en',
    status: 'PENDING', createdAt: Date.now(),
  };
  memory.unshift(application);

  // Instant designed welcome email (English/Hindi by the seller's chosen language).
  void (async () => {
    try {
      const { sendMail, sellerWelcomeEmail } = await import('@/lib/mailer');
      const m = sellerWelcomeEmail(application, (d.lang as 'en' | 'hi') || 'en');
      await sendMail({ to: application.email, subject: m.subject, html: m.html });
    } catch { /* best-effort */ }
  })();

  let persisted = 'in-memory';
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { error } = await supabase.from('khanak_seller_applications').insert({
        id: application.id, business_type: application.businessType, business_name: application.businessName,
        owner_name: application.ownerName, phone: application.phone, whatsapp: application.whatsapp,
        email: application.email, city: application.city, pincode: application.pincode, gstin: application.gstin,
        categories: application.categories, capacity: application.capacity, years: application.years,
        message: application.message, status: 'PENDING',
      });
      if (!error) persisted = 'supabase';
    } catch { /* in-memory book remains authoritative for the demo */ }
  }
  return NextResponse.json({ ok: true, id: application.id, application, persisted }, { status: 201 });
}

/** Admin list (Super Admin + Support). */
export async function GET(req: NextRequest) {
  // Public status lookup — seller tracks their own application by ID + phone
  const sid = req.nextUrl.searchParams.get('id');
  const sphone = (req.nextUrl.searchParams.get('phone') || '').replace(/\D/g, '');
  if (sid && sphone) {
    const found = memory.find((a: any) => a.id === sid && String(a.phone || '').replace(/\D/g, '') === sphone);
    if (!found) return NextResponse.json({ found: false }, { status: 404 });
    return NextResponse.json({
      found: true, id: found.id, status: found.status || 'PENDING',
      businessName: found.businessName || '', businessType: found.businessType || '',
      categories: found.categories || [], city: found.city || '', createdAt: found.createdAt || '',
    });
  }
  const deny = denyUnless(req, ['super', 'support']);
  if (deny) return deny;
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { data, error } = await supabase.from('khanak_seller_applications').select('*').order('created_at', { ascending: false }).limit(200);
      if (!error && data && data.length) {
        const applications = data.map((r: any) => ({
          id: r.id, businessType: r.business_type, businessName: r.business_name, ownerName: r.owner_name,
          phone: r.phone, whatsapp: r.whatsapp || '', email: r.email || '', city: r.city, pincode: r.pincode || '',
          gstin: r.gstin || '', categories: r.categories || [], capacity: r.capacity || '', years: r.years || '',
          message: r.message || '', status: r.status, createdAt: new Date(r.created_at).getTime(),
        }));
        return NextResponse.json({ applications, count: applications.length, source: 'supabase' });
      }
    } catch { /* fall through */ }
  }
  return NextResponse.json({ applications: memory, count: memory.length, source: 'in-memory' });
}
