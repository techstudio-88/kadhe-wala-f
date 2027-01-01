import { PRODUCTS, poolFor, type ArtKind, type Product } from '@/data/catalog';

// Admin-created store listings (in-memory per server process, seeded by the
// admin UI). The public /api/products merges these into the catalogue so new
// items appear in home, shop and product pages without a deploy.
export type ListingInput = {
  name: string; category: Product['category']; pack: string;
  price: number; mrp: number; stock: number;
  desc?: string; badge?: string; image?: string;
  instant?: boolean; personalisable?: boolean;
  art?: ArtKind; colors?: string[];
  images?: string[]; sizes?: string[]; highlights?: string[];
};

const ART_FOR: Record<string, ArtKind> = {
  bridal: 'bridal', festive: 'bridal', custom: 'bridal', gifting: 'box', oxidised: 'kangan', pearl: 'glass', kids: 'glass',
  kade: 'kada', kangan: 'kangan', glass: 'glass', velvet: 'box', daily: 'daily',
};

function defaultsFor(category: string) {
  const seed = PRODUCTS.find((p) => p.category === category);
  return {
    art: ART_FOR[category] || 'bridal',
    colors: (seed?.colors || ['#7e1a3a', '#ddb458', '#f6c3cf']) as [string, string, string],
    image: poolFor(category)[0],
  };
}

export function getListings(): Product[] {
  if (!Array.isArray((globalThis as any).__khanakListings)) {
    (globalThis as any).__khanakListings = [];
  }
  return (globalThis as any).__khanakListings as Product[];
}

// Best-effort Supabase mirror — the in-memory book is the runtime source of
// truth; mirror failures never break the admin flow.
async function mirror(p: Product) {
  try {
    const { getSupabaseServer } = await import('@/lib/supabase');
    const sb = getSupabaseServer();
    if (!sb) return;
    await sb.from('khanak_products').upsert({
      id: p.id, name: p.name, pack: p.pack, category: p.category,
      price: p.price, mrp: p.mrp, desc: p.desc, stock: p.stock, image: p.image || null,
    });
  } catch { /* mirror is best-effort */ }
}

export function addListing(input: ListingInput): { product: Product; listings: Product[] } {
  const d = defaultsFor(input.category);
  const instant = input.instant !== false;
  const product: Product = {
    id: `x${Date.now().toString(36).toUpperCase()}${Math.floor(Math.random() * 1296).toString(36).toUpperCase()}`,
    name: input.name, pack: input.pack, category: input.category,
    price: input.price, mrp: input.mrp,
    etaLabel: instant ? '2-3 DAYS' : 'MADE IN 3-5 DAYS',
    instant,
    rating: 4.5, reviews: 0,
    badge: input.badge?.trim() || 'New',
    desc: input.desc?.trim() || `${input.pack} — Firozabad karkhane mein haath se bana, piece-by-piece quality check ke baad dispatch.`,
    colors: input.colors?.length === 3 ? (input.colors as [string, string, string]) : d.colors,
    images: input.images?.length ? input.images : undefined,
    sizes: input.sizes?.length ? input.sizes : undefined,
    highlights: input.highlights?.length ? input.highlights : undefined,
    art: input.art || (ART_FOR[input.category] as ArtKind) || d.art,
    personalisable: !!input.personalisable,
    stock: input.stock,
    image: input.image?.trim() || d.image,
  };
  const listings = [product, ...getListings()];
  (globalThis as any).__khanakListings = listings;
  void mirror(product);
  return { product, listings };
}

export function deleteListing(id: string): Product[] {
  (globalThis as any).__khanakListings = getListings().filter((p) => p.id !== id);
  return getListings();
}
