import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseServer } from '@/lib/supabase';
import { adminRole, denyUnless } from '@/lib/adminGuard';
import { logAudit } from '@/lib/auditBook';

export const dynamic = 'force-dynamic';
const memory: any[] = ((globalThis as any).__khanakSupportTickets ||= []);

const Create = z.object({
  name: z.string().optional().default(''),
  email: z.string().optional().default(''),
  subject: z.string().min(2),
  message: z.string().min(5),
  orderId: z.string().optional(),
});

/** POST is the customer-facing ticket intake (order page / footer form);
 *  GET + PATCH are admin-only (PIN header). */
export async function POST(req: NextRequest) {
  const parsed = Create.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  const id = 'TKT' + Date.now().toString(36).toUpperCase().slice(-7);
  const ticket = { id, ...parsed.data, status: 'OPEN', createdAt: Date.now() };
  memory.unshift(ticket);
  let persisted = 'in-memory';
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { error } = await supabase.from('khanak_support_tickets').insert({
        id, name: ticket.name, email: ticket.email, subject: ticket.subject,
        message: ticket.message, order_id: ticket.orderId || null, status: 'OPEN',
      });
      if (!error) persisted = 'supabase';
    } catch { /* demo fallback */ }
  }
  return NextResponse.json({ ok: true, id, ticket, persisted }, { status: 201 });
}

export async function GET(req: NextRequest) {
  const deny = denyUnless(req, ['super', 'support']);
  if (deny) return deny;
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { data, error } = await supabase.from('khanak_support_tickets').select('*').order('created_at', { ascending: false }).limit(100);
      if (!error && data && data.length) {
        const tickets = data.map((r: any) => ({
          id: r.id, name: r.name, email: r.email, subject: r.subject, message: r.message,
          orderId: r.order_id, status: r.status, createdAt: new Date(r.created_at).getTime(),
        }));
        return NextResponse.json({ tickets, count: tickets.length, source: 'supabase' });
      }
    } catch { /* fall through */ }
  }
  return NextResponse.json({ tickets: memory, count: memory.length, source: 'in-memory' });
}

export async function PATCH(req: NextRequest) {
  const deny = denyUnless(req, ['super', 'support']);
  if (deny) return deny;
  const parsed = z.object({ id: z.string().min(1), status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED']) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  const { id, status } = parsed.data;
  logAudit(adminRole(req) || 'super', 'Support ticket ' + status, id);
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { error } = await supabase.from('khanak_support_tickets').update({ status }).eq('id', id);
      if (!error) return NextResponse.json({ ok: true, id, status, persisted: 'supabase' });
    } catch { /* fall through */ }
  }
  const ticket = memory.find((t) => t.id === id);
  if (ticket) { ticket.status = status; return NextResponse.json({ ok: true, id, status, persisted: 'in-memory' }); }
  return NextResponse.json({ ok: true, id, status, persisted: 'client-device-ticket' });
}
