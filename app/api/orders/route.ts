import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseServer } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

// In-memory order book (demo). When Supabase env vars are set, orders are
// mirrored into the `khanak_orders` table (see supabase/schema.sql).
const memory: any[] = ((globalThis as any).__khanakOrders ||= []);

const Item = z.object({
  key: z.string(), productId: z.string(), name: z.string(), pack: z.string().optional(),
  price: z.number().nonnegative(), mrp: z.number().nonnegative().optional(), qty: z.number().int().min(1).max(999),
  size: z.string(), etaLabel: z.string().optional(), instant: z.boolean().optional(),
  art: z.string().optional(), colors: z.array(z.string()).optional(),
  personalisation: z.object({ brideName: z.string(), groomNote: z.string().optional(), weddingDate: z.string().optional(), boxColor: z.string().optional() }).optional(),
  custom: z.object({ shadeName: z.string(), shadeCss: z.string().optional(), style: z.string().optional() }).optional(),
}).passthrough();

const OrderIn = z.object({
  id: z.string().min(3), name: z.string().min(2), phone: z.string().regex(/^[6-9]\d{9}$/),
  address: z.string().min(5), pincode: z.string().regex(/^\d{6}$/), city: z.string().min(2),
  payment: z.enum(['UPI', 'COD', 'Card']), total: z.number().nonnegative(),
  subtotal: z.number().nonnegative().optional(), discount: z.number().optional(),
  deliveryFee: z.number().optional(), handlingFee: z.number().optional(), engravingFee: z.number().optional(),
  promoCode: z.string().optional(), etaLabel: z.string().optional(), hub: z.string().optional(),
  hasCustom: z.boolean().optional(), createdAt: z.number().optional(),
  items: z.array(Item).min(1),
}).passthrough();

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = OrderIn.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid order', details: parsed.error.flatten() }, { status: 422 });
  const order = { ...parsed.data, createdAt: parsed.data.createdAt || Date.now(), status: 'CONFIRMED' };
  memory.unshift(order);

  let persisted = 'in-memory';
  const supabase = getSupabaseServer();
  if (supabase) {
    try {
      const { error } = await supabase.from('khanak_orders').insert({
        id: order.id, customer_name: order.name, phone: order.phone, address: order.address,
        pincode: order.pincode, city: order.city, payment: order.payment, total: order.total,
        items: order.items, hub: order.hub || null, has_custom: !!order.hasCustom,
      });
      if (!error) persisted = 'supabase';
    } catch { /* fall back to in-memory only */ }
  }
  // Designed confirmation + payment email (best-effort, never blocks).
  const mailTo = (order as any).email as string | undefined;
  if (mailTo?.includes('@')) {
    void (async () => {
      try {
        const { sendMail, orderPlacedEmail } = await import('@/lib/mailer');
        const m = orderPlacedEmail(order);
        await sendMail({ to: mailTo, subject: m.subject, html: m.html });
      } catch { /* best-effort */ }
    })();
  }
  return NextResponse.json({ ok: true, order, persisted }, { status: 201 });
}

export function GET() {
  return NextResponse.json({ orders: memory, count: memory.length });
}
