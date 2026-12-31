import type { MetadataRoute } from 'next';
import { PRODUCTS } from '@/data/catalog';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://khanak.in';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: { path: string; priority: number }[] = [
    { path: '', priority: 1 },
    { path: '/shop', priority: 0.9 },
    { path: '/ai-match', priority: 0.85 },
    { path: '/gift-boxes', priority: 0.8 },
    { path: '/sell', priority: 0.85 },
    { path: '/my-orders', priority: 0.5 },
    { path: '/cart', priority: 0.5 },
    { path: '/checkout', priority: 0.4 },
  ];
  return [
    ...pages.map((p) => ({
      url: `${SITE}${p.path}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: p.priority,
    })),
    ...PRODUCTS.map((p) => ({
      url: `${SITE}/product/${p.id}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.75,
    })),
  ];
}
