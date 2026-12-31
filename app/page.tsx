'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { ArrowRight, BadgeCheck, Camera, Factory, Gift, ShieldCheck, ShoppingCart, Sparkles, Timer, Truck } from 'lucide-react';
import Navbar from '@/components/Navbar';
import CategoryRail from '@/components/CategoryRail';
import ProductGrid from '@/components/ProductGrid';
import CartDrawer from '@/components/CartDrawer';
import ShadeMatchModal from '@/components/ShadeMatchModal';
import PersonalizeModal from '@/components/PersonalizeModal';
import OrderModal from '@/components/OrderModal';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import MobileTabBar from '@/components/MobileTabBar';
import ToastViewport from '@/components/ToastViewport';
import BoutiquePanel from '@/components/BoutiquePanel';
import Splash from '@/components/Splash';
import AuthScreen from '@/components/AuthScreen';
import Landing from '@/components/Landing';
import OfferCarousel, { type OfferSlide } from '@/components/OfferCarousel';
import Reveal from '@/components/Reveal';
import { PRODUCTS, type Product } from '@/data/catalog';
import { applyProductFlags, cartTotals, useStore, type Order } from '@/store/cartStore';
import { themeCssVars } from '@/lib/themes';
import { t } from '@/lib/i18n';
import { inr } from '@/lib/format';

function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2.5 sm:gap-3.5" aria-label="Loading products" aria-busy="true">
      {Array.from({ length: 10 }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-brand-100 overflow-hidden">
          <div className="skeleton aspect-square" />
          <div className="p-3 space-y-2">
            <div className="skeleton h-3 rounded w-2/3" />
            <div className="skeleton h-3 rounded w-full" />
            <div className="skeleton h-3 rounded w-1/2" />
            <div className="flex justify-between items-center pt-1"><div className="skeleton h-4 w-12 rounded" /><div className="skeleton h-8 w-16 rounded-lg" /></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Home() {
  const category = useStore((s) => s.category); const setCategory = useStore((s) => s.setCategory);
  const query = useStore((s) => s.query); const setQuery = useStore((s) => s.setQuery);
  const mode = useStore((s) => s.mode); const setMode = useStore((s) => s.setMode);
  const items = useStore((s) => s.items); const promoCode = useStore((s) => s.promoCode);
  const location = useStore((s) => s.location);
  const lang = useStore((s) => s.lang); const setLang = useStore((s) => s.setLang);
  const user = useStore((s) => s.user); const setUser = useStore((s) => s.setUser);
  const langChosen = useStore((s) => s.langChosen); const setLangChosen = useStore((s) => s.setLangChosen);
  const applyPromo = useStore((s) => s.applyPromo);
  const pushToast = useStore((s) => s.pushToast);
  const landingSeen = useStore((s) => s.landingSeen); const setLandingSeen = useStore((s) => s.setLandingSeen);
  const setCustomerStatus = useStore((s) => s.setCustomerStatus);
  const productFlags = useStore((s) => s.productFlags); const hydrateProductFlags = useStore((s) => s.hydrateProductFlags);

  const [boot, setBoot] = useState<'splash' | 'landing' | 'auth' | 'app'>('splash');
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [cartOpen, setCartOpen] = useState(false);
  const [shadeOpen, setShadeOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [trackOrderId, setTrackOrderId] = useState<string | null>(null);
  const [personalise, setPersonalise] = useState<Product | null>(null);
  const [toast, setToast] = useState('');
  const [gridLoading, setGridLoading] = useState(false);

  // Admin product controls (pulled items, pins, stock/price) — sync on boot.
  useEffect(() => {
    fetch('/api/product-flags').then((r) => r.json()).then((d) => { if (d.flags) hydrateProductFlags(d.flags); }).catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Account-control sync: HOLD tags the store (checkout blocks ordering);
  // BANNED bounces back to login with a reason.
  useEffect(() => {
    if (!user) return;
    fetch('/api/customer-status', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: user.email, phone: user.phone }) })
      .then((r) => r.json())
      .then((d) => {
        if (!d.status) return;
        setCustomerStatus(d.status);
        if (d.status === 'BANNED') {
          setUser(null); setCustomerStatus('NORMAL'); setBoot('auth');
          pushToast('Ye account band hai — login nahi ho sakta. Support ko WhatsApp karke appeal karo.', 'err');
        }
      })
      .catch(() => {});
  }, [user?.email, user?.phone]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let alive = true;
    fetch('/api/products')
      .then((r) => r.json())
      .then((d) => { if (alive && Array.isArray(d.products) && d.products.length) setProducts(d.products); })
      .catch(() => { /* local catalogue is the source of truth on first paint */ });
    return () => { alive = false; };
  }, []);

  // Mobile taskbar "Account" on dedicated pages lands here with ?account=1.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('account') === '1') {
      setAccountOpen(true);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  // Google OAuth return: /?google=ok&email=...&name=... (callback redirects here)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const g = params.get('google');
    if (!g) return;
    if (g === 'ok') {
      const email = params.get('email') || '';
      const name = params.get('name') || 'Google User';
      setUser({ name, email, phone: '' });
      setLangChosen(true);
      pushToast(`Welcome, ${name.split(' ')[0]}! Google se login ho gaya. 🎉`);
    } else if (g === 'not-configured') {
      pushToast('Google login abhi configure nahi hai — email se login karo.', 'err');
    } else {
      pushToast('Google login pura nahi hua — dobara try karo ya email use karo.', 'err');
    }
    window.history.replaceState({}, '', window.location.pathname);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!toast) return;
    const tm = setTimeout(() => setToast(''), 3200);
    return () => clearTimeout(tm);
  }, [toast]);

  // Blinkit-style shimmer while the grid "fetches" on category/mode switch.
  useEffect(() => {
    setGridLoading(true);
    const tm = setTimeout(() => setGridLoading(false), 500);
    return () => clearTimeout(tm);
  }, [category, mode]);

  const filtered = useMemo(() => {
    let list = applyProductFlags(products, productFlags);
    if (mode === 'custom') list = list.filter((p) => p.category === 'custom' || !p.instant);
    else if (category !== 'all') list = list.filter((p) => p.category === category);
    const q = query.trim().toLowerCase();
    if (q) list = list.filter((p) => `${p.name} ${p.pack} ${p.category} ${p.desc}`.toLowerCase().includes(q));
    return list;
  }, [products, productFlags, category, query, mode]);

  const totals = cartTotals(items, promoCode);
  const themeVars = themeCssVars(mode === 'boutique' ? 'all' : category) as CSSProperties;
  const openTracker = (o: Order) => { setTrackOrderId(o.id); setAccountOpen(true); };
  const scrollGrid = () => document.getElementById('grid')?.scrollIntoView({ behavior: 'smooth' });

  const banners = [
    {
      eyebrow: 'Custom · 24–48H', title: t(lang, 'hero1t'), sub: t(lang, 'hero1s'),
      cta: t(lang, 'hero1c'), icon: <Camera size={20} />, cls: 'from-brand-900 via-brand-700 to-brand-500', img: '/images/custom/01.jpg',
      onClick: () => setShadeOpen(true),
    },
    {
      eyebrow: 'Firozabad Karkhana Direct', title: t(lang, 'hero2t'), sub: t(lang, 'hero2s'),
      cta: t(lang, 'hero2c'), icon: <Factory size={20} />, cls: 'from-emerald-950 via-emerald-800 to-emerald-600', img: '/images/glass/06.jpg',
      onClick: () => { setMode('instant'); setCategory('glass'); scrollGrid(); },
    },
    {
      eyebrow: 'Bridal Keepsake', title: t(lang, 'hero3t'), sub: t(lang, 'hero3s'),
      cta: t(lang, 'hero3c'), icon: <Gift size={20} />, cls: 'from-gold-700 via-gold-600 to-gold-400 text-brand-950', img: '/images/velvet/02.jpg',
      onClick: () => { setMode('instant'); setCategory('velvet'); scrollGrid(); },
    },
  ];

  const offerSlides: OfferSlide[] = [
    { id: 'promo-bride', eyebrow: 'Promo · Tap to apply', title: 'BRIDE10 — 10% OFF', sub: 'Bridal orders over ₹999 par flat 10% off (max ₹250). Cart mein auto-apply ho jayega.', cta: 'Apply BRIDE10', cls: 'from-brand-900 via-brand-700 to-brand-500', icon: 'percent', onClick: () => setToast(applyPromo('BRIDE10')) },
    { id: 'promo-first', eyebrow: 'New here?', title: 'FIRST50 — ₹50 OFF', sub: 'Pehle order par ₹50 off, ₹499+ ke orders par. Kada pair se shuruaat karo.', cta: 'Apply FIRST50', cls: 'from-emerald-950 via-emerald-800 to-emerald-600', icon: 'percent', onClick: () => setToast(applyPromo('FIRST50')) },
    { id: 'shade', eyebrow: 'Custom · 24–48H', title: t(lang, 'hero1t'), sub: t(lang, 'hero1s'), cta: t(lang, 'hero1c'), cls: 'from-fuchsia-950 via-fuchsia-800 to-fuchsia-600', icon: 'camera', image: '/images/custom/03.jpg', onClick: () => setShadeOpen(true) },
    { id: 'boutique', eyebrow: 'Boutique B2B', title: 'Karkhana Sample Packs', sub: '₹999 se shuruaat — 12 styles test karo, phir bulk lot lo. GST invoice included.', cta: 'Boutique mode kholo', cls: 'from-gold-700 via-gold-600 to-gold-400', icon: 'factory', image: '/images/bridal/06.jpg', onClick: () => { setMode('boutique'); document.getElementById('boutique')?.scrollIntoView({ behavior: 'smooth' }); } },
  ];

  if (boot === 'splash') return <Splash onDone={() => setBoot(!landingSeen || !langChosen ? 'landing' : user ? 'app' : 'auth')} />;

  if (boot === 'landing') {
    return (
      <Landing
        onStart={() => { setLandingSeen(true); setLangChosen(true); setBoot(user ? 'app' : 'auth'); }}
        onMatch={() => { setLandingSeen(true); setLangChosen(true); setBoot('app'); setTimeout(() => setShadeOpen(true), 350); }}
      />
    );
  }

  if (boot === 'auth') {
    return (
      <>
        <AuthScreen lang={lang} setLang={setLang}
          onAuthed={(u) => { setUser(u); setBoot('app'); setToast(`Welcome, ${u.name.split(' ')[0]}! 🎉`); }}
          onGuest={() => setBoot('app')}
          onOpenShade={() => { setBoot('app'); setTimeout(() => setShadeOpen(true), 350); }} />
        <ShadeMatchModal open={shadeOpen} onClose={() => setShadeOpen(false)} onAdded={() => { setToast('Your shade-matched set is in the cart.'); setBoot('app'); setCartOpen(true); }} />
        <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onPlaced={openTracker} />
        <ToastViewport />
        {toast && <div role="status" className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[90] bg-brand-950 text-white text-sm font-bold px-4 py-3 rounded-2xl shadow-pop animate-rise">{toast}</div>}
      </>
    );
  }

  return (
    <div style={themeVars} className="min-h-screen flex flex-col bg-cream">
      <Navbar onOpenCart={() => setCartOpen(true)} onOpenAccount={() => { setTrackOrderId(null); setAccountOpen(true); }} onOpenShade={() => setShadeOpen(true)} />
      <CategoryRail onOpenShade={() => setShadeOpen(true)} />

      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-4 pb-28 sm:pb-10">
        {/* Mode switch */}
        <div className="flex items-center gap-2 mt-3 overflow-x-auto no-scrollbar" role="tablist" aria-label="Shopping mode">
          {([
            { id: 'instant', label: t(lang, 'modeInstant'), desc: 'Hub-ready sets' },
            { id: 'custom', label: t(lang, 'modeCustom'), desc: 'Made to your shade' },
            { id: 'boutique', label: t(lang, 'modeBoutique'), desc: 'Samples & karkhana lots' },
          ] as const).map((m) => (
            <button key={m.id} role="tab" aria-selected={mode === m.id} onClick={() => { setMode(m.id); if (m.id === 'boutique') document.getElementById('boutique')?.scrollIntoView({ behavior: 'smooth' }); else scrollGrid(); }}
              className={`shrink-0 px-3.5 py-2 rounded-full border-2 text-left transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${mode === m.id ? 'bg-brand-700 text-white border-brand-700 shadow-card scale-[1.03]' : 'bg-white border-brand-100 text-neutral-700 hover:border-brand-300 hover:scale-[1.02]'}`}>
              <span className="block text-[13px] font-extrabold leading-tight">{m.label}</span>
              <span className={`block text-[10px] ${mode === m.id ? 'text-brand-200' : 'text-neutral-400'}`}>{m.desc}</span>
            </button>
          ))}
          <span className="ml-auto hidden md:flex items-center gap-1.5 text-xs font-semibold text-neutral-500 shrink-0"><Timer size={14} className="text-brand-600" /> {location.city} {location.pincode} · {location.eta}</span>
        </div>

        {/* Blinkit/Flipkart-Mint style: auto-sliding offers right under search */}
        <div className="mt-3 animate-rise" key={lang}>
          <OfferCarousel slides={offerSlides} lang={lang} />
        </div>

        {/* Hero banners */}
        <Reveal className="mt-3">
          <section className="grid md:grid-cols-3 gap-2.5 sm:gap-3.5" aria-label="Offers">
            {banners.map((b, i) => (
              <button key={b.title} onClick={b.onClick} style={{ transitionDelay: `${i * 60}ms` }} className={`relative overflow-hidden rounded-3xl p-4 sm:p-5 text-left bg-gradient-to-br ${b.cls} text-white shadow-card hover:shadow-pop hover:-translate-y-1 hover:scale-[1.02] transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600`}>
                {'img' in b && b.img && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.img} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover opacity-30 group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                )}
                <span className="relative w-10 h-10 rounded-2xl bg-white/15 grid place-items-center mb-2.5 animate-floaty" style={{ animationDelay: `${i * 400}ms` }}>{b.icon}</span>
                <span className="relative block text-[10px] font-extrabold tracking-[.16em] uppercase opacity-80">{b.eyebrow}</span>
                <span className="relative block text-lg sm:text-xl font-black leading-tight mt-0.5">{b.title}</span>
                <span className="relative block text-xs opacity-85 mt-1 leading-relaxed">{b.sub}</span>
                <span className="relative inline-flex items-center gap-1 mt-3 text-xs font-extrabold bg-white text-brand-900 rounded-full px-3 py-1.5">{b.cta} <ArrowRight size={13} /></span>
              </button>
            ))}
          </section>
        </Reveal>

        {/* Trust strip */}
        <Reveal delay={80}>
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mt-3" aria-label="Store promises">
            {[
              { icon: <Truck size={17} />, t: t(lang, 'modeInstant'), s: `In ${location.city} & nearby` },
              { icon: <Sparkles size={17} />, t: 'Photo shade-match', s: '24–48H karkhana made' },
              { icon: <BadgeCheck size={17} />, t: 'Free size exchange', s: '2-2 to 2-10, no questions' },
              { icon: <ShieldCheck size={17} />, t: 'UPI · Card · COD', s: 'GST invoice on request' },
            ].map((x) => (
              <div key={x.t} className="bg-white border border-brand-100 rounded-2xl px-3 py-2.5 flex items-center gap-2.5 hover:shadow-card hover:-translate-y-0.5 transition-all duration-300">
                <span className="w-9 h-9 rounded-full bg-brand-50 text-brand-700 grid place-items-center shrink-0">{x.icon}</span>
                <span><span className="block text-xs font-extrabold leading-tight">{x.t}</span><span className="block text-[11px] text-neutral-400">{x.s}</span></span>
              </div>
            ))}
          </section>
        </Reveal>

          <Link href="/sell" className="group relative block overflow-hidden rounded-3xl mt-6 shadow-card animate-rise focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/custom/02.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-35 transition-transform duration-700 group-hover:scale-105" />
            <span className="absolute inset-0 bg-gradient-to-r from-brand-950/90 via-brand-900/70 to-transparent" aria-hidden />
            <span className="relative block p-5 sm:p-7">
              <span className="text-[11px] font-extrabold tracking-[.2em] uppercase text-gold-300">Seller Programme</span>
              <span className="block text-white text-2xl sm:text-3xl font-black mt-1">Dukandaar, Godown ya Karkhana hai?</span>
              <span className="block text-brand-100 text-sm mt-1 max-w-md">Khanak par apna stock list karo — poore Bharat ke customers tak pahuncho, weekly payments ke saath.</span>
              <span className="inline-flex items-center gap-2 mt-4 px-5 py-3 rounded-xl bg-gold-400 text-brand-950 font-extrabold text-sm group-hover:brightness-105 active:scale-95 transition">Seller bano <ArrowRight size={16} /></span>
            </span>
          </Link>

        {mode === 'boutique' ? (

          <div id="boutique" className="mt-6 scroll-mt-40">
            <BoutiquePanel onCartOpen={() => setCartOpen(true)} />
            <div className="mt-8">
              <ProductGrid title="B2B-ready bestsellers" subtitle="The same sets boutiques reorder by the tray — instant stock also available." products={products.filter((p) => p.instant).slice(0, 10)} onPersonalise={setPersonalise} onClear={() => { setMode('instant'); setCategory('all'); setQuery(''); }} />
            </div>
          </div>
        ) : gridLoading && !query ? (
          <div className="mt-6" aria-busy="true">
            <div className="skeleton h-7 w-56 rounded-lg mb-1.5" />
            <div className="skeleton h-4 w-80 max-w-full rounded mb-3" />
            <SkeletonGrid />
          </div>
        ) : (
          <div className="mt-6 space-y-10" key={`${category}-${mode}-${lang}`}>
            <ProductGrid
              title={query ? `Results for “${query}”` : mode === 'custom' ? 'Lehenga-match & custom-made' : category === 'all' ? t(lang, 'bestselling') : `${category[0].toUpperCase()}${category.slice(1)} sets`}
              subtitle={mode === 'custom' ? 'Made to your outfit shade at the karkhana in 24–48 hrs, with free size exchange.' : `${t(lang, 'deliverIn')} ${location.eta} · ${location.hub}`}
              products={filtered}
              onPersonalise={setPersonalise}
              onClear={() => { setMode('instant'); setCategory('all'); setQuery(''); }}
              emptyAction={<button onClick={() => setShadeOpen(true)} className="px-4 py-2 rounded-lg bg-brand-700 text-white font-bold text-sm inline-flex items-center gap-2"><Camera size={15} /> Try shade-match</button>}
            />
            {mode === 'instant' && !query && category === 'all' && (
              <>
                <Reveal><ProductGrid title="Bridal & festive ready" subtitle="Karwa Chauth, Teej and wedding-day sets with the velvet-box option."
                  products={products.filter((p) => ['bridal', 'festive'].includes(p.category)).slice(0, 10)} onPersonalise={setPersonalise} onClear={() => { setCategory('all'); }} /></Reveal>
                <Reveal><ProductGrid title="Karkhana custom makes" subtitle="Engraved kade, polki kangan and shade-matched sets — crafted after your confirmation."
                  products={products.filter((p) => !p.instant)} onPersonalise={setPersonalise} onClear={() => { setCategory('all'); }} /></Reveal>
              </>
            )}
          </div>
        )}

        {/* Karkhana story strip */}
        <Reveal className="mt-10">
          <section className="bg-white border border-brand-100 rounded-3xl p-5 sm:p-6 grid sm:grid-cols-3 gap-4">
            {[
              { t: '1 · Pick from hub stock', s: 'Ready sets pack from your nearest hub within 24 hrs and reach you in 2-4 days — Blinkit-style ease, honest timelines.' },
              { t: '2 · Or match your lehenga', s: 'Send one photo. We pull your shade, proof the finish with you, and craft the set in Firozabad in 3-5 days.' },
              { t: '3 · Box it like a trousseau', s: 'Add the engraved velvet box with bride name & wedding date before dispatch.' },
            ].map((x, i) => (
              <div key={x.t} className="animate-rise" style={{ animationDelay: `${i * 120}ms` }}><p className="font-extrabold text-sm text-brand-800">{x.t}</p><p className="text-sm text-neutral-500 mt-1 leading-relaxed">{x.s}</p></div>
            ))}
          </section>
        </Reveal>
      </main>

      <footer className="bg-brand-950 text-brand-100">
        <div className="max-w-7xl mx-auto px-4 py-8 grid sm:grid-cols-4 gap-6 text-sm">
          <div>
            <p className="text-xl font-black text-white">khanak<span className="text-gold-400">.</span></p>
            <p className="text-xs text-brand-200 mt-1.5 leading-relaxed">Kade, kangan & bangles at quick-commerce speed — from Firozabad’s karkhanas to your wrist, and made-to-shade for your big day.</p>
          </div>
          <nav aria-label="Shop"><p className="font-extrabold text-white mb-2">Shop</p>
            <ul className="space-y-1.5 text-brand-200">
              <li><button className="hover:text-gold-300 transition-colors" onClick={() => { setMode('instant'); setCategory('bridal'); scrollGrid(); }}>Bridal sets</button></li>
              <li><button className="hover:text-gold-300 transition-colors" onClick={() => setShadeOpen(true)}>Lehenga shade-match</button></li>
              <li><button className="hover:text-gold-300 transition-colors" onClick={() => { setMode('instant'); setCategory('velvet'); scrollGrid(); }}>Velvet boxes</button></li>
              <li><button className="hover:text-gold-300 transition-colors" onClick={() => { setMode('boutique'); }}>Boutique samples (B2B)</button></li>
            </ul></nav>
          <nav aria-label="Account"><p className="font-extrabold text-white mb-2">Account</p>
            <ul className="space-y-1.5 text-brand-200">
              <li><button className="hover:text-gold-300 transition-colors" onClick={() => { setTrackOrderId(null); setAccountOpen(true); }}>Track my order</button></li>
              <li><button className="hover:text-gold-300 transition-colors" onClick={() => { setTrackOrderId(null); setAccountOpen(true); }}>Saved sizes & addresses</button></li>
              <li><button className="hover:text-gold-300 transition-colors" onClick={() => setCartOpen(true)}>My cart {totals.count ? `· ${inr(totals.total)}` : ''}</button></li>
            </ul></nav>
          <div><p className="font-extrabold text-white mb-2">Hubs & karkhana</p>
            <p className="text-xs text-brand-200 leading-relaxed">Moradabad Mini Hub · Civil Lines 244001<br />Firozabad Karkhana Hub · Suhag Nagar 283203<br />Support 9am–10pm · care@khanak.example</p></div>
        </div>
        <div className="border-t border-white/10"><p className="max-w-7xl mx-auto px-4 py-3 text-[11px] text-brand-300">© 2026 Khanak · {user ? `Signed in as ${user.email}` : 'Browsing as guest'} · Orders persist on this device & sync to Supabase when keys are set.</p></div>
      </footer>

      {/* Floating cart pill (Blinkit-style) */}
      {totals.count > 0 && !cartOpen && (
        <button onClick={() => setCartOpen(true)} aria-label={`View cart, ${totals.count} items, ${inr(totals.total)}`}
          className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-5 sm:bottom-5 z-40 bg-gradient-to-r from-brand-700 to-brand-600 hover:brightness-110 text-white rounded-2xl shadow-pop px-4 py-3.5 flex items-center gap-3 animate-rise focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 sm:min-w-[320px]">
          <span key={totals.count} className="inline-flex animate-bounceCart"><ShoppingCart size={20} className="text-gold-300 shrink-0" /></span>
          <span className="text-left leading-tight flex-1"><span className="block text-sm font-extrabold">{totals.count} {t(lang, 'items')} · {inr(totals.total)}</span><span className="block text-[11px] text-brand-200">{totals.deliveryFee === 0 ? t(lang, 'freeDelivery') + ' unlocked!' : `Add ${inr(499 - totals.subtotal)} for FREE delivery`}</span></span>
          <span className="font-extrabold text-sm flex items-center gap-1">{t(lang, 'viewCart')} <ArrowRight size={15} /></span>
        </button>
      )}

      {toast && <div role="status" className="fixed bottom-24 sm:bottom-6 left-1/2 -translate-x-1/2 z-[90] bg-brand-950 text-white text-sm font-bold px-4 py-3 rounded-2xl shadow-pop animate-rise max-w-[92vw] text-center">{toast}</div>}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onPlaced={openTracker} />
      <ShadeMatchModal open={shadeOpen} onClose={() => setShadeOpen(false)} onAdded={() => { setToast('Your shade-matched set is in the cart — bespoke making starts after checkout.'); setCartOpen(true); }} />
      <PersonalizeModal product={personalise} onClose={() => setPersonalise(null)} onAdded={() => { setToast('Personalised velvet box added to your cart.'); setCartOpen(true); }} />
      <OrderModal open={accountOpen} onClose={() => setAccountOpen(false)} initialOrderId={trackOrderId} onCartOpen={() => setCartOpen(true)} onLogout={() => { setBoot('auth'); }} />
      <WhatsAppFloat />
      <MobileTabBar onAccount={() => setAccountOpen(true)} />
      <ToastViewport />
    </div>
  );
}
