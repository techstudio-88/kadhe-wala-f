import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { adminRole, denyUnless } from '@/lib/adminGuard';
import { addCoupon, deleteCoupon, getCoupons } from '@/lib/couponBook';
import { logAudit } from '@/lib/auditBook';

export const dynamic = 'force-dynamic';

const Body = z.object({
  code: z.string().trim().transform((s) => s.toUpperCase()).pipe(z.string().regex(/^[A-Z0-9]{3,16}$/, 'Code must be 3–16 letters/numbers')),
  label: z.string().trim().min(3).max(80),
  kind: z.enum(['pct', 'flat']),
  value: z.number().int().min(1).max(90),
  min: z.number().int().min(0).max(1000000).default(0),
  cap: z.number().int().min(0).max(1000000).optional(),
});

async function list() { return NextResponse.json({ promos: getCoupons() }); }

export async function GET(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  return list();
}

/** Create or update a coupon — Super Admin only. */
export async function POST(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid coupon', details: parsed.error.flatten() }, { status: 422 });
  const p = parsed.data;
  const promos = addCoupon({ code: p.code, label: p.label, kind: p.kind, value: p.value, min: p.min, ...(p.cap ? { cap: p.cap } : {}) });
  logAudit(adminRole(req) || 'super', 'Coupon saved', p.code, `${p.label} (${p.kind === 'pct' ? `${p.value}%` : `₹${p.value}`}, min ₹${p.min})`);
  return NextResponse.json({ ok: true, promos });
}

/** Delete a coupon — Super Admin only. */
export async function DELETE(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  const code = req.nextUrl.searchParams.get('code') || '';
  if (!code) return NextResponse.json({ error: 'code required' }, { status: 422 });
  const promos = deleteCoupon(code);
  logAudit(adminRole(req) || 'super', 'Coupon deleted', code.toUpperCase(), '');
  return NextResponse.json({ ok: true, promos });
}
