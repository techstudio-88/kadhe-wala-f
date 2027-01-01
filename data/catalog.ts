export type CategoryId =
  | 'all' | 'bridal' | 'kade' | 'kangan' | 'glass' | 'custom' | 'velvet' | 'daily' | 'festive' | 'gifting'
  | 'oxidised' | 'pearl' | 'kids';

export interface Category { id: CategoryId; label: string; sub: string }
export const CATEGORIES: Category[] = [
  { id: 'all', label: 'All', sub: 'Everything' },
  { id: 'bridal', label: 'Bridal Sets', sub: 'Wedding combos' },
  { id: 'kade', label: 'Kade', sub: 'Kada pairs' },
  { id: 'kangan', label: 'Kangan', sub: 'Ornate bangles' },
  { id: 'glass', label: 'Glass Bangles', sub: 'Chudi sets' },
  { id: 'custom', label: 'Lehenga-Match Custom', sub: '48H made to shade' },
  { id: 'velvet', label: 'Velvet Boxes', sub: 'Engraved keepsakes' },
  { id: 'daily', label: 'Daily Wear', sub: 'Everyday sets' },
  { id: 'festive', label: 'Festive Combos', sub: 'Teej · Karwa Chauth' },
  { id: 'gifting', label: 'Gifting', sub: 'Ready to gift' },
  { id: 'oxidised', label: 'Oxidised Silver', sub: 'German silver finish' },
  { id: 'pearl', label: 'Moti Pearl', sub: 'Pearl sets' },
  { id: 'kids', label: 'Kids Bangles', sub: 'Little wrists' },
];

export type ArtKind = 'kada' | 'kangan' | 'glass' | 'bridal' | 'box' | 'daily';
export interface Product {
  id: string; name: string; pack: string; category: Exclude<CategoryId, 'all'>;
  price: number; mrp: number; etaLabel: string; instant: boolean;
  rating: number; reviews: number; badge?: string; desc: string;
  colors: [string, string, string]; art: ArtKind; personalisable?: boolean; stock: number; image?: string;
  images?: string[]; sizes?: string[]; highlights?: string[];
}
export const SIZES = ['2-2', '2-4', '2-6', '2-8', '2-10'] as const;
export type BangleSize = (typeof SIZES)[number] | '1-8' | '1-10' | '2-0';

const P = (p: Product) => p;
export const PRODUCTS: Product[] = [
  P({ id: 'p01', name: 'Rajkumari Bridal Kada Set — Antique Gold', pack: 'Set of 2 kade + 12 glass chudi', category: 'bridal', price: 2999, mrp: 4999, etaLabel: '2-3 DAYS', instant: true, rating: 4.8, reviews: 2314, badge: 'Bestseller', desc: 'Firozabad-karkhana bridal combo with antique-finish kade and matching glass chudi.', colors: ['#7e1a3a', '#ddb458', '#f6c3cf'], art: 'bridal', personalisable: true, stock: 34 }),
  P({ id: 'p02', name: 'Meenakari Kada Pair — Maroon Enamel', pack: 'Pair · 22mm width', category: 'kade', price: 1299, mrp: 2199, etaLabel: '2-3 DAYS', instant: true, rating: 4.7, reviews: 1180, desc: 'Hand-enamelled maroon kade with gold zari work.', colors: ['#64162f', '#ddb458', '#fbe5ea'], art: 'kada', stock: 52 }),
  P({ id: 'p03', name: 'Banarasi Kangan — Temple Gold Finish', pack: 'Set of 4 kangan', category: 'kangan', price: 1499, mrp: 2599, etaLabel: '2-3 DAYS', instant: true, rating: 4.6, reviews: 864, badge: 'Trending', desc: 'Temple-motif kangan inspired by Banarasi carving, polished hypoallergenic finish.', colors: ['#966a1c', '#ddb458', '#7e1a3a'], art: 'kangan', stock: 28 }),
  P({ id: 'p04', name: 'Glass Chudi Dozen — Emerald Green', pack: '12 glass bangles', category: 'glass', price: 499, mrp: 899, etaLabel: '2-3 DAYS', instant: true, rating: 4.5, reviews: 3402, desc: 'Classic Firozabad glass chudi dozen in deep emerald with gold dust border.', colors: ['#14532d', '#ddb458', '#86c5a0'], art: 'glass', stock: 140 }),
  P({ id: 'p05', name: 'Glass Chudi Dozen — Bridal Red', pack: '12 glass bangles', category: 'glass', price: 499, mrp: 899, etaLabel: '2-3 DAYS', instant: true, rating: 4.7, reviews: 5107, badge: 'Bestseller', desc: 'The wedding-day red dozen. Karkhana-pack same morning.', colors: ['#9c2349', '#f6c3cf', '#ddb458'], art: 'glass', stock: 210 }),
  P({ id: 'p06', name: 'Lehenga Shade-Match Set — Made to Your Outfit', pack: 'Custom · made in 24–48H', category: 'custom', price: 1899, mrp: 3299, etaLabel: 'MADE IN 3-5 DAYS', instant: false, rating: 4.9, reviews: 692, badge: 'Photo match', desc: 'Upload your lehenga photo — we match the exact shade at the karkhana and craft your set.', colors: ['#bc3358', '#ddb458', '#fbe5ea'], art: 'bridal', personalisable: true, stock: 99 }),
  P({ id: 'p07', name: 'Luxury Velvet Box — Bride Name Engraved', pack: 'Box + engraving plate', category: 'velvet', price: 799, mrp: 1499, etaLabel: '2-3 DAYS', instant: true, rating: 4.8, reviews: 1450, desc: 'Deep-maroon velvet keepsake box with gold-foil bride name and wedding date.', colors: ['#470f22', '#ddb458', '#9c2349'], art: 'box', personalisable: true, stock: 67 }),
  P({ id: 'p08', name: 'Velvet Box Duo — Red & Gold', pack: 'Set of 2 boxes', category: 'velvet', price: 1199, mrp: 1999, etaLabel: 'MADE IN 3-5 DAYS', instant: false, rating: 4.6, reviews: 388, desc: 'His-and-hers keepsake boxes for kade and kangan, each with engraved initials.', colors: ['#7e1a3a', '#ddb458', '#2e0815'], art: 'box', personalisable: true, stock: 41 }),
  P({ id: 'p09', name: 'Daily Wear Metal Bangles — Rose Gold', pack: 'Set of 6 · scratch-resistant', category: 'daily', price: 699, mrp: 1199, etaLabel: '2-3 DAYS', instant: true, rating: 4.4, reviews: 2210, desc: 'Lightweight everyday bangles that survive kitchen, office and auto rides.', colors: ['#c98a7d', '#e8b4a0', '#966a1c'], art: 'daily', stock: 88 }),
  P({ id: 'p10', name: 'Karwa Chauth Festive Set — Red & Gold', pack: '14-piece combo', category: 'festive', price: 1799, mrp: 2999, etaLabel: '2-3 DAYS', instant: true, rating: 4.8, reviews: 975, badge: 'Festive', desc: 'Complete thali-ready set: kade, chudi, kangan and a mini velvet pouch.', colors: ['#9c2349', '#ddb458', '#f6c3cf'], art: 'bridal', personalisable: true, stock: 46 }),
  P({ id: 'p11', name: 'Teej Green Glass Set — 18 Pcs', pack: '18 glass chudi + 2 kade', category: 'festive', price: 999, mrp: 1699, etaLabel: '2-3 DAYS', instant: true, rating: 4.5, reviews: 733, desc: 'Sawan-green set with gold-bordered chudi and matching green kade.', colors: ['#14532d', '#ddb458', '#bbf7d0'], art: 'glass', stock: 73 }),
  P({ id: 'p12', name: 'Gift Hamper — Kada, Kangan & Velvet Pouch', pack: 'Curated gift box', category: 'gifting', price: 2199, mrp: 3499, etaLabel: '2-3 DAYS', instant: true, rating: 4.7, reviews: 512, badge: 'Gift ready', desc: 'One box: antique kada pair, kangan set and embroidered velvet pouch with note card.', colors: ['#78521a', '#ddb458', '#7e1a3a'], art: 'bridal', personalisable: true, stock: 30 }),
  P({ id: 'p13', name: 'Pastel Pink Glass Chudi — Set of 24', pack: '24 glass bangles', category: 'glass', price: 649, mrp: 999, etaLabel: '2-3 DAYS', instant: true, rating: 4.6, reviews: 1893, desc: 'Soft pastel dozen-times-two for mehendi and daytime functions.', colors: ['#e8a7bd', '#f6c3cf', '#bc3358'], art: 'glass', stock: 120 }),
  P({ id: 'p14', name: 'Polki Kangan Set — Ivory & Gold', pack: 'Set of 2 · polki stones', category: 'kangan', price: 2499, mrp: 3999, etaLabel: 'MADE IN 3-5 DAYS', instant: false, rating: 4.8, reviews: 421, badge: 'Premium', desc: 'Ivory polki kangan set, hand-set stones, made to order at the karkhana.', colors: ['#f5e9c8', '#ddb458', '#966a1c'], art: 'kangan', stock: 18 }),
  P({ id: 'p15', name: 'Plain Gold-Plated Kada — Daily Pair', pack: 'Pair · unisize look', category: 'kade', price: 899, mrp: 1499, etaLabel: '2-3 DAYS', instant: true, rating: 4.5, reviews: 2760, desc: 'The everyday kada pair everyone in Moradabad and Firozabad orders again.', colors: ['#ddb458', '#966a1c', '#78521a'], art: 'kada', stock: 95 }),
  P({ id: 'p16', name: 'Bridal Chooda Set — Red & White', pack: '21-piece chooda set', category: 'bridal', price: 3499, mrp: 5999, etaLabel: '2-3 DAYS', instant: true, rating: 4.9, reviews: 1601, badge: 'Wedding pick', desc: 'Full chooda ceremony set with kaleerein-ready kade and velvet box option.', colors: ['#bc3358', '#ffffff', '#ddb458'], art: 'bridal', personalisable: true, stock: 22 }),
  P({ id: 'p17', name: 'Rainbow Glass Bangles — Set of 36', pack: '36 assorted glass chudi', category: 'glass', price: 799, mrp: 1399, etaLabel: '2-3 DAYS', instant: true, rating: 4.4, reviews: 987, desc: 'Every colour of the rainbow in one tray — perfect for festive mix-and-match.', colors: ['#bc3358', '#14532d', '#ddb458'], art: 'glass', stock: 64 }),
  P({ id: 'p18', name: 'Oxidised Silver Kangan — Temple Pair', pack: 'Set of 2', category: 'kangan', price: 999, mrp: 1799, etaLabel: '2-3 DAYS', instant: true, rating: 4.3, reviews: 654, desc: 'Oxidised temple kangan for kurtis, sarees and festive ethnic wear.', colors: ['#6b7280', '#9ca3af', '#374151'], art: 'kangan', stock: 50 }),
  P({ id: 'p19', name: 'Office Daily Set — Thin Metal Bangles', pack: 'Set of 8', category: 'daily', price: 449, mrp: 799, etaLabel: '2-3 DAYS', instant: true, rating: 4.2, reviews: 1319, desc: 'Slim, silent, stackable — the weekday uniform for wrists.', colors: ['#9c2349', '#d95d7e', '#f6c3cf'], art: 'daily', stock: 160 }),
  P({ id: 'p20', name: 'Diwali Gift Combo — Lights & Kade', pack: 'Gift combo box', category: 'gifting', price: 1599, mrp: 2499, etaLabel: '2-3 DAYS', instant: true, rating: 4.6, reviews: 430, desc: 'Gold kada pair with festive glass set in a Diwali gift sleeve.', colors: ['#78521a', '#ddb458', '#14532d'], art: 'bridal', personalisable: true, stock: 39 }),
  P({ id: 'p21', name: 'Emerald Bridal Set — Kada + Kangan + Chudi', pack: '27-piece set', category: 'bridal', price: 3999, mrp: 6999, etaLabel: 'MADE IN 3-5 DAYS', instant: false, rating: 4.8, reviews: 298, badge: 'Premium', desc: 'Emerald bridal suite crafted after shade confirmation on WhatsApp.', colors: ['#14532d', '#ddb458', '#86c5a0'], art: 'bridal', personalisable: true, stock: 12 }),
  P({ id: 'p22', name: 'Mehendi Green Glass Set', pack: '12 glass bangles', category: 'festive', price: 399, mrp: 699, etaLabel: '2-3 DAYS', instant: true, rating: 4.4, reviews: 845, desc: 'Mehendi-morning green dozen with tiny gold leaf prints.', colors: ['#166534', '#4ade80', '#ddb458'], art: 'glass', stock: 110 }),
  P({ id: 'p23', name: 'Engraved Kada — Name Band', pack: 'Single kada · custom', category: 'kade', price: 1199, mrp: 1999, etaLabel: 'MADE IN 3-5 DAYS', instant: false, rating: 4.7, reviews: 367, badge: 'Custom', desc: 'Your name or wedding date etched inside the kada band.', colors: ['#ddb458', '#966a1c', '#7e1a3a'], art: 'kada', personalisable: true, stock: 80 }),
  P({ id: 'p24', name: 'Mini Velvet Pouch — Sindoor & Bangle Safe', pack: 'Pouch · drawstring', category: 'velvet', price: 299, mrp: 499, etaLabel: '2-3 DAYS', instant: true, rating: 4.5, reviews: 2088, desc: 'Small embroidered velvet pouch for bangles, sindoor dibbi and keepsakes.', colors: ['#9c2349', '#ddb458', '#470f22'], art: 'box', stock: 240 }),
  P({ id: 'p25', name: 'Oxidised Kada Pair — Silver Antique', pack: 'Pair · German silver finish', category: 'oxidised', price: 899, mrp: 1699, etaLabel: '2-3 DAYS', instant: true, rating: 4.6, reviews: 412, desc: 'Antique-oxidised German silver kada pair with hand-etched tribal motifs. Hypoallergenic, skin-safe finish.', colors: ['#5b6472', '#aab4c0', '#2e3440'], art: 'kangan', stock: 60, image: '/images/kangan/03.jpg' }),
  P({ id: 'p26', name: 'Oxidised Kangan Set — Temple Silver', pack: 'Set of 4 kangan', category: 'oxidised', price: 1199, mrp: 2199, etaLabel: '2-3 DAYS', instant: true, rating: 4.7, reviews: 388, badge: 'Trending', desc: 'Temple-motif oxidised kangan set — pairs beautifully with silk sarees and kurtas.', colors: ['#5b6472', '#aab4c0', '#2e3440'], art: 'kangan', stock: 44, image: '/images/kangan/05.jpg' }),
  P({ id: 'p27', name: 'German Silver Bridal Combo', pack: 'Kada + kangan + glass set', category: 'oxidised', price: 2499, mrp: 4299, etaLabel: '2-3 DAYS', instant: true, rating: 4.8, reviews: 256, desc: 'Complete oxidised bridal combo: kada pair, kangan set and matching glass chudi, packed as one wedding set.', colors: ['#5b6472', '#aab4c0', '#2e3440'], art: 'kangan', stock: 30, image: '/images/kangan/01.jpg' }),
  P({ id: 'p28', name: 'Moti Pearl Chudi Set — Ivory', pack: 'Set of 12 pearl bangles', category: 'pearl', price: 1099, mrp: 1899, etaLabel: '2-3 DAYS', instant: true, rating: 4.7, reviews: 529, desc: 'Hand-strung ivory moti pearl chudi with glass-lac shine. Soft inner edge, all-day comfort.', colors: ['#f3e5d8', '#ffffff', '#c9a86a'], art: 'glass', stock: 72, image: '/images/festive/02.jpg' }),
  P({ id: 'p29', name: 'Pearl Bridal Kada Set', pack: '2 kade + 12 pearl chudi', category: 'pearl', price: 2799, mrp: 4699, etaLabel: '2-3 DAYS', instant: true, rating: 4.9, reviews: 341, badge: 'Bestseller', desc: 'Bridal pearl combination — pearl-woven kade with a full chudi dozen, wedding-photo ready.', colors: ['#f3e5d8', '#ffffff', '#c9a86a'], art: 'glass', personalisable: true, stock: 26, image: '/images/festive/04.jpg' }),
  P({ id: 'p30', name: 'Everyday Pearl Glass Set', pack: '12 glass + pearl border dozen', category: 'pearl', price: 699, mrp: 1199, etaLabel: '2-3 DAYS', instant: true, rating: 4.6, reviews: 864, desc: 'Daily-wear dozen with a delicate pearl border — office to evening, one set does it all.', colors: ['#f3e5d8', '#ffffff', '#c9a86a'], art: 'glass', stock: 95, image: '/images/festive/06.jpg' }),
  P({ id: 'p31', name: 'Kids Glass Chudi — Rainbow', pack: 'Set of 12 · size 1-8 to 2-2', category: 'kids', price: 349, mrp: 599, etaLabel: '2-3 DAYS', instant: true, rating: 4.6, reviews: 712, desc: 'Colourful glass chudi dozen made soft-edge for little wrists. Breakage-safe packing.', colors: ['#e11d48', '#f59e0b', '#0ea5e9'], art: 'glass', stock: 150, image: '/images/daily/03.jpg', sizes: ['1-8', '1-10', '2-0', '2-2'] }),
  P({ id: 'p32', name: 'Kids Floral Kada Pair', pack: 'Pair · soft-touch finish', category: 'kids', price: 449, mrp: 799, etaLabel: '2-3 DAYS', instant: true, rating: 4.5, reviews: 298, desc: 'Gentle floral kada pair for kids — smooth, lightweight and safe for daily wear.', colors: ['#ec4899', '#fbbf24', '#38bdf8'], art: 'kada', stock: 88, image: '/images/daily/05.jpg', sizes: ['1-8', '1-10', '2-0', '2-2'] }),
  P({ id: 'p33', name: 'Kids Festive Combo', pack: 'Kada + chudi · gift ready', category: 'kids', price: 599, mrp: 999, etaLabel: '2-3 DAYS', instant: true, rating: 4.7, reviews: 187, badge: 'Gift pick', desc: 'Birthday/festival gift combo for kids — kada pair plus rainbow chudi dozen in gift packing.', colors: ['#ec4899', '#fbbf24', '#38bdf8'], art: 'glass', stock: 64, image: '/images/daily/01.jpg', sizes: ['1-8', '1-10', '2-0', '2-2'] }),
];


/** Real web-sourced product photography, organised 6-7 images per type.
 *  Each product draws from its category pool in rotation; the SVG
 *  BangleArt remains as an instant fallback if an image fails to load. */
export const IMAGE_POOL: Record<string, string[]> = {
  bridal: ['/images/bridal/01.jpg', '/images/bridal/02.jpg', '/images/bridal/03.jpg', '/images/bridal/04.jpg', '/images/bridal/05.jpg', '/images/bridal/06.jpg', '/images/bridal/07.jpg'],
  glass: ['/images/glass/01.jpg', '/images/glass/02.jpg', '/images/glass/03.jpg', '/images/glass/04.jpg', '/images/glass/05.jpg', '/images/glass/06.jpg', '/images/glass/07.jpg'],
  kade: ['/images/kade/01.jpg', '/images/kade/02.jpg', '/images/kade/03.jpg', '/images/kade/04.jpg', '/images/kade/05.jpg', '/images/kade/06.jpg'],
  kangan: ['/images/kangan/01.jpg', '/images/kangan/02.jpg', '/images/kangan/03.jpg', '/images/kangan/04.jpg', '/images/kangan/05.jpg', '/images/kangan/06.jpg'],
  velvet: ['/images/velvet/01.jpg', '/images/velvet/02.jpg', '/images/velvet/03.jpg', '/images/velvet/04.jpg', '/images/velvet/05.jpg', '/images/velvet/06.jpg'],
  custom: ['/images/custom/01.jpg', '/images/custom/02.jpg', '/images/custom/03.jpg', '/images/custom/04.jpg', '/images/custom/05.jpg', '/images/custom/06.jpg'],
  festive: ['/images/festive/01.jpg', '/images/festive/02.jpg', '/images/festive/03.jpg', '/images/festive/04.jpg', '/images/festive/05.jpg', '/images/festive/06.jpg'],
  daily: ['/images/daily/01.jpg', '/images/daily/02.jpg', '/images/daily/03.jpg', '/images/daily/04.jpg', '/images/daily/05.jpg', '/images/daily/06.jpg'],
  gifting: ['/images/gifting/01.jpg', '/images/gifting/02.jpg', '/images/gifting/03.jpg', '/images/gifting/04.jpg', '/images/gifting/05.jpg', '/images/gifting/06.jpg'],
  oxidised: ['/images/kangan/01.jpg', '/images/kangan/02.jpg', '/images/kangan/03.jpg', '/images/kangan/04.jpg', '/images/kangan/05.jpg', '/images/kangan/06.jpg'],
  pearl: ['/images/festive/01.jpg', '/images/festive/02.jpg', '/images/festive/03.jpg', '/images/festive/04.jpg', '/images/festive/05.jpg', '/images/festive/06.jpg'],
  kids: ['/images/daily/01.jpg', '/images/daily/02.jpg', '/images/daily/03.jpg', '/images/daily/04.jpg', '/images/daily/05.jpg', '/images/daily/06.jpg'],
};
const poolSeen: Record<string, number> = {};
PRODUCTS.forEach((prod) => {
  const pool = IMAGE_POOL[prod.category] || IMAGE_POOL.bridal;
  const idx = poolSeen[prod.category] || 0;
  prod.image = pool[idx % pool.length];
  poolSeen[prod.category] = idx + 1;
});
export const poolFor = (category: string): string[] => IMAGE_POOL[category] || IMAGE_POOL.bridal;

export interface Promo { code: string; label: string; kind: 'pct' | 'flat'; value: number; min: number; cap?: number }
export const PROMOS: Promo[] = [
  { code: 'BRIDE10', label: '10% off bridal orders', kind: 'pct', value: 10, min: 999, cap: 250 },
  { code: 'FIRST50', label: '₹50 off your first order', kind: 'flat', value: 50, min: 499 },
  { code: 'FESTIVE15', label: '15% festive off', kind: 'pct', value: 15, min: 1499, cap: 350 },
];

export interface SamplePack { id: string; name: string; contents: string; price: number; mrp: number; moq: string; etaLabel: string; art: ArtKind; colors: [string, string, string]; marginNote: string; image: string }
export const SAMPLE_PACKS: SamplePack[] = [
  { id: 's1', name: 'Starter Sample Box', contents: '12 assorted sets · kada, glass & kangan', price: 999, mrp: 1999, moq: 'No MOQ', etaLabel: '48H DISPATCH', art: 'bridal', colors: ['#7e1a3a', '#ddb458', '#f6c3cf'], marginNote: 'Test 12 styles before you stock up', image: '/images/bridal/06.jpg' },
  { id: 's2', name: 'Bridal Trial Kit', contents: '6 bridal combos + 2 engraved velvet boxes', price: 2499, mrp: 4499, moq: '1 kit', etaLabel: '48H DISPATCH', art: 'box', colors: ['#470f22', '#ddb458', '#9c2349'], marginNote: 'Show brides at your boutique counter', image: '/images/velvet/02.jpg' },
  { id: 's3', name: 'Glass Chudi Tray — 144 Pcs', contents: '12 colours × 12 pcs, Firozabad tray packing', price: 3499, mrp: 5999, moq: '1 tray', etaLabel: 'KARKHANA DIRECT', art: 'glass', colors: ['#14532d', '#bc3358', '#ddb458'], marginNote: '≈ ₹24/pc against ₹60–90 street retail', image: '/images/glass/06.jpg' },
  { id: 's4', name: 'Karkhana Bulk Kada Lot', contents: '100 kada pairs · mixed sizes 2-4 to 2-8', price: 18999, mrp: 32999, moq: '100 pairs', etaLabel: 'BULK · 5–7 DAYS', art: 'kada', colors: ['#ddb458', '#966a1c', '#7e1a3a'], marginNote: 'Direct-from-bhatti pricing, GST invoice', image: '/images/kade/01.jpg' },
];

export const CITIES = [
  { city: 'Moradabad', area: 'Civil Lines', pincode: '244001', hub: 'Moradabad Mini Hub', eta: '2-3 days' },
  { city: 'Firozabad', area: 'Suhag Nagar', pincode: '283203', hub: 'Firozabad Karkhana Hub', eta: '2-3 days' },
  { city: 'Delhi', area: 'Karol Bagh', pincode: '110005', hub: 'Delhi Dark Store', eta: '2-4 days' },
  { city: 'Agra', area: 'MG Road', pincode: '282001', hub: 'Agra Hub', eta: '3-4 days' },
  { city: 'Jaipur', area: 'Moti Dungri', pincode: '302004', hub: 'Jaipur Hub', eta: '3-4 days' },
  { city: 'Lucknow', area: 'Hazratganj', pincode: '226001', hub: 'Lucknow Hub', eta: '2-4 days' },
  { city: 'Bareilly', area: 'Civil Lines', pincode: '243001', hub: 'Bareilly Hub', eta: '2-3 days' },
  { city: 'Meerut', area: 'Begum Bridge', pincode: '250001', hub: 'Meerut Hub', eta: '3-4 days' },
];

export const TRENDING_SEARCHES = ['bridal chooda', 'red glass chudi', 'velvet box engraved', 'lehenga match green', 'karwa chauth set', 'gold kada pair', 'pastel pink chudi'];
export const ENGRAVING_FEE = 299;
export const FREE_DELIVERY_ABOVE = 559;
