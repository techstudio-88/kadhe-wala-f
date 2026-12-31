import { PRODUCTS, type Product } from '@/data/catalog';
import { describeColor, shade, toHex } from '@/lib/format';

/** AI Match Engine (client-side core, shared by the shade-match modal,
 *  /ai-match page and /api/shade-match).
 *  Pipeline: quantise photo pixels -> dominant shades -> name each shade ->
 *  rank the live catalogue by RGB distance (+ style bonus) -> price the
 *  custom make. Runs fully in the browser; the photo never leaves the device. */
export type Rgb = [number, number, number];
export interface Swatch { rgb: Rgb; name: string; share: number }
export interface FinishDef { id: string; label: string; note: string; delta: number }
export const FINISHES: FinishDef[] = [
  { id: 'matte', label: 'Matte Gold', note: 'Soft brushed-gold sheen', delta: 0 },
  { id: 'antique', label: 'Antique Oxidised', note: 'Vintage temple oxidised', delta: 100 },
  { id: 'glass-lac', label: 'Glass / Lac', note: 'Classic glass-lac shine', delta: 50 },
];
export const STYLE_PRICES: Record<string, number> = { glass: 899, kada: 1299, kangan: 1499, bridal: 2999 };

export function extractColors(img: HTMLImageElement): Swatch[] {
  const size = 72;
  const canvas = document.createElement('canvas'); canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d'); if (!ctx) return [];
  ctx.drawImage(img, 0, 0, size, size);
  const data = ctx.getImageData(0, 0, size, size).data;
  const buckets = new Map<string, { rgb: Rgb; n: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const key = [r >> 5, g >> 5, b >> 5].join(',');
    const cur = buckets.get(key);
    if (cur) { cur.n++; cur.rgb = [Math.round((cur.rgb[0] * (cur.n - 1) + r) / cur.n), Math.round((cur.rgb[1] * (cur.n - 1) + g) / cur.n), Math.round((cur.rgb[2] * (cur.n - 1) + b) / cur.n)]; }
    else buckets.set(key, { rgb: [r, g, b], n: 1 });
  }
  const total = [...buckets.values()].reduce((a, v) => a + v.n, 0) || 1;
  return [...buckets.values()].sort((a, b) => b.n - a.n).slice(0, 5)
    .map((v) => ({ rgb: v.rgb, name: describeColor(...v.rgb), share: Math.round((v.n / total) * 100) }));
}

const parseHex = (h: string): Rgb => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)] as Rgb;

export interface RankedMatch extends Product { matchScore: number }
export function rankCatalogue(rgb: Rgb, style: string): RankedMatch[] {
  return PRODUCTS
    .map((p) => {
      const c = parseHex(p.colors[0]);
      const dist = Math.sqrt((c[0] - rgb[0]) ** 2 + (c[1] - rgb[1]) ** 2 + (c[2] - rgb[2]) ** 2);
      const styleBonus = p.category === style || p.art === style ? -40 : 0;
      return { ...p, matchScore: Math.max(0, Math.round(dist + styleBonus)) };
    })
    .sort((a, b) => a.matchScore - b.matchScore)
    .slice(0, 4);
}

export function customPriceCents(style: string, finishId: string): number {
  const base = STYLE_PRICES[style] || STYLE_PRICES.bridal;
  const delta = FINISHES.find((f) => f.id === finishId)?.delta || 0;
  return base + delta;
}

export function thumbFromImage(img: HTMLImageElement): string {
  const S = 160; const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d'); if (!ctx) return '';
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, S, S);
  return c.toDataURL('image/jpeg', 0.72);
}
export function thumbFromRgb(rgb: Rgb): string {
  const S = 160; const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d'); if (!ctx) return '';
  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, `rgb(${rgb.join(',')})`); g.addColorStop(1, `rgb(${shade(rgb, 0.55).join(',')})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 7;
  [48, 70, 92].forEach((r) => { ctx.beginPath(); ctx.arc(S / 2, S / 2, r * 0.62, 0, Math.PI * 2); ctx.stroke(); });
  return c.toDataURL('image/jpeg', 0.72);
}
export const rgbToHex = (rgb: Rgb) => toHex(rgb);
