import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseServer } from '@/lib/supabase';
import { adminRole, denyUnless } from '@/lib/adminGuard';
import { logAudit } from '@/lib/auditBook';

export const dynamic = 'force-dynamic';
const memory: any[] = ((globalThis as any).__khanakOrders ||= []);

const STATUSES = ['CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'] as const;

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const deny = denyUnless(req, ['super', 'orders']);
  if (deny) return deny;
  const { id } = await params;
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { data } = await supabase.from('khanak_orders').select('*').eq('id', id).maybeSingle();
      if (data) return NextResponse.json({ order: data, source: 'supabase' });
    } catch { /* fall through */ }
  }
  const order = memory.find((o) => o.id === id);
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  return NextResponse.json({ order, source: 'in-memory' });
}

/** Status update + dispatch control. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const deny = denyUnless(req, ['super', 'orders']);
  if (deny) return deny;
  const { id } = await params;
  const parsed = z.object({ status: z.enum(STATUSES), note: z.string().optional() }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  const { status, note } = parsed.data;
  logAudit(adminRole(req) || 'super', 'Order status → ' + status, id, note || '');

  // Customer status email (best-effort, never blocks the admin action).
  void (async () => {
    try {
      const { sendMail, orderStatusEmail } = await import('@/lib/mailer');
      let ord: any = memory.find((o) => o.id === id);
      const sb2 = getSupabaseServer();
      if (!ord && sb2) { const { data } = await sb2.from('khanak_orders').select('*').eq('id', id).maybeSingle(); ord = data; }
      const email = ord?.email || ord?.customer_email;
      if (email) { const m = orderStatusEmail({ ...ord, id }, status); await sendMail({ to: email, subject: m.subject, html: m.html }); }
    } catch { /* best-effort */ }
  })();

  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { error } = await supabase.from('khanak_orders').update({ status }).eq('id', id);
      if (!error) return NextResponse.json({ ok: true, id, status, note: note || null, persisted: 'supabase' });
    } catch { /* fall through */ }
  }
  const order = memory.find((o) => o.id === id);
  if (order) { order.status = status; if (note) order.adminNote = note; return NextResponse.json({ ok: true, id, status, persisted: 'in-memory' }); }
  // Order may exist only on the customer's device (localStorage demo):
  // accept the update so the admin UI stays honest about what it saved.
  return NextResponse.json({ ok: true, id, status, persisted: 'client-device-order', note: note || null });
}
