// Server-side product control book (demo persistence).
// Admin toggles from /admin (active / featured / stock / price) land here
// and are served read-only to the storefront via /api/product-flags, so a
// product pulled by the admin disappears from every visitor's shop.

export interface ProductFlag {
  active?: boolean;
  featured?: boolean;
  stock?: number;
  price?: number;
}

const flags: Record<string, ProductFlag> = ((globalThis as any).__khanakProductFlags ||= {});

export function productFlags(): Record<string, ProductFlag> {
  return flags;
}

export function patchProductFlag(id: string, patch: ProductFlag): Record<string, ProductFlag> {
  flags[id] = { ...(flags[id] || {}), ...patch };
  return flags;
}
