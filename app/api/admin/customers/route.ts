import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { adminRole, denyUnless } from '@/lib/adminGuard';
import { logAudit } from '@/lib/auditBook';
import { customerBook, setCustomerStatus, type CustomerStatus } from '@/lib/customerBook';

export const dynamic = 'force-dynamic';

const ordersMemory: any[] = ((globalThis as any).__khanakOrders ||= []);

/** Customer roster for the admin panel: everyone who has ordered (aggregated
 *  from the order book) merged with the control book (hold/ban states). */
export async function GET(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  const byPhone = new Map<string, any>();
  for (const o of ordersMemory) {
    const phone = String(o.phone || '').replace(/\D/g, '').slice(-10);
    if (!phone) continue;
    const cur = byPhone.get(phone) || {
      phone, name: o.name || '', email: '', status: 'NORMAL' as CustomerStatus,
      ordersCount: 0, totalSpent: 0, firstAt: o.createdAt || Date.now(), lastAt: o.createdAt || Date.now(),
    };
    cur.ordersCount += 1;
    cur.totalSpent += Number(o.total || 0);
    cur.firstAt = Math.min(cur.firstAt, o.createdAt || cur.firstAt);
    cur.lastAt = Math.max(cur.lastAt, o.createdAt || cur.lastAt);
    if (o.name) cur.name = o.name;
    byPhone.set(phone, cur);
  }
  for (const rec of customerBook()) {
    const phone = rec.phone || rec.email;
    if (!phone) continue;
    const cur = byPhone.get(phone);
    if (cur) {
      cur.status = rec.status;
      if (rec.email) cur.email = rec.email;
      if (rec.name && !cur.name) cur.name = rec.name;
    } else {
      byPhone.set(phone, {
        phone: rec.phone, email: rec.email, name: rec.name, status: rec.status,
        ordersCount: 0, totalSpent: 0, firstAt: rec.updatedAt, lastAt: rec.updatedAt,
      });
    }
  }
  const customers = [...byPhone.values()].sort((a, b) => b.lastAt - a.lastAt);
  return NextResponse.json({ customers, count: customers.length });
}

const Patch = z.object({
  phone: z.string().optional(),
  email: z.string().optional(),
  name: z.string().optional(),
  status: z.enum(['NORMAL', 'HOLD', 'BANNED']),
}).refine((v) => v.phone || v.email, { message: 'phone or email required' });

/** Set a customer's control state. HOLD = browse/login fine, ordering blocked.
 *  BANNED = login itself refused. Default back to NORMAL to restore. */
export async function PATCH(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  const parsed = Patch.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid patch', details: parsed.error.flatten() }, { status: 422 });
  const rec = setCustomerStatus(
    { phone: parsed.data.phone, email: parsed.data.email, name: parsed.data.name },
    parsed.data.status,
  );
  logAudit(adminRole(req) || 'super', 'Customer status → ' + parsed.data.status, rec.phone || rec.email, rec.name || '');
  return NextResponse.json({ ok: true, customer: rec });
}
