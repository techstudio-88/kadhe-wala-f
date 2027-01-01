'use client';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { ENGRAVING_FEE, FREE_DELIVERY_ABOVE, PROMOS, SIZES, type BangleSize, type Product, type Promo } from '@/data/catalog';
import type { LangId } from '@/lib/i18n';

export interface AppUser { name: string; email: string; phone: string }
export type CustomerStatus = 'NORMAL' | 'HOLD' | 'BANNED';
export interface ProductFlag { active?: boolean; featured?: boolean; stock?: number; price?: number }

/** Applies admin product controls: inactive hidden, featured pinned first,
 *  stock/price overrides. Generic over the catalogue Product shape. */
export function applyProductFlags<T extends { id: string; price: number; stock: number }>(list: T[], flags: Record<string, ProductFlag>): T[] {
  return list
    .filter((p) => flags[p.id]?.active !== false)
    .map((p) => {
      const f = flags[p.id];
      if (!f) return p;
      return { ...p, ...(f.stock !== undefined ? { stock: f.stock } : {}), ...(f.price !== undefined ? { price: f.price } : {}) };
    })
    .sort((a, b) => Number(flags[b.id]?.featured === true) - Number(flags[a.id]?.featured === true));
}

export interface Personalisation { brideName: string; groomNote?: string; weddingDate?: string; boxColor?: string }
export interface CartItem {
  key: string; productId: string; name: string; pack: string;
  price: number; mrp: number; qty: number; size: BangleSize;
  etaLabel: string; instant: boolean; art: string; colors: [string, string, string];
  personalisation?: Personalisation;
  custom?: { shadeName: string; shadeCss: string; style: string; finish?: string; photoThumb?: string };
}
export interface Order {
  id: string; items: CartItem[]; subtotal: number; discount: number; promoCode?: string; email?: string;
  deliveryFee: number; handlingFee: number; engravingFee: number; total: number;
  name: string; phone: string; address: string; pincode: string; city: string;
  payment: string; etaLabel: string; hasCustom: boolean; createdAt: number; hub: string; status?: string;
}
export interface Address { id: string; label: string; line: string; pincode: string; city: string }
export type Mode = 'instant' | 'custom' | 'boutique';

interface State {
  items: CartItem[]; promoCode?: string; orders: Order[]; wishlist: string[];
  defaultSize: BangleSize; profile: { name: string; phone: string };
  addresses: Address[]; location: { pincode: string; area: string; city: string; eta: string; hub: string; distKm?: number };
  lang: LangId; user: AppUser | null; langChosen: boolean;
  landingSeen: boolean; customerStatus: CustomerStatus; productFlags: Record<string, ProductFlag>;
  announcement: string; setAnnouncement: (t: string) => void;
  clientPromos: Promo[]; hydratePromos: () => void;
  splashSeen: boolean; setSplashSeen: (v: boolean) => void;
  welcomeSeen: boolean; setWelcomeSeen: (v: boolean) => void;
  guestMode: boolean; setGuestMode: (v: boolean) => void;
  customProducts: Product[]; hydrateListings: () => void; setCustomProducts: (p: Product[]) => void;
  vault: Record<string, any>; phoneVerified: boolean; setPhoneVerified: (v: boolean) => void;
  setLandingSeen: (v: boolean) => void; setCustomerStatus: (s: CustomerStatus) => void;
  setProductFlag: (id: string, patch: ProductFlag) => void; hydrateProductFlags: (f: Record<string, ProductFlag>) => void;
  cartBump: number;
  setLang: (l: LangId) => void; setUser: (u: AppUser | null) => void; setLangChosen: (v: boolean) => void;
  toasts: { id: number; msg: string; kind: 'ok' | 'err' | 'info' }[];
  pushToast: (msg: string, kind?: 'ok' | 'err' | 'info') => void; dismissToast: (id: number) => void;
  updateOrderStatus: (id: string, status: string) => void;
  // transient UI (not persisted)
  query: string; category: string; mode: Mode;
  setQuery: (q: string) => void; setCategory: (c: string) => void; setMode: (m: Mode) => void;
  addItem: (item: Omit<CartItem, 'key' | 'qty'>, qty?: number) => void;
  inc: (key: string) => void; dec: (key: string) => void; removeItem: (key: string) => void; clearCart: () => void;
  applyPromo: (code: string) => string; clearPromo: () => void;
  addOrder: (o: Order) => void; reorder: (o: Order) => void;
  toggleWish: (id: string) => void;
  setDefaultSize: (s: BangleSize) => void; setProfile: (p: { name: string; phone: string }) => void;
  addAddress: (a: Omit<Address, 'id'>) => void; removeAddress: (id: string) => void;
  setLocation: (l: State['location']) => void;
}

export const keyFor = (productId: string, size: string, p?: Personalisation, customName?: string) =>
  [productId, size, customName || '', p?.brideName || '', p?.weddingDate || ''].join('|');

export const useStore = create<State>()(persist((set, get) => ({
  items: [], promoCode: undefined, orders: [], wishlist: [],
  defaultSize: '2-4', profile: { name: '', phone: '' },
  addresses: [{ id: 'a1', label: 'Home', line: 'House 12, Civil Lines, Near Clock Tower', pincode: '244001', city: 'Moradabad' }],
  location: { pincode: '244001', area: 'Civil Lines', city: 'Moradabad', eta: '2-3 days', hub: 'Moradabad Mini Hub' },
  toasts: [],
  pushToast: (msg, kind = 'ok') => { const id = Date.now() + Math.random(); set((s) => ({ toasts: [...s.toasts.slice(-3), { id, msg, kind }] })); setTimeout(() => get().dismissToast(id), 3600); },
  dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
  updateOrderStatus: (id, status) => set((s) => ({ orders: s.orders.map((o) => o.id === id ? { ...o, status } : o) })),
  lang: 'en', user: null, langChosen: false,
  landingSeen: false, customerStatus: 'NORMAL', productFlags: {}, cartBump: 0, announcement: '', clientPromos: PROMOS, splashSeen: false, welcomeSeen: false, guestMode: false, customProducts: [], vault: {}, phoneVerified: false,
  setLang: (lang) => set({ lang }),
  setUser: (user) => {
    const s = get();
    const pick = (st: any) => ({ items: st.items, promoCode: st.promoCode, orders: st.orders, wishlist: st.wishlist, addresses: st.addresses, profile: st.profile, defaultSize: st.defaultSize });
    const keyOf = (u: AppUser | null, guest: boolean) => u ? `u:${((u as any).email || (u as any).phone || 'x').toLowerCase()}` : guest ? 'guest' : 'anon';
    const vault: Record<string, any> = { ...(s.vault as any) };
    const prevKey = keyOf(s.user, s.guestMode);
    vault[prevKey] = pick(s);
    const newKey = keyOf(user, false);
    const saved = vault[newKey];
    let merged: any = {};
    if (saved) {
      if (prevKey === 'guest' && newKey.startsWith('u:')) {
        const ordersById = new Map<string, any>();
        [...(saved.orders || []), ...(s.orders || [])].forEach((o: any) => ordersById.set(o.id, o));
        const cartByKey = new Map<string, any>();
        [...(saved.items || []), ...(s.items || [])].forEach((it: any) => { const ex = cartByKey.get(it.key); if (ex) ex.qty = Math.min(20, ex.qty + it.qty); else cartByKey.set(it.key, { ...it }); });
        merged = {
          orders: [...ordersById.values()], items: [...cartByKey.values()],
          wishlist: Array.from(new Set([...(saved.wishlist || []), ...(s.wishlist || [])])),
          addresses: [...(saved.addresses || []), ...(s.addresses || [])],
          profile: saved.profile?.name ? saved.profile : s.profile,
          defaultSize: saved.defaultSize || s.defaultSize, promoCode: saved.promoCode || s.promoCode,
        };
      } else merged = saved;
    }
    set({ user, guestMode: user ? false : s.guestMode, vault, ...merged });
  },
  setLangChosen: (langChosen) => set({ langChosen }),
  setLandingSeen: (landingSeen) => set({ landingSeen }), setCustomerStatus: (customerStatus) => set({ customerStatus }),
  setAnnouncement: (announcement) => set({ announcement }),
  setSplashSeen: (splashSeen) => set({ splashSeen }), setWelcomeSeen: (welcomeSeen) => set({ welcomeSeen }), setGuestMode: (guestMode) => {
    const s = get();
    if (s.user) { set({ guestMode }); return; }
    const pick = (st: any) => ({ items: st.items, promoCode: st.promoCode, orders: st.orders, wishlist: st.wishlist, addresses: st.addresses, profile: st.profile, defaultSize: st.defaultSize });
    const vault: Record<string, any> = { ...(s.vault as any) };
    vault[s.guestMode ? 'guest' : 'anon'] = pick(s);
    const saved = vault[guestMode ? 'guest' : 'anon'];
    set({ guestMode, vault, ...(saved || {}) });
  },
  setCustomProducts: (customProducts) => set({ customProducts }),
  setPhoneVerified: (phoneVerified) => set({ phoneVerified }),
  hydratePromos: () => { fetch('/api/coupons').then((r) => r.json()).then((d) => { if (Array.isArray(d.promos) && d.promos.length) set({ clientPromos: d.promos }); }).catch(() => {}); },
  hydrateListings: () => { fetch('/api/products').then((r) => r.json()).then((d) => { if (Array.isArray(d.products)) set({ customProducts: d.products.filter((p: Product) => p.id.startsWith('x')) }); }).catch(() => {}); },
  setProductFlag: (id, patch) => set((s) => ({ productFlags: { ...s.productFlags, [id]: { ...(s.productFlags[id] || {}), ...patch } } })),
  hydrateProductFlags: (flags) => set((s) => ({ productFlags: { ...s.productFlags, ...flags } })),
  query: '', category: 'all', mode: 'instant',
  setQuery: (query) => set({ query }), setCategory: (category) => set({ category }), setMode: (mode) => set({ mode }),
  addItem: (item, qty = 1) => set((s) => {
    const key = keyFor(item.productId, item.size, item.personalisation, item.custom?.shadeName);
    const ex = s.items.find((i) => i.key === key);
    if (ex) return { items: s.items.map((i) => i.key === key ? { ...i, qty: Math.min(20, i.qty + qty) } : i), cartBump: s.cartBump + 1 };
    return { items: [...s.items, { ...item, key, qty }], cartBump: s.cartBump + 1 };
  }),
  inc: (key) => set((s) => ({ items: s.items.map((i) => i.key === key ? { ...i, qty: Math.min(20, i.qty + 1) } : i) })),
  dec: (key) => set((s) => ({ items: s.items.map((i) => i.key === key ? { ...i, qty: i.qty - 1 } : i).filter((i) => i.qty > 0) })),
  removeItem: (key) => set((s) => ({ items: s.items.filter((i) => i.key !== key) })),
  clearCart: () => set({ items: [], promoCode: undefined }),
  applyPromo: (code) => {
    const c = code.trim().toUpperCase();
    const promo = get().clientPromos.find((p) => p.code === c);
    if (!promo) return 'Invalid promo code';
    const sub = get().items.reduce((a, i) => a + i.price * i.qty, 0);
    if (sub < promo.min) return `${c} needs a minimum order of ₹${promo.min.toLocaleString('en-IN')}`;
    set({ promoCode: c }); return `${c} applied — ${promo.label}`;
  },
  clearPromo: () => set({ promoCode: undefined }),
  addOrder: (o) => set((s) => ({ orders: [o, ...s.orders] })),
  reorder: (o) => set((s) => {
    const items = [...s.items];
    o.items.forEach((oi) => {
      const ex = items.find((i) => i.key === oi.key);
      if (ex) ex.qty = Math.min(20, ex.qty + oi.qty); else items.push({ ...oi });
    });
    return { items };
  }),
  toggleWish: (id) => set((s) => ({ wishlist: s.wishlist.includes(id) ? s.wishlist.filter((w) => w !== id) : [...s.wishlist, id] })),
  setDefaultSize: (defaultSize) => set({ defaultSize }),
  setProfile: (profile) => set({ profile }),
  addAddress: (a) => set((s) => ({ addresses: [...s.addresses, { ...a, id: 'a' + Date.now() }] })),
  removeAddress: (id) => set((s) => ({ addresses: s.addresses.filter((a) => a.id !== id) })),
  setLocation: (location) => set({ location }),
}), {
  name: 'khanak-store-v1',
  partialize: (s) => ({ items: s.items, promoCode: s.promoCode, orders: s.orders, wishlist: s.wishlist, defaultSize: s.defaultSize, profile: s.profile, addresses: s.addresses, location: s.location, lang: s.lang, user: s.user, langChosen: s.langChosen, landingSeen: s.landingSeen, customerStatus: s.customerStatus, productFlags: s.productFlags, announcement: s.announcement, splashSeen: s.splashSeen, welcomeSeen: s.welcomeSeen, guestMode: s.guestMode, vault: s.vault, phoneVerified: s.phoneVerified }),
}));

export interface Totals { subtotal: number; mrpTotal: number; discount: number; autoOffer: number; deliveryFee: number; handlingFee: number; engravingFee: number; total: number; count: number; savings: number }
export function cartTotals(items: CartItem[], promoCode?: string, promos: Promo[] = PROMOS): Totals {
  const subtotal = items.reduce((a, i) => a + i.price * i.qty, 0);
  const mrpTotal = items.reduce((a, i) => a + (i.mrp || i.price) * i.qty, 0);
  const engravingFee = items.reduce((a, i) => a + (i.personalisation ? ENGRAVING_FEE * i.qty : 0), 0);
  const promo = promos.find((p) => p.code === promoCode);
  let discount = 0;
  if (promo && subtotal >= promo.min) {
    discount = promo.kind === 'pct' ? Math.min(promo.cap || Infinity, Math.round(subtotal * promo.value / 100)) : promo.value;
  }
  const deliveryFee = items.length === 0 || subtotal >= FREE_DELIVERY_ABOVE ? 0 : 49;
  const handlingFee = items.length === 0 || subtotal >= 999 ? 0 : 25;
  const autoOffer = subtotal >= 1159 ? 50 : 0;
  return { subtotal, mrpTotal, discount, autoOffer, deliveryFee, handlingFee, engravingFee, total: Math.max(0, subtotal - discount - autoOffer + deliveryFee + handlingFee + engravingFee), count: items.reduce((a, i) => a + i.qty, 0), savings: (mrpTotal - subtotal) + discount + autoOffer };
}

/** Demo-accelerated live tracking step: a step every ~18s (instant) / 40s (custom). */
export function trackingStep(order: Order, now = Date.now()): number {
  const elapsedSec = Math.max(0, (now - order.createdAt) / 1000);
  const per = order.hasCustom ? 40 : 18;
  return Math.min(4, Math.floor(elapsedSec / per));
}
export const TRACKING_STEPS = ['Confirmed', 'Packed at Karkhana / Hub', 'Shipped', 'Out for Delivery', 'Delivered'];
export { SIZES };
