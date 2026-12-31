import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseServer } from '@/lib/supabase';
import { denyUnless } from '@/lib/adminGuard';

export const dynamic = 'force-dynamic';

// In-memory book (demo). Mirrored to Supabase `khanak_seller_applications`
// when env keys are configured.
const memory: any[] = ((globalThis as any).__khanakSellers ||= []);

const Body = z.object({
  businessType: z.enum(['Retail Shop (Dukandaar)', 'Wholesale / Godown', 'Karkhana / Manufacturer', 'Boutique / Designer']),
  businessName: z.string().min(2).max(80),
  ownerName: z.string().min(2).max(60),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  whatsapp: z.string().regex(/^[6-9]\d{9}$/).optional().or(z.literal('')),
  email: z.string().email().optional().or(z.literal('')),
  city: z.string().min(2).max(60),
  pincode: z.string().regex(/^\d{6}$/).optional().or(z.literal('')),
  gstin: z.string().max(20).optional().or(z.literal('')),
  categories: z.array(z.string()).max(12).default([]),
  capacity: z.string().max(40).optional().or(z.literal('')),
  years: z.string().max(40).optional().or(z.literal('')),
  message: z.string().max(600).optional().or(z.literal('')),
});

/** Public seller onboarding submission from /sell. */
export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid application', details: parsed.error.flatten() }, { status: 422 });
  const d = parsed.data;
  const application = {
    id: 'SEL' + Date.now().toString(36).toUpperCase().slice(-6),
    businessType: d.businessType, businessName: d.businessName.trim(), ownerName: d.ownerName.trim(),
    phone: d.phone, whatsapp: d.whatsapp || d.phone, email: d.email || '', city: d.city.trim(),
    pincode: d.pincode || '', gstin: (d.gstin || '').toUpperCase(), categories: d.categories,
    capacity: d.capacity || '', years: d.years || '', message: d.message || '',
    status: 'PENDING', createdAt: Date.now(),
  };
  memory.unshift(application);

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
