import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { PRODUCTS } from '@/data/catalog';
import { getListings } from '@/lib/listingBook';

export const dynamic = 'force-dynamic';

const Query = z.object({
  category: z.string().optional(),
  q: z.string().optional(),
  mode: z.enum(['instant', 'custom', 'boutique', 'all']).optional(),
});

export function GET(req: NextRequest) {
  const parsed = Query.safeParse(Object.fromEntries(req.nextUrl.searchParams));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { category, q, mode } = parsed.data;
  let list = [...PRODUCTS, ...getListings()];
  if (category && category !== 'all') list = list.filter((p) => p.category === category);
  if (mode === 'instant') list = list.filter((p) => p.instant);
  if (mode === 'custom') list = list.filter((p) => !p.instant || p.category === 'custom');
  if (q) {
    const needle = q.toLowerCase();
    list = list.filter((p) => `${p.name} ${p.pack} ${p.category} ${p.desc}`.toLowerCase().includes(needle));
  }
  return NextResponse.json({ products: list, count: list.length });
}
