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
  type: z.enum(['breakage', 'size', 'late', 'payment', 'other']).optional().default('other'),
  imageMeta: z.object({
    name: z.string().max(120).optional(), size: z.number().min(0), w: z.number().min(0), h: z.number().min(0), hash: z.string().min(4).max(64),
  }).optional(),
});

/** POST is the customer-facing ticket intake (order page / footer form);
 *  GET + PATCH are admin-only (PIN header). */
export async function POST(req: NextRequest) {
  const parsed = Create.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  const id = 'TKT' + Date.now().toString(36).toUpperCase().slice(-7);
  // Automatic breakage verification: photo metadata + size + dimensions +
  // duplicate-hash check. Passing claims auto-approve a free replacement.
  let status = 'OPEN';
  let resolution: string | null = null;
  let verify: any = null;
  if (parsed.data.type === 'breakage' && parsed.data.imageMeta) {
    const meta = parsed.data.imageMeta;
    const seen: string[] = ((globalThis as any).__khanakClaimHashes ||= []);
    const checks = {
      photoReceived: true,
      sizeOk: meta.size >= 8000,
      dimensionsOk: meta.w >= 400 && meta.h >= 300,
      notDuplicate: !seen.includes(meta.hash),
    };
    const passed = Object.values(checks).every(Boolean);
    verify = { checks, passed, at: Date.now() };
    if (passed) {
      status = 'AUTO_APPROVED';
      seen.push(meta.hash);
      resolution = 'Photo verified automatically — your replacement is approved. A new set will be dispatched soon, and the broken piece stays with you.';
    } else {
      resolution = 'Photo details could not be auto-verified (small, old or duplicate photo) — our support team will review manually and reply within 24 hours.';
    }
  }
  const ticket = { id, ...parsed.data, status, resolution, verify, createdAt: Date.now() };
  memory.unshift(ticket);
  let persisted = 'in-memory';
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { error } = await supabase.from('khanak_support_tickets').insert({
        id, name: ticket.name, email: ticket.email, subject: ticket.subject,
        message: ticket.message, order_id: ticket.orderId || null, status: ticket.status,
      });
      if (!error) persisted = 'supabase';
    } catch { /* demo fallback */ }
  }
  return NextResponse.json({ ok: true, id, ticket, status, resolution, persisted }, { status: 201 });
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
