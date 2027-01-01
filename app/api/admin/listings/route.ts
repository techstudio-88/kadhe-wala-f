import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { adminRole, denyUnless } from '@/lib/adminGuard';
import { addListing, deleteListing, getListings } from '@/lib/listingBook';
import { logAudit } from '@/lib/auditBook';

export const dynamic = 'force-dynamic';

const Body = z.object({
  name: z.string().trim().min(3).max(90),
  category: z.enum(['bridal', 'kade', 'kangan', 'glass', 'custom', 'velvet', 'daily', 'festive', 'gifting', 'oxidised', 'pearl', 'kids']),
  pack: z.string().trim().min(2).max(80),
  price: z.number().int().min(1).max(500000),
  mrp: z.number().int().min(1).max(1000000),
  stock: z.number().int().min(0).max(100000).default(50),
  desc: z.string().trim().max(400).optional().default(''),
  badge: z.string().trim().max(24).optional(),
  image: z.string().trim().max(500).optional(),
  instant: z.boolean().default(true),
  personalisable: z.boolean().default(false),
  images: z.array(z.string().trim().max(500)).max(4).optional(),
  sizes: z.array(z.string().trim().min(1).max(8)).max(8).optional(),
  highlights: z.array(z.string().trim().min(1).max(140)).max(8).optional(),
  colors: z.array(z.string().regex(/^#[0-9a-fA-F]{6}$/)).length(3).optional(),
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

const StockBody = z.object({ id: z.string().min(1), stock: z.number().int().min(0).max(100000) });

/** Quick stock update for an admin-listed item — Super Admin only.
 *  Stock 0 makes the item OUT OF STOCK across the storefront. */
export async function PATCH(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  const parsed = StockBody.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid stock update' }, { status: 422 });
  const listings = getListings().map((x) => x.id === parsed.data.id ? { ...x, stock: parsed.data.stock } : x);
  (globalThis as any).__khanakListings = listings;
  const item = listings.find((x) => x.id === parsed.data.id);
  logAudit(adminRole(req) || 'super', 'Item stock updated', parsed.data.id, item ? `${item.name} → stock ${parsed.data.stock}` : '');
  return NextResponse.json({ ok: true, listings });
}
