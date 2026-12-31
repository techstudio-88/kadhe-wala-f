import { NextResponse } from 'next/server';
import { productFlags } from '@/lib/productBook';

export const dynamic = 'force-dynamic';

/** Public read of admin product controls so every visitor's shop reflects
 *  pulled items, featured pins, stock and price changes. */
export async function GET() {
  return NextResponse.json({ flags: productFlags() });
}
