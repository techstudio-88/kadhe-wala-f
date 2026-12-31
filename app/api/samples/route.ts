import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseServer } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
const memory: any[] = ((globalThis as any).__khanakSamples ||= []);

const Body = z.object({
  boutique: z.string().min(2), owner: z.string().optional().default(''),
  phone: z.string().regex(/^[6-9]\d{9}$/), city: z.string().min(2),
  interest: z.string().min(2), quantity: z.number().int().min(0).max(1000000),
});

export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  const ref = 'SMP' + Date.now().toString(36).toUpperCase().slice(-6);
  const lead = { ...parsed.data, ref, createdAt: Date.now(), status: 'KARKHANA_CALLBACK_QUEUED' };
  memory.unshift(lead);
  let persisted = 'in-memory';
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { error } = await supabase.from('khanak_sample_requests').insert({
        ref, boutique: lead.boutique, owner: lead.owner, phone: lead.phone, city: lead.city,
        interest: lead.interest, quantity: lead.quantity,
      });
      if (!error) persisted = 'supabase';
    } catch { /* demo fallback */ }
  }
  return NextResponse.json({ ok: true, ref, lead, persisted }, { status: 201 });
}

export function GET() {
  return NextResponse.json({ leads: memory, count: memory.length });
}
