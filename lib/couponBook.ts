import { PROMOS, type Promo } from '@/data/catalog';

// Admin-managed coupon list (seeded with the built-in offers). Public reads
// feed the live store so new/deleted coupons take effect without a deploy.
export function getCoupons(): Promo[] {
  if (!Array.isArray((globalThis as any).__khanakCoupons)) {
    (globalThis as any).__khanakCoupons = [...PROMOS];
  }
  return (globalThis as any).__khanakCoupons as Promo[];
}

export function addCoupon(p: Promo): Promo[] {
  const list = getCoupons().filter((c) => c.code !== p.code);
  list.push(p);
  (globalThis as any).__khanakCoupons = list;
  return list;
}

export function deleteCoupon(code: string): Promo[] {
  (globalThis as any).__khanakCoupons = getCoupons().filter((c) => c.code !== code.toUpperCase());
  return getCoupons();
}
