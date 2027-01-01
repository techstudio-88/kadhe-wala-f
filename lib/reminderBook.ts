import { getSupabaseServer } from '@/lib/supabase';
import { inr } from '@/lib/format';

// Automatic "your cart is waiting" WhatsApp reminders.
// The storefront enrols a signed-in customer's phone while their cart has
// items. A daily cron (Vercel Cron -> /api/cron/cart-reminders) sends the
// reminder from the business WhatsApp (OpenWA gateway) every 2 days until
// the cart empties or an order is placed. Stored in-memory and mirrored to
// Supabase `khanak_cart_reminders` when configured, so enrolments survive
// serverless restarts.

export interface CartReminder {
  phone: string;
  name: string;
  productName: string;
  cartValue: number;
  enrolledAt: number;
  lastSentAt: number;
  nextAt: number;
  sentCount: number;
  active: boolean;
}

const TWO_DAYS = 2 * 24 * 3600 * 1000;
const TABLE = 'khanak_cart_reminders';

function book(): Map<string, CartReminder> {
  const g = globalThis as any;
  g.__khanakReminders ||= new Map<string, CartReminder>();
  return g.__khanakReminders as Map<string, CartReminder>;
}

const norm = (p: string) => (p || '').replace(/\D/g, '').slice(-10);

async function mirror(r: CartReminder): Promise<void> {
  try {
    const sb = getSupabaseServer();
    if (!sb) return;
    await sb.from(TABLE).upsert({
      phone: r.phone,
      name: r.name,
      product_name: r.productName,
      cart_value: Math.round(r.cartValue),
      enrolled_at: r.enrolledAt,
      last_sent_at: r.lastSentAt || null,
      next_at: r.nextAt,
      sent_count: r.sentCount,
      active: r.active,
      updated_at: Date.now(),
    }, { onConflict: 'phone' });
  } catch { /* table may not exist yet — memory book remains authoritative */ }
}

export async function enrolReminder(input: { phone: string; name?: string; productName?: string; cartValue?: number }): Promise<CartReminder | null> {
  const phone = norm(input.phone);
  if (!/^[6-9]\d{9}$/.test(phone)) return null;
  const now = Date.now();
  const b = book();
  const ex = b.get(phone);
  const r: CartReminder = ex
    ? { ...ex, name: input.name || ex.name, productName: input.productName || ex.productName, cartValue: input.cartValue ?? ex.cartValue, active: true }
    : { phone, name: input.name || '', productName: input.productName || 'your bangles', cartValue: input.cartValue || 0, enrolledAt: now, lastSentAt: 0, nextAt: now + TWO_DAYS, sentCount: 0, active: true };
  b.set(phone, r);
  void mirror(r);
  return r;
}

export async function cancelReminder(phoneRaw: string): Promise<CartReminder | null> {
  const phone = norm(phoneRaw);
  const r = book().get(phone);
  if (r) {
    r.active = false;
    void mirror(r);
    return r;
  }
  try {
    const sb = getSupabaseServer();
    if (sb) await sb.from(TABLE).update({ active: false, updated_at: Date.now() }).eq('phone', phone);
  } catch { /* ignore */ }
  return null;
}

/** Due reminders — Supabase first (durable), in-memory fallback. */
export async function dueReminders(now = Date.now()): Promise<CartReminder[]> {
  try {
    const sb = getSupabaseServer();
    if (sb) {
      const { data, error } = await sb.from(TABLE).select('*').eq('active', true).lte('next_at', now).limit(200);
      if (!error && data && data.length) {
        return data.map((x: any) => ({
          phone: String(x.phone),
          name: x.name || '',
          productName: x.product_name || 'your bangles',
          cartValue: Number(x.cart_value || 0),
          enrolledAt: Number(x.enrolled_at || now),
          lastSentAt: Number(x.last_sent_at || 0),
          nextAt: Number(x.next_at || now),
          sentCount: Number(x.sent_count || 0),
          active: true,
        }));
      }
    }
  } catch { /* fall through to memory */ }
  return [...book().values()].filter((r) => r.active && r.nextAt <= now);
}

export async function markReminderSent(phoneRaw: string, now = Date.now()): Promise<void> {
  const phone = norm(phoneRaw);
  const r = book().get(phone);
  if (r) {
    r.lastSentAt = now;
    r.sentCount += 1;
    r.nextAt = now + TWO_DAYS;
    void mirror(r);
    return;
  }
  try {
    const sb = getSupabaseServer();
    if (sb) {
      const { data } = await sb.from(TABLE).select('sent_count').eq('phone', phone).maybeSingle();
      await sb.from(TABLE).update({ last_sent_at: now, sent_count: Number(data?.sent_count || 0) + 1, next_at: now + TWO_DAYS, updated_at: now }).eq('phone', phone);
    }
  } catch { /* ignore */ }
}

export function reminderStats() {
  const all = [...book().values()];
  const now = Date.now();
  return {
    enrolled: all.filter((r) => r.active).length,
    totalSent: all.reduce((a, r) => a + r.sentCount, 0),
    dueNow: all.filter((r) => r.active && r.nextAt <= now).length,
  };
}

export function reminderMessage(r: CartReminder): string {
  const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://khanak.in').replace(/\/$/, '');
  const first = (r.name || '').trim().split(' ')[0];
  return `Namaste${first ? ` ${first}` : ''}! Your cart is waiting at Khanak — ${r.productName}${r.cartValue > 0 ? ` (worth ${inr(r.cartValue)})` : ''} is saved for you. Complete your order here: ${site}/cart\nNeed help with size or anything? Just reply to this message. — Team Khanak`;
}
