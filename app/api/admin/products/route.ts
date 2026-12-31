import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { adminPinOk, pinError } from '@/lib/adminGuard';
import { patchProductFlag, productFlags } from '@/lib/productBook';

export const dynamic = 'force-dynamic';

/** Admin product control: which item is up (active), which is pinned on top
 *  (featured), live stock and price overrides. */
export async function GET(req: NextRequest) {
  if (!adminPinOk(req)) return pinError();
  return NextResponse.json({ flags: productFlags() });
}

const Patch = z.object({
  id: z.string().min(1),
  active: z.boolean().optional(),
  featured: z.boolean().optional(),
  stock: z.number().int().min(0).max(100000).optional(),
  price: z.number().int().min(0).optional(),
});

export async function PATCH(req: NextRequest) {
  if (!adminPinOk(req)) return pinError();
  const parsed = Patch.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid patch', details: parsed.error.flatten() }, { status: 422 });
  const { id, ...patch } = parsed.data;
  const flags = patchProductFlag(id, patch);
  return NextResponse.json({ ok: true, id, flags });
}
