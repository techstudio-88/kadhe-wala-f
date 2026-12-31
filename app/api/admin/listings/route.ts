import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { adminRole, denyUnless } from '@/lib/adminGuard';
import { addListing, deleteListing, getListings } from '@/lib/listingBook';
import { logAudit } from '@/lib/auditBook';

export const dynamic = 'force-dynamic';

const Body = z.object({
  name: z.string().trim().min(3).max(90),
  category: z.enum(['bridal', 'kade', 'kangan', 'glass', 'custom', 'velvet', 'daily', 'festive', 'gifting']),
  pack: z.string().trim().min(2).max(80),
  price: z.number().int().min(1).max(500000),
  mrp: z.number().int().min(1).max(1000000),
  stock: z.number().int().min(0).max(100000).default(50),
  desc: z.string().trim().max(400).optional().default(''),
  badge: z.string().trim().max(24).optional(),
  image: z.string().trim().max(500).optional(),
  instant: z.boolean().default(true),
  personalisable: z.boolean().default(false),
});

export async function GET(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  return NextResponse.json({ listings: getListings() });
}

/** List a new item in the store — Super Admin only.
 *  The item goes live immediately on home/shop/product pages. */
export async function POST(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid item details', details: parsed.error.flatten() }, { status: 422 });
  const { product, listings } = addListing(parsed.data);
  logAudit(adminRole(req) || 'super', 'Item listed', product.id, `${product.name} · ${product.category} · ₹${product.price}`);
  return NextResponse.json({ ok: true, product, listings });
}

/** Remove an admin-listed item from the store — Super Admin only. */
export async function DELETE(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  const id = req.nextUrl.searchParams.get('id') || '';
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 422 });
  const listings = deleteListing(id);
  logAudit(adminRole(req) || 'super', 'Listing removed', id, '');
  return NextResponse.json({ ok: true, listings });
}
