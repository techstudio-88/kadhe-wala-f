import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { enrolReminder, cancelReminder, reminderStats } from '@/lib/reminderBook';

export const dynamic = 'force-dynamic';

const Body = z.object({
  phone: z.string().min(10).max(15),
  name: z.string().max(60).optional().or(z.literal('')),
  productName: z.string().max(120).optional().or(z.literal('')),
  cartValue: z.number().min(0).max(10000000).optional(),
  clear: z.boolean().optional(),
});

/** Storefront enrolment for automatic cart-waiting WhatsApp reminders.
 *  Called (debounced by signature) whenever a signed-in cart changes;
 *  `clear: true` stops reminders when the cart empties. */
export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'Invalid reminder payload.' }, { status: 422 });
  const d = parsed.data;
  if (d.clear) {
    await cancelReminder(d.phone);
    return NextResponse.json({ ok: true, cleared: true, stats: reminderStats() });
  }
  const r = await enrolReminder({ phone: d.phone, name: d.name || '', productName: d.productName || '', cartValue: d.cartValue || 0 });
  if (!r) return NextResponse.json({ ok: false, error: 'Enter a valid 10-digit mobile number.' }, { status: 422 });
  return NextResponse.json({ ok: true, stats: reminderStats() });
}

export async function GET() {
  return NextResponse.json({ ok: true, stats: reminderStats() });
}
