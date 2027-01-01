import type { CategoryId } from '@/data/catalog';

/** Per-category UI themes. Tapping a category recolours the WHOLE app
 *  (header, buttons, cards, drawer) with a smooth CSS-variable transition.
 *  `all` = Khanak's default maroon identity. Shades 50–500 are derived by
 *  tinting the 600 anchor toward white; 600–950 are set explicitly. */
export interface ThemeDef { label: string; c600: [number, number, number]; c700: [number, number, number]; c800: [number, number, number]; c900: [number, number, number]; c950: [number, number, number] }

const D: Record<CategoryId, ThemeDef> = {
  all:     { label: 'Khanak Maroon', c600: [156, 35, 73],  c700: [126, 26, 58],  c800: [100, 22, 47],  c900: [71, 15, 34],   c950: [46, 8, 21] },
  bridal:  { label: 'Bridal Crimson', c600: [190, 30, 45], c700: [154, 21, 32],  c800: [124, 16, 27],  c900: [74, 10, 18],   c950: [48, 6, 12] },
  kade:    { label: 'Antique Bronze', c600: [146, 90, 22], c700: [120, 74, 18],  c800: [96, 58, 14],   c900: [64, 38, 9],    c950: [40, 24, 6] },
  kangan:  { label: 'Royal Purple', c600: [124, 42, 168], c700: [104, 33, 143], c800: [84, 27, 115],  c900: [54, 17, 74],   c950: [34, 10, 48] },
  glass:   { label: 'Emerald Glass', c600: [5, 122, 85],  c700: [6, 95, 70],    c800: [5, 78, 58],    c900: [4, 55, 41],    c950: [3, 34, 26] },
  custom:  { label: 'Shade-Match Plum', c600: [178, 38, 128], c700: [150, 22, 110], c800: [120, 18, 88], c900: [78, 11, 57],  c950: [50, 7, 36] },
  velvet:  { label: 'Velvet Navy', c600: [43, 57, 140],  c700: [34, 45, 112],  c800: [27, 36, 90],   c900: [18, 24, 60],   c950: [11, 15, 38] },
  daily:   { label: 'Daily Teal', c600: [13, 116, 129],  c700: [15, 94, 110],  c800: [12, 74, 86],   c900: [8, 51, 61],    c950: [5, 32, 39] },
  festive: { label: 'Festive Amber', c600: [198, 99, 12], c700: [180, 83, 9],   c800: [146, 64, 8],   c900: [93, 41, 6],    c950: [59, 26, 4] },
  gifting: { label: 'Gifting Rose', c600: [190, 24, 93], c700: [159, 18, 57],  c800: [128, 14, 46],  c900: [80, 9, 29],    c950: [52, 6, 19] },
  oxidised: { label: 'Oxidised Slate', c600: [100, 116, 139], c700: [71, 85, 105], c800: [51, 65, 85], c900: [30, 41, 59], c950: [15, 23, 42] },
  pearl: { label: 'Pearl Mauve', c600: [176, 128, 128], c700: [150, 100, 110], c800: [120, 76, 90], c900: [84, 48, 62], c950: [54, 28, 40] },
  kids: { label: 'Kids Coral', c600: [219, 39, 119], c700: [190, 24, 93], c800: [157, 23, 77], c900: [113, 16, 55], c950: [74, 10, 36] },
};

const tint = (c: [number, number, number], f: number): string =>
  c.map((v) => Math.round(v + (255 - v) * f)).join(' ');
const flat = (c: [number, number, number]) => c.join(' ');

export function themeCssVars(category: string): Record<string, string> {
  const t = D[(category as CategoryId)] || D.all;
  return {
    '--brand-50': tint(t.c600, 0.96), '--brand-100': tint(t.c600, 0.9), '--brand-200': tint(t.c600, 0.78),
    '--brand-300': tint(t.c600, 0.6), '--brand-400': tint(t.c600, 0.36), '--brand-500': tint(t.c600, 0.16),
    '--brand-600': flat(t.c600), '--brand-700': flat(t.c700), '--brand-800': flat(t.c800),
    '--brand-900': flat(t.c900), '--brand-950': flat(t.c950),
  };
}
export const themeLabel = (category: string) => (D[(category as CategoryId)] || D.all).label;
