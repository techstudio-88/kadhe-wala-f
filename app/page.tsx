'use client';
import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, BadgeCheck, Camera, Factory, Gift, ShieldCheck, ShoppingCart, Sparkles, Timer, Truck } from 'lucide-react';
import Navbar from '@/components/Navbar';
import CategoryRail from '@/components/CategoryRail';
import ProductGrid from '@/components/ProductGrid';
import CartDrawer from '@/components/CartDrawer';
import ShadeMatchModal from '@/components/ShadeMatchModal';
import PersonalizeModal from '@/components/PersonalizeModal';
import OrderModal from '@/components/OrderModal';
import BoutiquePanel from '@/components/BoutiquePanel';
import { PRODUCTS, type Product } from '@/data/catalog';
import { cartTotals, useStore, type Order } from '@/store/cartStore';
import { inr } from '@/lib/format';

export default function Home() {
  const category = useStore((s) => s.category); const setCategory = useStore((s) => s.setCategory);
  const query = useStore((s) => s.query); const setQuery = useStore((s) => s.setQuery);
  const mode = useStore((s) => s.mode); const setMode = useStore((s) => s.setMode);
  const items = useStore((s) => s.items); const promoCode = useStore((s) => s.promoCode);
  const location = useStore((s) => s.location);

  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [cartOpen, setCartOpen] = useState(false);
  const [shadeOpen, setShadeOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [trackOrderId, setTrackOrderId] = useState<string | null>(null);
  const [personalise, setPersonalise] = useState<Product | null>(null);
  const [toast, setToast] = useState('');

  useEffect(() => {
    let alive = true;
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => { if (alive && Array.isArray(d.products) && d.products.length) setProducts(d.products); })
      .catch(() => { /* local catalogue is the source of truth on first paint */ });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const filtered = useMemo(() => {
    let list = products;
    if (mode === 'custom') list = list.filter((p) => p.category === 'custom' || !p.instant);
    else if (category !== 'all') list = list.filter((p) => p.category === category);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((p) => `${p.name} ${p.pack} ${p.category} ${p.desc}`.toLowerCase().includes(q));
    return list;
  }, [products, category, query, mode]);

  const totals = cartTotals(items, promoCode);
  const openTracker = (o: Order) => { setTrackOrderId(o.id); setAccountOpen(true); };
  const scrollGrid = () => document.getElementById('grid')?.scrollIntoView({ behavior: 'smooth' });

  const banners = [
    {
      eyebrow: 'Custom · 24–48H', title: 'Lehenga Shade Match', sub: 'Upload your outfit photo. Exact-shade kade, kangan & chudi from the karkhana.',
      cta: 'Match my lehenga', icon: <Camera size={20} />, cls: 'from-brand-900 via-brand-700 to-brand-500',
      onClick: () => setShadeOpen(true),
    },
    {
      eyebrow: 'Firozabad Karkhana Direct', title: 'Bhatti-to-Hub in Hours', sub: 'Glass chudi & kada packed at the source — no middlemen, honest MRP strike-offs.',
      cta: 'Shop instant sets', icon: <Factory size={20} />, cls: 'from-emerald-950 via-emerald-800 to-emerald-600',
      onClick: () => { setMode('instant'); setCategory('glass'); scrollGrid(); },
    },
    {
      eyebrow: 'Bridal Keepsake', title: 'Velvet Box + Engraving', sub: 'Bride name & wedding date in gold foil on a luxury velvet box. From ₹299.',
      cta: 'Personalise a box', icon: <Gift size={20} />, cls: 'from-gold-700 via-gold-600 to-gold-400 text-brand-950',
      onClick: () => { setMode('instant'); setCategory('velvet'); scrollGrid(); },
    },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar onOpenCart={() => setCartOpen(true)} onOpenAccount={() => { setTrackOrderId(null); setAccountOpen(true); }} onOpenShade={() => setShadeOpen(true)} />
      <CategoryRail onOpenShade={() => setShadeOpen(true)} />

      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-4 pb-28 sm:pb-10">
        {/* Mode switch */}
        <div className="flex items-center gap-2 mt-3 overflow-x-auto no-scrollbar" role="tablist" aria-label="Shopping mode">
          {([
            { id: 'instant', label: '⚡ Instant · 15 mins', desc: 'Hub-ready sets' },
            { id: 'custom', label: '🎨 Lehenga-Match Custom', desc: 'Made to your shade' },
            { id: 'boutique', label: '🏭 Boutique B2B', desc: 'Samples & karkhana lots' },
          ] as const).map((m) => (
            <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => { setMode(m.id); if (m.id === 'boutique') document.getElementById('boutique')?.scrollIntoView({ behavior: 'smooth' }); else scrollGrid(); }}
              className={`shrink-0 px-3.5 py-2 rounded-full border-2 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${mode === m.id ? 'bg-brand-700 text-white border-brand-700 shadow-card' : 'bg-white border-brand-100 text-neutral-700 hover:border-brand-300'}`}>
              <span className="block text-[13px] font-extrabold leading-tight">{m.label}</span>
              <span className={`block text-[10px] ${mode === m.id ? 'text-brand-200' : 'text-neutral-400'}`}>{m.desc}</span>
            </button>
          ))}
          <span className="ml-auto hidden md:flex items-center gap-1.5 text-xs font-semibold text-neutral-500 shrink-0"><Timer size={14} className="text-brand-600" /> Delivering to {location.city} {location.pincode} in {location.eta}</span>
        </div>

        {/* Hero banners */}
        <section className="grid md:grid-cols-3 gap-2.5 sm:gap-3.5 mt-3" aria-label="Offers">
          {banners.map((b) => (
            <button key={b.title} onClick={b.onClick} className={`relative overflow-hidden rounded-3xl p-4 sm:p-5 text-left bg-gradient-to-br ${b.cls} text-white shadow-card hover:shadow-pop hover:-translate-y-0.5 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600`}>
              <span className="w-10 h-10 rounded-2xl bg-white/15 grid place-items-center mb-2.5">{b.icon}</span>
              <span className="block text-[10px] font-extrabold tracking-[.16em] uppercase opacity-80">{b.eyebrow}</span>
              <span className="block text-lg sm:text-xl font-black leading-tight mt-0.5">{b.title}</span>
              <span className="block text-xs opacity-85 mt-1 leading-relaxed">{b.sub}</span>
              <span className="inline-flex items-center gap-1 mt-3 text-xs font-extrabold bg-white text-brand-900 rounded-full px-3 py-1.5">{b.cta} <ArrowRight size={13} /></span>
            </button>
          ))}
        </section>

        {/* Trust strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mt-3" aria-label="Store promises">
          {[
            { icon: <Truck size={17} />, t: '15-min hub delivery', s: `In ${location.city} & nearby` },
            { icon: <Sparkles size={17} />, t: 'Photo shade-match', s: '24–48H karkhana made' },
            { icon: <BadgeCheck size={17} />, t: 'Free size exchange', s: '2-2 to 2-10, no questions' },
            { icon: <ShieldCheck size={17} />, t: 'UPI · Card · COD', s: 'GST invoice on request' },
          ].map((x) => (
            <div key={x.t} className="bg-white border border-brand-100 rounded-2xl px-3 py-2.5 flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-brand-50 text-brand-700 grid place-items-center shrink-0">{x.icon}</span>
              <span><span className="block text-xs font-extrabold leading-tight">{x.t}</span><span className="block text-[11px] text-neutral-400">{x.s}</span></span>
            </div>
          ))}
        </section>

        {mode === 'boutique' ? (
          <div id="boutique" className="mt-6 scroll-mt-40">
            <BoutiquePanel onCartOpen={() => setCartOpen(true)} />
            <div className="mt-8">
              <ProductGrid title="B2B-ready bestsellers" subtitle="The same sets boutiques reorder by the tray — instant stock also available." products={products.filter((p) => p.instant).slice(0, 10)} onPersonalise={setPersonalise} onClear={() => { setMode('instant'); setCategory('all'); setQuery(''); }} />
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-10">
            <ProductGrid
              title={query ? `Results for “${query}”` : mode === 'custom' ? 'Lehenga-match & custom-made' : category === 'all' ? 'Bestselling this week' : `${category[0].toUpperCase()}${category.slice(1)} sets`}
              subtitle={mode === 'custom' ? 'Made to your outfit shade at the karkhana in 24–48 hrs, with free size exchange.' : `Delivered in ${location.eta} from ${location.hub} · Free delivery over ₹499`}
              products={filtered}
              onPersonalise={setPersonalise}
              onClear={() => { setMode('instant'); setCategory('all'); setQuery(''); }}
              emptyAction={<button onClick={() => setShadeOpen(true)} className="px-4 py-2 rounded-lg bg-brand-700 text-white font-bold text-sm inline-flex items-center gap-2"><Camera size={15} /> Try shade-match</button>}
            />
            {mode === 'instant' && !query && category === 'all' && (
              <>
                <ProductGrid title="Bridal & festive ready" subtitle="Karwa Chauth, Teej and wedding-day sets with the velvet-box option."
                  products={products.filter((p) => ['bridal', 'festive'].includes(p.category)).slice(0, 10)} onPersonalise={setPersonalise} onClear={() => { setCategory('all'); }} />
                <ProductGrid title="Karkhana custom makes" subtitle="Engraved kade, polki kangan and shade-matched sets — crafted after your confirmation."
                  products={products.filter((p) => !p.instant)} onPersonalise={setPersonalise} onClear={() => { setCategory('all'); }} />
              </>
            )}
          </div>
        )}

        {/* Karkhana story strip */}
        <section className="mt-10 bg-white border border-brand-100 rounded-3xl p-5 sm:p-6 grid sm:grid-cols-3 gap-4">
          {[
            { t: '1 · Pick from hub stock', s: 'Instant sets leave your city hub in minutes — the Blinkit way, for bangles.' },
            { t: '2 · Or match your lehenga', s: 'Send one photo. We pull your shade and craft the set in Firozabad in 24–48H.' },
            { t: '3 · Box it like a trousseau', s: 'Add the engraved velvet box with bride name & wedding date before dispatch.' },
          ].map((x) => (
            <div key={x.t}><p className="font-extrabold text-sm text-brand-800">{x.t}</p><p className="text-sm text-neutral-500 mt-1 leading-relaxed">{x.s}</p></div>
          ))}
        </section>
      </main>

      <footer className="bg-brand-950 text-brand-100">
        <div className="max-w-7xl mx-auto px-4 py-8 grid sm:grid-cols-4 gap-6 text-sm">
          <div>
            <p className="text-xl font-black text-white">khanak<span className="text-gold-400">.</span></p>
            <p className="text-xs text-brand-200 mt-1.5 leading-relaxed">Kade, kangan & bangles at quick-commerce speed — from Firozabad’s karkhanas to your wrist, and made-to-shade for your big day.</p>
          </div>
          <nav aria-label="Shop"><p className="font-extrabold text-white mb-2">Shop</p>
            <ul className="space-y-1.5 text-brand-200">
              <li><button className="hover:text-gold-300" onClick={() => { setMode('instant'); setCategory('bridal'); scrollGrid(); }}>Bridal sets</button></li>
              <li><button className="hover:text-gold-300" onClick={() => setShadeOpen(true)}>Lehenga shade-match</button></li>
              <li><button className="hover:text-gold-300" onClick={() => { setMode('instant'); setCategory('velvet'); scrollGrid(); }}>Velvet boxes</button></li>
              <li><button className="hover:text-gold-300" onClick={() => { setMode('boutique'); }}>Boutique samples (B2B)</button></li>
            </ul></nav>
          <nav aria-label="Account"><p className="font-extrabold text-white mb-2">Account</p>
            <ul className="space-y-1.5 text-brand-200">
              <li><button className="hover:text-gold-300" onClick={() => { setTrackOrderId(null); setAccountOpen(true); }}>Track my order</button></li>
              <li><button className="hover:text-gold-300" onClick={() => { setTrackOrderId(null); setAccountOpen(true); }}>Saved sizes & addresses</button></li>
              <li><button className="hover:text-gold-300" onClick={() => setCartOpen(true)}>My cart {totals.count ? `· ${inr(totals.total)}` : ''}</button></li>
            </ul></nav>
          <div><p className="font-extrabold text-white mb-2">Hubs & karkhana</p>
            <p className="text-xs text-brand-200 leading-relaxed">Moradabad Mini Hub · Civil Lines 244001<br />Firozabad Karkhana Hub · Suhag Nagar 283203<br />Support 9am–10pm · care@khanak.example</p></div>
        </div>
        <div className="border-t border-white/10"><p className="max-w-7xl mx-auto px-4 py-3 text-[11px] text-brand-300">© 2026 Khanak · Demo storefront — orders persist on this device; connect Supabase (see README) to sync them.</p></div>
      </footer>

      {/* Floating cart pill (Blinkit-style, mobile + desktop when drawer closed) */}
      {totals.count > 0 && !cartOpen && (
        <button onClick={() => setCartOpen(true)} aria-label={`View cart, ${totals.count} items, ${inr(totals.total)}`}
          className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-5 sm:bottom-5 z-40 bg-brand-700 hover:bg-brand-800 text-white rounded-2xl shadow-pop px-4 py-3.5 flex items-center gap-3 animate-rise focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 sm:min-w-[320px]">
          <ShoppingCart size={20} className="text-gold-300 shrink-0" />
          <span className="text-left leading-tight flex-1"><span className="block text-sm font-extrabold">{totals.count} item{totals.count > 1 ? 's' : ''} · {inr(totals.total)}</span><span className="block text-[11px] text-brand-200">{totals.deliveryFee === 0 ? 'FREE delivery unlocked' : `Add ${inr(499 - totals.subtotal)} for FREE delivery`}</span></span>
          <span className="font-extrabold text-sm flex items-center gap-1">View cart <ArrowRight size={15} /></span>
        </button>
      )}

      {toast && <div role="status" className="fixed bottom-24 sm:bottom-6 left-1/2 -translate-x-1/2 z-[80] bg-brand-950 text-white text-sm font-bold px-4 py-3 rounded-2xl shadow-pop animate-rise max-w-[92vw] text-center">{toast}</div>}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onPlaced={openTracker} />
      <ShadeMatchModal open={shadeOpen} onClose={() => setShadeOpen(false)} onAdded={() => { setToast('Your shade-matched set is in the cart — bespoke making starts after checkout.'); setCartOpen(true); }} />
      <PersonalizeModal product={personalise} onClose={() => setPersonalise(null)} onAdded={() => { setToast('Personalised velvet box added to your cart.'); setCartOpen(true); }} />
      <OrderModal open={accountOpen} onClose={() => setAccountOpen(false)} initialOrderId={trackOrderId} onCartOpen={() => setCartOpen(true)} />
    </div>
  );
}
