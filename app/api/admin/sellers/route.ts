import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseServer } from '@/lib/supabase';
import { adminRole, denyUnless } from '@/lib/adminGuard';
import { logAudit } from '@/lib/auditBook';

export const dynamic = 'force-dynamic';

const memory: any[] = ((globalThis as any).__khanakSellers ||= []);

const Patch = z.object({
  id: z.string().min(1),
  status: z.enum(['APPROVED', 'REJECTED', 'PENDING']),
});

/** Seller application decision — Super Admin only. Logged to the audit trail. */
export async function PATCH(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  const parsed = Patch.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid patch', details: parsed.error.flatten() }, { status: 422 });
  const { id, status } = parsed.data;
  const idx = memory.findIndex((s) => s.id === id);
  if (idx >= 0) memory[idx] = { ...memory[idx], status };

  const supabase = getSupabaseServer();
  if (supabase) {
    try { await supabase.from('khanak_seller_applications').update({ status }).eq('id', id); } catch { /* memory book already updated */ }
  }
  const app = idx >= 0 ? memory[idx] : null;
  logAudit(adminRole(req) || 'super', `Seller application ${status}`, id, app ? `${app.businessName} (${app.city})` : '');
  if (status === 'APPROVED' && app?.email) {
    void (async () => {
      try {
        const { sendMail, sellerApprovedEmail } = await import('@/lib/mailer');
        const m = sellerApprovedEmail(app, (app as any).lang === 'hi' ? 'hi' : 'en');
        await sendMail({ to: app.email, subject: m.subject, html: m.html });
      } catch { /* best-effort */ }
    })();
  }
  return NextResponse.json({ ok: true, id, status, application: app });
}
