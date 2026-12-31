import { NextResponse } from 'next/server';
import { getSupabaseServer } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET() {
  const supabase = getSupabaseServer();
  let db: string = supabase ? 'supabase-configured' : 'local-demo';
  if (supabase) {
    try {
      const { error } = await supabase.from('khanak_products').select('id', { count: 'exact', head: true });
      db = error ? 'supabase-unreachable' : 'supabase-connected';
    } catch { db = 'supabase-unreachable'; }
  }
  return NextResponse.json({ ok: true, service: 'khanak', time: new Date().toISOString(), db });
}
