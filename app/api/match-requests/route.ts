import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseServer } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
const memory: any[] = ((globalThis as any).__khanakMatchRequests ||= []);

const Body = z.object({
  customerName: z.string().optional().default(''),
  email: z.string().optional().default(''),
  phone: z.string().optional().default(''),
  shadeName: z.string().min(1),
  shadeCss: z.string().optional(),
  style: z.string().min(1),
  finish: z.string().optional(),
  size: z.string().optional(),
}).passthrough();

/** Customer creates a lehenga shade-match request. Persisted to Supabase
 *  `khanak_match_requests` when configured, else the in-memory book —
 *  either way the admin panel can review/approve it. */
export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  const id = 'MR' + Date.now().toString(36).toUpperCase().slice(-7);
  const row = { id, ...parsed.data, status: 'PENDING', createdAt: Date.now() };
  memory.unshift(row);
  let persisted = 'in-memory';
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { error } = await supabase.from('khanak_match_requests').insert({
        id, customer_name: row.customerName, email: row.email, phone: row.phone,
        shade_name: row.shadeName, shade_css: row.shadeCss || null, style: row.style,
        finish: row.finish || null, size: row.size || null, status: 'PENDING',
      });
      if (!error) persisted = 'supabase';
    } catch { /* demo fallback */ }
  }
  return NextResponse.json({ ok: true, id, request: row, persisted }, { status: 201 });
}

export async function GET() {
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { data, error } = await supabase.from('khanak_match_requests').select('*').order('created_at', { ascending: false }).limit(50);
      if (!error && data) {
        const mapped = data.map((r: any) => ({
          id: r.id, customerName: r.customer_name, email: r.email, phone: r.phone,
          shadeName: r.shade_name, shadeCss: r.shade_css, style: r.style, finish: r.finish,
          size: r.size, status: r.status, createdAt: new Date(r.created_at).getTime(),
        }));
        return NextResponse.json({ requests: mapped, count: mapped.length, source: 'supabase' });
      }
    } catch { /* fall through */ }
  }
  return NextResponse.json({ requests: memory, count: memory.length, source: 'in-memory' });
}
