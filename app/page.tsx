'use client';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useState, type CSSProperties } from 'react';

const useIsomorphicLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;
import { ArrowRight, BadgeCheck, Camera, Eye, Factory, Gift, Mail, MessageCircle, ShieldCheck, ShoppingCart, Sparkles, Timer, Truck, X } from 'lucide-react';
import Navbar from '@/components/Navbar';
import CategoryRail from '@/components/CategoryRail';
import ProductGrid from '@/components/ProductGrid';
import CartDrawer from '@/components/CartDrawer';
import ShadeMatchModal from '@/components/ShadeMatchModal';
import PersonalizeModal from '@/components/PersonalizeModal';
import OrderModal from '@/components/OrderModal';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import MobileTabBar from '@/components/MobileTabBar';
import Footer from '@/components/Footer';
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
  const setAnnouncement = useStore((s) => s.setAnnouncement);
  const splashSeen = useStore((s) => s.splashSeen); const setSplashSeen = useStore((s) => s.setSplashSeen);
  const welcomeSeen = useStore((s) => s.welcomeSeen); const setWelcomeSeen = useStore((s) => s.setWelcomeSeen);
  const guestMode = useStore((s) => s.guestMode); const setGuestMode = useStore((s) => s.setGuestMode);

  const [boot, setBoot] = useState<'splash' | 'landing' | 'auth' | 'app'>('splash');
  // Opening flow: splash → landing (welcome) → login → app. The landing
  // page shows once (welcomeSeen persisted); after Start, returning
  // visitors go straight to the app (or login if signed out).
  const nextBoot = (): 'landing' | 'auth' | 'app' => !welcomeSeen ? 'landing' : (user || guestMode) ? 'app' : 'auth';
  useIsomorphicLayoutEffect(() => { if (splashSeen) setBoot(nextBoot()); }, []); // eslint-disable-line
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [cartOpen, setCartOpen] = useState(false);
  const [shadeOpen, setShadeOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [trackOrderId, setTrackOrderId] = useState<string | null>(null);
  const [personalise, setPersonalise] = useState<Product | null>(null);
  const [toast, setToast] = useState('');
  const [gridLoading, setGridLoading] = useState(false);

  // Admin announcement bar — sync on boot (Navbar marquee reads it).
  useEffect(() => { fetch('/api/announcement').then((r) => r.json()).then((d) => { if (typeof d.text === 'string') setAnnouncement(d.text); }).catch(() => {}); }, []); // eslint-disable-line react-hooks/exhaustive-deps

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
          pushToast('This account is blocked — login is not possible. Please appeal on WhatsApp to support.', 'err');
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
      pushToast(`Welcome, ${name.split(' ')[0]}! Logged in with Google.`);
    } else if (g === 'not-configured') {
      pushToast('Google login is not configured yet — please log in with email.', 'err');
    } else {
      pushToast('Google login could not be completed — please try again or use email.', 'err');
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

  const offerSlides: OfferSlide[] = [
    { id: 'promo-bride', eyebrow: 'Promo · Tap to apply', title: 'BRIDE10 — 10% OFF', sub: 'Flat 10% off on bridal orders over ₹999 (max ₹250). Auto-applies in your cart.', cta: 'Apply BRIDE10', cls: 'from-brand-900 via-brand-700 to-brand-500', icon: 'percent', onClick: () => setToast(applyPromo('BRIDE10')) },
    { id: 'promo-first', eyebrow: 'New here?', title: 'FIRST50 — ₹50 OFF', sub: 'Flat ₹50 off on your first order above ₹499. Start with a kada pair.', cta: 'Apply FIRST50', cls: 'from-emerald-950 via-emerald-800 to-emerald-600', icon: 'percent', onClick: () => setToast(applyPromo('FIRST50')) },
    { id: 'shade', eyebrow: 'Custom · 24–48H', title: t(lang, 'hero1t'), sub: t(lang, 'hero1s'), cta: t(lang, 'hero1c'), cls: 'from-brand-950 via-brand-800 to-brand-600', icon: 'camera', image: '/images/custom/03.jpg', onClick: () => setShadeOpen(true) },
    { id: 'boutique', eyebrow: 'Boutique B2B', title: 'Karkhana Sample Packs', sub: 'Sample packs from ₹999 — test 12 styles, then order bulk lots. GST invoice included.', cta: 'Open boutique mode', cls: 'from-gold-700 via-gold-600 to-gold-400', icon: 'factory', image: '/images/bridal/06.jpg', onClick: () => { setMode('boutique'); document.getElementById('boutique')?.scrollIntoView({ behavior: 'smooth' }); } },
    { id: 'karkhana', eyebrow: 'Firozabad Karkhana Direct', title: 'Glass chudi — factory rate par', sub: 'No dealers in between. Glass bangle dozens from ₹299 straight from the karkhana, delivered in 2–4 days.', cta: 'View glass bangles', cls: 'from-emerald-950 via-emerald-800 to-emerald-600', icon: 'factory', image: '/images/glass/06.jpg', onClick: () => { setCategory('glass'); scrollGrid(); } },
    { id: 'velvet', eyebrow: 'Bridal Keepsake', title: 'Velvet box par naam engraving', sub: 'The bride’s name + wedding date in gold foil — spelling proof first, then packing. The perfect wedding gift.', cta: 'View velvet boxes', cls: 'from-gold-700 via-gold-600 to-gold-400', icon: 'gift', image: '/images/velvet/02.jpg', onClick: () => { setCategory('velvet'); scrollGrid(); } },
  ];

  const [recentPop, setRecentPop] = useState<Product | null>(null);
  useEffect(() => {
    if (boot === 'splash') return;
    try {
      if (sessionStorage.getItem('khanak-recent-pop-dismissed')) return;
      const raw: unknown = JSON.parse(sessionStorage.getItem('khanak-recent') || '[]');
      const ids: string[] = (Array.isArray(raw) ? raw : []).filter((x: any) => typeof x === 'string');
      const first = ids.map((id) => PRODUCTS.find((pp) => pp.id === id)).find(Boolean) as Product | undefined;
      if (!first) return;
      const t = setTimeout(() => setRecentPop(first), 1600);
      return () => clearTimeout(t);
    } catch { /* private mode */ }
  }, [boot]);
  const dismissRecentPop = () => {
    setRecentPop(null);
    try { sessionStorage.setItem('khanak-recent-pop-dismissed', '1'); } catch { /* private mode */ }
  };
  const addRecentPop = () => {
    if (!recentPop) return;
    useStore.getState().addItem({ productId: recentPop.id, name: recentPop.name, pack: recentPop.pack, price: recentPop.price, mrp: recentPop.mrp, size: '2-4', etaLabel: recentPop.etaLabel, instant: recentPop.instant, art: recentPop.art, colors: recentPop.colors }, 1);
    dismissRecentPop();
    setCartOpen(true);
  };

  if (boot === 'splash') return <Splash onDone={() => { setSplashSeen(true); setBoot(nextBoot()); }} />;

  if (boot === 'landing') {
    return (
      <Landing
        onStart={() => { setLandingSeen(true); setLangChosen(true); setWelcomeSeen(true); setBoot(user ? 'app' : 'auth'); }}
        onMatch={() => { setLandingSeen(true); setLangChosen(true); setWelcomeSeen(true); setGuestMode(true); setBoot('app'); setTimeout(() => setShadeOpen(true), 350); }}
      />
    );
  }

  if (boot === 'auth') {
    return (
      <>
        <AuthScreen lang={lang} setLang={setLang}
          onAuthed={(u) => { setUser(u); setBoot('app'); setToast(`Welcome, ${u.name.split(' ')[0]}! 🎉`); }}
          onGuest={() => { setGuestMode(true); setBoot('app'); }}
          onOpenShade={() => { setGuestMode(true); setBoot('app'); setTimeout(() => setShadeOpen(true), 350); }} />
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

      <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-4 pb-36 lg:pb-10">
        {/* Blinkit/Flipkart-Mint style: auto-sliding offers right under search */}
        <div className="mt-3 animate-rise" key={lang}>
          <OfferCarousel slides={offerSlides} lang={lang} />
        </div>

        {/* Trust strip */}
        <Reveal delay={80}>
          <section className="grid grid-cols-4 lg:grid-cols-4 gap-2 sm:gap-2.5 mt-3" aria-label="Store promises">
            {[
              { icon: <Truck size={17} />, t: t(lang, 'modeInstant'), s: `In ${location.city} & nearby` },
              { icon: <Sparkles size={17} />, t: 'Photo shade-match', s: '24–48H karkhana made' },
              { icon: <BadgeCheck size={17} />, t: 'Free size exchange', s: '2-2 to 2-10, no questions' },
              { icon: <ShieldCheck size={17} />, t: 'UPI · Card · COD', s: 'GST invoice on request' },
            ].map((x, xi) => (
              <div key={x.t} className={`bg-gradient-to-br from-white ${['to-emerald-50', 'to-gold-50', 'to-brand-50', 'to-sky-50'][xi]} border border-brand-100 rounded-2xl px-2 sm:px-3 py-2.5 sm:py-3 flex items-center justify-center sm:justify-start gap-2.5 hover:shadow-card hover:-translate-y-0.5 transition-all duration-300`}>
                <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-br from-brand-600 to-brand-900 text-gold-300 grid place-items-center shrink-0 shadow-card">{x.icon}</span>
                <span className="hidden sm:block min-w-0"><span className="block text-xs font-extrabold leading-tight truncate">{x.t}</span><span className="block text-[11px] text-neutral-500 truncate">{x.s}</span></span>
              </div>
            ))}
          </section>
        </Reveal>

          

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
        <section className="mt-8 bg-white border border-brand-100 rounded-3xl p-5 shadow-card" aria-label="Contact Khanak">
          <div className="flex flex-wrap items-center gap-3">
            <span className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 grid place-items-center shrink-0"><MessageCircle size={20} /></span>
            <div className="flex-1 min-w-[200px]">
              <h2 className="font-extrabold">Have a question? We are right here.</h2>
              <p className="text-xs text-neutral-500 mt-0.5">Order, size, breakage ya bulk — subah 9 se raat 9, WhatsApp par turant jawab milta hai.</p>
            </div>
            <span className="flex flex-wrap gap-2">
              <a href="https://wa.me/918859985492?text=Hello%20Khanak!%20I%20have%20a%20question%20about%20bangles." target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#128C4B] text-white text-sm font-extrabold hover:bg-[#0e7a3f] active:scale-95 transition"><MessageCircle size={15} /> WhatsApp · 88599 85492</a>
              <a href="mailto:techstudio7808@gmail.com" className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-brand-200 text-brand-700 text-sm font-extrabold hover:bg-brand-50 active:scale-95 transition"><Mail size={15} /> techstudio7808@gmail.com</a>
            </span>
          </div>
        </section>
      </main>
      <Link href="/sell" className="group relative block overflow-hidden rounded-full mt-6 shadow-card animate-rise focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/custom/02.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-60 transition-transform duration-700 group-hover:scale-105 [mask-image:linear-gradient(to_right,black_52%,transparent_97%)]" />
            <span className="absolute inset-0 bg-gradient-to-r from-brand-950/90 via-brand-900/70 to-transparent" aria-hidden />
            <span className="relative block p-5 sm:p-7">
              <span className="text-[11px] font-extrabold tracking-[.2em] uppercase text-gold-300">Seller Programme</span>
              <span className="block text-white text-2xl sm:text-3xl font-black mt-1">Run a shop, godown or karkhana?</span>
              <span className="block text-brand-100 text-xs mt-1 max-w-md">List your stock on Khanak — reach customers across India, with weekly payments.</span>
              <span className="inline-flex items-center gap-2 mt-4 px-4 py-2 rounded-xl bg-gold-400 text-brand-950 font-extrabold text-xs group-hover:brightness-105 active:scale-95 transition">Become a seller <ArrowRight size={16} /></span>
            </span>
          </Link>
          {recentPop && (
          <div className="fixed inset-x-3 bottom-[calc(9.6rem+env(safe-area-inset-bottom))] lg:bottom-24 lg:inset-x-auto lg:right-6 lg:w-[380px] z-[55] bg-white border border-brand-100 shadow-pop rounded-3xl p-3.5 flex gap-3 items-start animate-rise" role="dialog" aria-label="Your last viewed product">
            {recentPop.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={recentPop.image} alt="" className="w-14 h-14 rounded-2xl object-cover shrink-0" />
            ) : (
              <span className="w-14 h-14 rounded-2xl bg-brand-50 grid place-items-center shrink-0"><Eye size={20} className="text-brand-600" /></span>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-extrabold tracking-[.18em] text-brand-600 uppercase">Your cart is waiting</p>
              <p className="text-sm font-extrabold truncate mt-0.5">{recentPop.name}</p>
              <p className="text-xs text-neutral-500">{inr(recentPop.price)} <s>{inr(recentPop.mrp)}</s> · you viewed this recently</p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                <button onClick={addRecentPop} className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-brand-700 text-white text-xs font-extrabold hover:bg-brand-800 active:scale-95 transition"><ShoppingCart size={13} /> Add to cart</button>
                <a href={`https://wa.me/918859985492?text=${encodeURIComponent(`Hello Khanak! I was looking at "${recentPop.name}" — my cart is waiting. Please help me finish my order.`)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-[#128C4B] text-white text-xs font-extrabold hover:bg-[#0e7a3f] active:scale-95 transition"><MessageCircle size={13} /> WhatsApp reminder</a>
              </div>
            </div>
            <button onClick={dismissRecentPop} aria-label="Dismiss" className="p-1.5 rounded-full hover:bg-neutral-100 text-neutral-400 shrink-0"><X size={16} /></button>
          </div>
        )}
          <Footer />

      <footer className="bg-brand-950 text-brand-100">
        <div className="max-w-7xl mx-auto px-4 py-8 grid sm:grid-cols-4 gap-6 text-sm">
          <div>
            <p className="text-xl font-black text-white">khanak</p>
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
          className="fixed bottom-[calc(5.2rem+env(safe-area-inset-bottom))] lg:bottom-5 inset-x-4 sm:inset-x-auto sm:right-5 z-40 bg-gradient-to-r from-brand-700 to-brand-600 hover:brightness-110 text-white rounded-2xl shadow-pop px-4 py-3.5 flex items-center gap-3 animate-rise focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 sm:min-w-[320px]">
          <span key={totals.count} className="inline-flex animate-bounceCart"><ShoppingCart size={20} className="text-gold-300 shrink-0" /></span>
          <span className="text-left leading-tight flex-1"><span className="block text-sm font-extrabold">{totals.count} {t(lang, 'items')} · {inr(totals.total)}</span><span className="block text-[11px] text-brand-200">{totals.deliveryFee === 0 ? t(lang, 'freeDelivery') + ' unlocked!' : `Add ${inr(499 - totals.subtotal)} for FREE delivery`}</span></span>
          <span className="font-extrabold text-sm flex items-center gap-1">{t(lang, 'viewCart')} <ArrowRight size={15} /></span>
        </button>
      )}

      {toast && <div role="status" className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] lg:bottom-6 left-1/2 -translate-x-1/2 z-[90] bg-brand-950 text-white text-sm font-bold px-4 py-3 rounded-2xl shadow-pop animate-rise max-w-[92vw] text-center">{toast}</div>}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} onPlaced={openTracker} />
      <ShadeMatchModal open={shadeOpen} onClose={() => setShadeOpen(false)} onAdded={() => { setToast('Your shade-matched set is in the cart — bespoke making starts after checkout.'); setCartOpen(true); }} />
      <PersonalizeModal product={personalise} onClose={() => setPersonalise(null)} onAdded={() => { setToast('Personalised velvet box added to your cart.'); setCartOpen(true); }} />
      <OrderModal open={accountOpen} onClose={() => setAccountOpen(false)} initialOrderId={trackOrderId} onCartOpen={() => setCartOpen(true)} onLogout={() => { setGuestMode(false); setBoot('auth'); setToast('Logged out. See you again soon!'); }} onLogin={() => { setBoot('auth'); }} />
      <WhatsAppFloat />
      <MobileTabBar onAccount={() => setAccountOpen(true)} />
      <ToastViewport />
    </div>
  );
}
