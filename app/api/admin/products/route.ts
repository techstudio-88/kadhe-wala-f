import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { adminRole, denyUnless } from '@/lib/adminGuard';
import { logAudit } from '@/lib/auditBook';
import { patchProductFlag, productFlags } from '@/lib/productBook';

export const dynamic = 'force-dynamic';

/** Admin product control: which item is up (active), which is pinned on top
 *  (featured), live stock and price overrides. */
export async function GET(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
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
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  const parsed = Patch.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid patch', details: parsed.error.flatten() }, { status: 422 });
  const { id, ...patch } = parsed.data;
  const flags = patchProductFlag(id, patch);
  logAudit(adminRole(req) || 'super', 'Product updated', id, JSON.stringify(patch));
  return NextResponse.json({ ok: true, id, flags });
}
