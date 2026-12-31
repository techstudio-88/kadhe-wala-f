import { NextRequest } from 'next/server';

/** Demo admin gate: PIN from ADMIN_PIN env, default 'khanak123' for the
 *  zero-config demo. Send it as the `x-admin-pin` header. Set ADMIN_PIN in
 *  Vercel before real use. */
export function adminPinOk(req: NextRequest): boolean {
  const expected = process.env.ADMIN_PIN || 'khanak123';
  return req.headers.get('x-admin-pin') === expected;
}
export const pinError = () =>
  new Response(JSON.stringify({ error: 'Unauthorized — invalid admin PIN.' }), { status: 401, headers: { 'content-type': 'application/json' } });
