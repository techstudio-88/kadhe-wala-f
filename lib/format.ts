export const inr = (n: number) => '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(n));
export const discountPct = (price: number, mrp: number) => (mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0);
export const clampQty = (q: number) => Math.max(1, Math.min(20, q));

export function describeColor(r: number, g: number, b: number): string {
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  if (max < 35) return 'Midnight Black';
  if (max > 235 && min > 225) return 'Ivory White';
  if (max - min < 18) return max > 160 ? 'Pearl Grey' : 'Charcoal Grey';
  let h = 0;
  if (max === r) h = ((g - b) / (max - min)) % 6;
  else if (max === g) h = (b - r) / (max - min) + 2;
  else h = (r - g) / (max - min) + 4;
  h *= 60; if (h < 0) h += 360;
  const light = max > 200 || (max - min) < 60;
  if (h >= 330) return light ? 'Rose Pink' : 'Deep Maroon';
  if (h < 15) return light ? 'Rose Pink' : 'Bridal Red';
  if (h < 45) return light ? 'Peach Gold' : 'Maroon';
  if (h < 70) return 'Haldi Gold';
  if (h < 160) return light ? 'Pastel Green' : 'Emerald Green';
  if (h < 200) return 'Teal Peacock';
  if (h < 260) return light ? 'Lavender' : 'Royal Blue';
  return light ? 'Mauve Pink' : 'Wine Purple';
}
export const rgbCss = (r: number, g: number, b: number) => `rgb(${r},${g},${b})`;
export function shade(rgb: [number, number, number], f: number): [number, number, number] {
  return rgb.map((v) => Math.max(0, Math.min(255, Math.round(v * f)))) as [number, number, number];
}
export const toHex = ([r, g, b]: [number, number, number]) =>
  '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
