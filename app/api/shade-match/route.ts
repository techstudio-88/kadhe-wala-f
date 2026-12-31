import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { PRODUCTS } from '@/data/catalog';
import { describeColor } from '@/lib/format';

export const dynamic = 'force-dynamic';

const Body = z.object({
  rgb: z.tuple([z.number().int().min(0).max(255), z.number().int().min(0).max(255), z.number().int().min(0).max(255)]),
  style: z.enum(['glass', 'kada', 'kangan', 'bridal']).default('bridal'),
  size: z.string().optional(),
});

const STYLE_PRICE: Record<string, number> = { glass: 899, kada: 1299, kangan: 1499, bridal: 2999 };

export function POST(req: NextRequest) {
  return req.json().catch(() => null).then((body) => {
    const parsed = Body.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
    const { rgb, style, size } = parsed.data;
    const hex = (v: number) => v.toString(16).padStart(2, '0');
    const shadeName = describeColor(...rgb);
    const ranked = PRODUCTS
      .map((p) => {
        const parse = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
        const c = parse(p.colors[0]);
        const dist = Math.sqrt((c[0] - rgb[0]) ** 2 + (c[1] - rgb[1]) ** 2 + (c[2] - rgb[2]) ** 2);
        const styleBonus = p.category === style || p.art === style ? -40 : 0;
        return { p, score: Math.round(dist + styleBonus) };
      })
      .sort((a, b) => a.score - b.score)
      .slice(0, 4)
      .map(({ p, score }) => ({ ...p, matchScore: score }));
    return NextResponse.json({
      shadeName, shadeCss: `rgb(${rgb.join(',')})`, shadeHex: `#${hex(rgb[0])}${hex(rgb[1])}${hex(rgb[2])}`,
      style, size: size || '2-4', customPrice: STYLE_PRICE[style],
      etaLabel: 'MADE IN 3-5 DAYS', karkhanaNote: `Shade ${shadeName} proofed with customer on WhatsApp before the batch is dyed at Firozabad. Made in 3-5 days, then shipped.`,
      suggestions: ranked,
    });
  });
}
