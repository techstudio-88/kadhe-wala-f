import { NextRequest, NextResponse } from 'next/server';

/** Role-based admin gate.
 *  - super   : ADMIN_PIN (demo default 'khanak123') — full access
 *  - orders  : ADMIN_ORDERS_PIN — orders & dispatch only
 *  - support : ADMIN_SUPPORT_PIN — shade-match requests & support tickets
 *  Send the PIN as the `x-admin-pin` header. Set real PINs in Vercel env
 *  before production. */
export type AdminRole = 'super' | 'orders' | 'support';

function pinTable(): { pin: string; role: AdminRole }[] {
  const table: { pin: string; role: AdminRole }[] = [
    { pin: process.env.ADMIN_PIN || 'khanak123', role: 'super' },
  ];
  if (process.env.ADMIN_ORDERS_PIN) table.push({ pin: process.env.ADMIN_ORDERS_PIN, role: 'orders' });
  if (process.env.ADMIN_SUPPORT_PIN) table.push({ pin: process.env.ADMIN_SUPPORT_PIN, role: 'support' });
  return table;
}

export function adminRole(req: NextRequest): AdminRole | null {
  const got = req.headers.get('x-admin-pin');
  if (!got) return null;
  return pinTable().find((p) => p.pin === got)?.role || null;
}

export function adminPinOk(req: NextRequest): boolean {
  return adminRole(req) !== null;
}

export const pinError = () =>
  NextResponse.json({ error: 'Unauthorized — invalid admin PIN.' }, { status: 401 });

export const roleError = () =>
  NextResponse.json({ error: 'Forbidden — this action requires a higher admin role.' }, { status: 403 });

/** Returns null when the caller's role is allowed, else a 401/403 response. */
export function denyUnless(req: NextRequest, roles: AdminRole[]): NextResponse | null {
  const role = adminRole(req);
  if (!role) return pinError();
  if (!roles.includes(role)) return roleError();
  return null;
}
