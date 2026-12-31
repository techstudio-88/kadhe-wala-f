import { NextResponse } from 'next/server';
import { getCoupons } from '@/lib/couponBook';

export const dynamic = 'force-dynamic';

/** Public coupon list — the storefront hydrates its promo engine from this. */
export async function GET() {
  return NextResponse.json({ promos: getCoupons() });
}
