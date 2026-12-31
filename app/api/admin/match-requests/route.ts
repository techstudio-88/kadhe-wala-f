import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseServer } from '@/lib/supabase';
import { adminRole, denyUnless } from '@/lib/adminGuard';
import { logAudit } from '@/lib/auditBook';

export const dynamic = 'force-dynamic';
const memory: any[] = ((globalThis as any).__khanakMatchRequests ||= []);

export async function GET(req: NextRequest) {
  const deny = denyUnless(req, ['super', 'support']);
  if (deny) return deny;
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { data, error } = await supabase.from('khanak_match_requests').select('*').order('created_at', { ascending: false }).limit(100);
      if (!error && data && data.length) {
        const requests = data.map((r: any) => ({
          id: r.id, customerName: r.customer_name, email: r.email, phone: r.phone,
          shadeName: r.shade_name, shadeCss: r.shade_css, style: r.style, finish: r.finish,
          size: r.size, status: r.status, createdAt: new Date(r.created_at).getTime(),
        }));
        return NextResponse.json({ requests, count: requests.length, source: 'supabase' });
      }
    } catch { /* fall through */ }
  }
  return NextResponse.json({ requests: memory, count: memory.length, source: 'in-memory' });
}

/** Review decision: APPROVED / REJECTED / IN_PROGRESS. */
export async function PATCH(req: NextRequest) {
  const deny = denyUnless(req, ['super', 'support']);
  if (deny) return deny;
  const parsed = z.object({ id: z.string().min(1), status: z.enum(['PENDING', 'IN_PROGRESS', 'APPROVED', 'REJECTED']) }).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  const { id, status } = parsed.data;
  logAudit(adminRole(req) || 'super', 'Shade-match request ' + status, id);

  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { error } = await supabase.from('khanak_match_requests').update({ status }).eq('id', id);
      if (!error) return NextResponse.json({ ok: true, id, status, persisted: 'supabase' });
    } catch { /* fall through */ }
  }
  const row = memory.find((r) => r.id === id);
  if (row) { row.status = status; return NextResponse.json({ ok: true, id, status, persisted: 'in-memory' }); }
  return NextResponse.json({ ok: true, id, status, persisted: 'client-device-request' });
}
