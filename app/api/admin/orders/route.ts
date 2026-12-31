import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServer } from '@/lib/supabase';
import { denyUnless } from '@/lib/adminGuard';

export const dynamic = 'force-dynamic';
const memory: any[] = ((globalThis as any).__khanakOrders ||= []);

/** Admin order list: Supabase `khanak_orders` when configured, else the
 *  in-memory book shared with POST /api/orders. */
export async function GET(req: NextRequest) {
  const deny = denyUnless(req, ['super', 'orders']);
  if (deny) return deny;
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { data, error } = await supabase.from('khanak_orders').select('*').order('created_at', { ascending: false }).limit(100);
      if (!error && data && data.length) {
        const orders = data.map((r: any) => ({
          id: r.id, name: r.customer_name, phone: r.phone, address: r.address, pincode: r.pincode,
          city: r.city, payment: r.payment, total: Number(r.total), items: r.items || [],
          hub: r.hub, hasCustom: r.has_custom, status: r.status || 'CONFIRMED',
          createdAt: new Date(r.created_at).getTime(),
        }));
        return NextResponse.json({ orders, count: orders.length, source: 'supabase' });
      }
    } catch { /* fall through */ }
  }
  return NextResponse.json({ orders: memory, count: memory.length, source: 'in-memory' });
}
