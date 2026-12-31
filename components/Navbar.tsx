'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { BellRing, Camera, ChevronDown, Globe, Loader2, LocateFixed, MapPin, Mic, Search, ShoppingCart, Store, User, X, Check, Bike } from 'lucide-react';
import { primeMedia } from '@/lib/geo';
import { LANGS, langLabel, t } from '@/lib/i18n';
import { CITIES, PRODUCTS, TRENDING_SEARCHES } from '@/data/catalog';
import { useStore, cartTotals } from '@/store/cartStore';
import { inr } from '@/lib/format';
import BangleArt from './BangleArt';

function Logo() {
  return (
    <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="flex items-center gap-2 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 rounded-lg" aria-label="Khanak home">
      <span className="relative w-9 h-9">
        <span className="absolute inset-0 rounded-full border-[5px] border-gold-400" />
        <span className="absolute inset-[7px] rounded-full border-[3px] border-brand-200" />
      </span>
      <span className="leading-none text-left">
        <span className="block text-[22px] font-black tracking-tight text-white">khanak<span className="text-gold-400">.</span></span>
        <span className="hidden sm:block text-[9px] font-bold tracking-[.18em] text-brand-200 uppercase">kade · kangan · chudi</span>
      </span>
    </button>
  );
}

export default function Navbar({ onOpenCart, onOpenAccount, onOpenShade }: { onOpenCart: () => void; onOpenAccount: () => void; onOpenShade: () => void }) {
  const location = useStore((s) => s.location); const setLocation = useStore((s) => s.setLocation);
  const announcement = useStore((s) => s.announcement);
  const router = useRouter();
  const items = useStore((s) => s.items); const promoCode = useStore((s) => s.promoCode); const clientPromos = useStore((s) => s.clientPromos);
  const query = useStore((s) => s.query); const setQuery = useStore((s) => s.setQuery);
  const setCategory = useStore((s) => s.setCategory); const mode = useStore((s) => s.mode); const setMode = useStore((s) => s.setMode);
  const lang = useStore((s) => s.lang); const setLang = useStore((s) => s.setLang);
  const [langOpen, setLangOpen] = useState(false);
  const [locBusy, setLocBusy] = useState(false); const [locMsg, setLocMsg] = useState('');
  const [locOpen, setLocOpen] = useState(false);
  const [pin, setPin] = useState(location.pincode); const [pinErr, setPinErr] = useState('');
  const [searchFocus, setSearchFocus] = useState(false);
  const [listening, setListening] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const cartBump = useStore((s) => s.cartBump);
  const totals = cartTotals(items, promoCode, clientPromos);

  useEffect(() => { setPin(location.pincode); }, [location.pincode, locOpen]);

  const suggestions = query.trim()
    ? PRODUCTS.filter((p) => (p.name + ' ' + p.pack + ' ' + p.category).toLowerCase().includes(query.toLowerCase())).slice(0, 6)
    : [];

  const goSearch = (q: string) => {
    const term = q.trim();
    setSearchFocus(false); setMode('instant'); setQuery('');
    (document.activeElement as HTMLElement | null)?.blur?.();
    router.push(term ? `/shop?q=${encodeURIComponent(term)}` : '/shop');
  };

  useEffect(() => { useStore.getState().hydratePromos(); useStore.getState().hydrateListings(); fetch('/api/announcement').then((r) => r.json()).then((d) => { if (typeof d.text === 'string') useStore.getState().setAnnouncement(d.text); }).catch(() => {}); }, []);

  const voice = () => {
    // Mic permission is asked contextually — right now, at tap time.
    void primeMedia('audio').catch(() => {});
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { goSearch('bridal'); return; }
    try {
      const rec = new SR(); rec.lang = 'en-IN'; rec.interimResults = false;
      setListening(true);
      rec.onresult = (e: any) => { const t = e.results[0][0].transcript; goSearch(t); setListening(false); };
      rec.onend = () => setListening(false); rec.onerror = () => setListening(false);
      rec.start();
    } catch { setListening(false); }
  };

  const savePin = () => {
    if (!/^\d{6}$/.test(pin)) { setPinErr('Enter a valid 6-digit Indian pincode'); return; }
    const known = CITIES.find((c) => c.pincode === pin);
    setLocation({ pincode: pin, area: known?.area || location.area, city: known?.city || location.city, eta: known?.eta || '2-4 days', hub: known?.hub || 'Partner Hub' });
    setPinErr(''); setLocOpen(false);
  };

  const HUB_COORDS: Record<string, [number, number]> = {
    Moradabad: [28.9845, 78.7749], Firozabad: [27.1583, 78.3961], Delhi: [28.6519, 77.1907],
    Agra: [27.1767, 78.0081], Jaipur: [26.9124, 75.7873], Lucknow: [26.8467, 80.9462],
    Bareilly: [28.364, 79.4132], Meerut: [28.9845, 77.7061],
  };
  const haversineKm = (a: number[], b: number[]) => {
    const R = 6371, dLat = (b[0] - a[0]) * Math.PI / 180, dLon = (b[1] - a[1]) * Math.PI / 180;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * Math.PI / 180) * Math.cos(b[0] * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  };
  const useMyLocation = () => {
    setLocMsg('');
    if (!('geolocation' in navigator)) { setLocErr('Location is not supported on this device — please enter your pincode.'); return; }
    setLocBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocBusy(false);
        const here: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        let best = CITIES[0]; let bestKm = Infinity;
        CITIES.forEach((c) => { const km = haversineKm(here, HUB_COORDS[c.city]); if (km < bestKm) { bestKm = km; best = c; } });
        const eta = bestKm < 15 ? '1-2 days' : bestKm < 40 ? '2-3 days' : bestKm < 90 ? '3-4 days' : '4-6 days';
        setLocation({ pincode: best.pincode, area: best.area, city: best.city, eta, hub: best.hub });
        setLocMsg(`${t(lang, 'locationFound')} — nearest hub ${best.city} (~${Math.round(bestKm)} km away)`);
        setTimeout(() => setLocOpen(false), 1100);
      },
      (e) => {
        setLocBusy(false);
        setLocErr(e.code === e.PERMISSION_DENIED
          ? 'Location permission denied. Allow location in your browser, or just enter your pincode below.'
          : 'Could not detect your location. Please enter your pincode instead.');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 120000 },
    );
  };
  const [locErr, setLocErr] = useState('');

  const searchBox = (id: string) => (
    <div className="relative w-full">
      <div className="flex items-center bg-white rounded-xl overflow-hidden ring-1 ring-black/5 focus-within:ring-2 focus-within:ring-gold-400">
        <Search size={18} className="ml-3 text-neutral-400 shrink-0" />
        <input id={id} ref={id === 'search-desktop' ? searchRef : undefined} value={query} aria-label="Search bangles, kade, kangan and velvet boxes"
          onChange={(e) => setQuery(e.target.value)} onFocus={() => setSearchFocus(true)} onBlur={() => setTimeout(() => setSearchFocus(false), 180)}
          onKeyDown={(e) => { if (e.key === 'Enter') goSearch(query); }}
          placeholder='Search "red chudi", "bridal kada", "velvet box"…'
          className="flex-1 min-w-0 px-2 py-2.5 text-base sm:text-sm text-neutral-900 placeholder:text-neutral-400 outline-none" />
        {query && <button onMouseDown={() => setQuery('')} aria-label="Clear search" className="p-1.5 text-neutral-400 hover:text-neutral-700"><X size={16} /></button>}
        <button onClick={voice} aria-label="Voice search" className={`p-2 ${listening ? 'text-brand-600 animate-pulse' : 'text-neutral-500 hover:text-brand-700'}`}><Mic size={18} /></button>
        <button onClick={() => { void primeMedia('video').catch(() => {}); onOpenShade(); }} aria-label="Photo shade match" title="Match from lehenga photo" className="p-2 mr-1 text-neutral-500 hover:text-brand-700"><Camera size={18} /></button>
      </div>
      {searchFocus && (
        <div className="absolute z-50 top-[calc(100%+8px)] left-0 right-0 bg-white rounded-2xl shadow-pop border border-brand-100 overflow-hidden text-neutral-800 animate-fadein max-h-[70vh] overflow-y-auto">
          {query.trim() ? (
            suggestions.length ? suggestions.map((p) => (
              <button key={p.id} onMouseDown={() => goSearch(p.name)} className="w-full flex items-center gap-3 px-3 py-2 hover:bg-brand-50 text-left">
                <span className="w-10 h-10 rounded-lg bg-cream shrink-0 overflow-hidden"><BangleArt colors={p.colors} art={p.art} className="w-full h-full" /></span>
                <span className="flex-1 min-w-0"><span className="block text-sm font-semibold truncate">{p.name}</span><span className="block text-xs text-neutral-500">{p.pack} · {p.etaLabel}</span></span>
                <span className="text-sm font-bold">{inr(p.price)}</span>
              </button>
            )) : <p className="px-4 py-3 text-sm text-neutral-500">No matches for “{query}” — press Enter to see related results, or try photo-match.</p>
          ) : (
            <div className="p-3">
              <p className="text-[11px] font-extrabold tracking-wider text-neutral-400 uppercase mb-2">Trending in your city</p>
              <div className="flex flex-wrap gap-1.5">
                {TRENDING_SEARCHES.map((t) => <button key={t} onMouseDown={() => goSearch(t)} className="px-3 py-1.5 rounded-full bg-brand-50 hover:bg-brand-100 text-xs font-semibold text-brand-800">{t}</button>)}
              </div>
              <button onMouseDown={(e) => { e.preventDefault(); onOpenShade(); }} className="mt-3 w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-bold hover:bg-brand-800">
                <Camera size={16} className="text-gold-300" /> Match bangles to my lehenga photo
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <>
      <header className="sticky top-0 z-40 bg-gradient-to-r from-brand-950 via-brand-900 to-brand-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-3 sm:px-4">
          <div className="flex items-center gap-2 sm:gap-4 h-16">
            <Logo />
            <button onClick={() => setLocOpen(true)} aria-label="Change delivery location" className="hidden md:flex items-center gap-2 text-left rounded-lg px-2 py-1 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 shrink-0">
              <MapPin size={20} className="text-gold-300 shrink-0" />
              <span className="leading-tight">
                <span className="flex items-center gap-1 text-[13px] font-extrabold text-white">Deliver in {location.eta} <ChevronDown size={13} /></span>
                <span className="block text-[11px] text-brand-200 max-w-[180px] truncate">{location.area}, {location.city} {location.pincode}</span>
              </span>
            </button>
            <div className="hidden lg:block flex-1 max-w-xl mx-auto">{searchBox('search-desktop')}</div>
            <div className="flex-1 lg:hidden" />
            <button onClick={() => setMode(mode === 'boutique' ? 'instant' : 'boutique')} aria-pressed={mode === 'boutique'}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-extrabold shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 ${mode === 'boutique' ? 'bg-gold-400 text-brand-950' : 'bg-white/10 text-white hover:bg-white/20'}`}>
              <Store size={15} /> Boutique B2B
            </button>
            <button onClick={onOpenAccount} aria-label="Account, orders and sizes" className="flex flex-col items-center text-white px-2 py-1 rounded-lg hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 shrink-0">
              <User size={20} /><span className="text-[10px] font-bold hidden sm:block">Account</span>
            </button>
            <button key={cartBump} onClick={onOpenCart} aria-label={`Open cart, ${totals.count} items, ${inr(totals.total)}`}
              className="relative flex items-center gap-2 bg-gold-400 hover:bg-gold-300 text-brand-950 font-extrabold rounded-xl px-3 sm:px-4 py-2.5 shadow focus:outline-none focus-visible:ring-2 focus-visible:ring-white shrink-0 active:scale-95 transition animate-cartpop">
              <ShoppingCart size={19} />
              <span className="hidden sm:block text-sm leading-none text-left">
                {totals.count > 0 ? <>{totals.count} item{totals.count > 1 ? 's' : ''}<span className="block text-[11px] font-bold">{inr(totals.total)}</span></> : 'Cart'}
              </span>
              {totals.count > 0 && <span className="sm:hidden text-sm">{totals.count} · {inr(totals.total)}</span>}
            </button>
          </div>
          <div className="flex md:hidden items-center gap-2 pb-2">
            <button onClick={() => setLocOpen(true)} className="flex items-center gap-1 text-white text-xs font-bold shrink-0" aria-label="Change delivery location">
              <MapPin size={15} className="text-gold-300" /> {location.city} {location.pincode} · {location.eta} <ChevronDown size={12} />
            </button>
            <span className="flex-1" />
            <button onClick={() => setMode(mode === 'boutique' ? 'instant' : 'boutique')} className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-extrabold ${mode === 'boutique' ? 'bg-gold-400 text-brand-950' : 'bg-white/10 text-white'}`}><Store size={13} /> Boutique</button>
          </div>
          <div className="lg:hidden pb-2.5">{searchBox('search-mobile')}</div>
        </div>
        <div className="bg-brand-950/60 text-brand-100 text-[11px]">
          <div className="max-w-7xl mx-auto px-3 sm:px-4 py-1.5 flex items-center gap-2 overflow-x-auto no-scrollbar whitespace-nowrap">
            <span className="flex items-center gap-1.5 font-semibold"><Bike size={13} className="text-gold-300" /> {announcement ? announcement : `${location.hub} is packing now`}</span>
            <span className="text-brand-300">•</span><span>Live from Firozabad karkhana batches</span>
            <span className="text-brand-300">•</span><span>Free delivery over ₹499</span>
            <span className="text-brand-300">•</span><span className="flex items-center gap-1"><BellRing size={12} className="text-gold-300" /> Lehenga-match made in 3-5 days</span>
          </div>
        </div>
      </header>

      {locOpen && (
        <div className="fixed inset-0 z-[70] bg-black/50 grid place-items-end sm:place-items-center p-0 sm:p-4 animate-fadein" role="dialog" aria-modal="true" aria-label="Choose delivery location" onClick={() => setLocOpen(false)}>
          <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 animate-rise max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <div><h2 className="text-lg font-extrabold">Choose your location</h2><p className="text-sm text-neutral-500">We deliver from the nearest hub to you.</p></div>
              <button onClick={() => setLocOpen(false)} aria-label="Close location picker" className="p-2 rounded-full hover:bg-neutral-100"><X size={19} /></button>
            </div>
            <button onClick={useMyLocation} disabled={locBusy} className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-brand-700 text-white text-sm font-extrabold hover:bg-brand-800 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
              {locBusy ? <Loader2 size={17} className="animate-spin" /> : <LocateFixed size={17} className="text-gold-300" />}
              {locBusy ? t(lang, 'locating') : t(lang, 'useMyLocation')}
            </button>
            {locMsg && <p className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2 mt-2 animate-rise" role="status">{locMsg}</p>}
            {locErr && <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2 mt-2 animate-rise" role="alert">{locErr}</p>}
            <div className="flex items-center gap-3 my-3" aria-hidden><span className="flex-1 h-px bg-neutral-200" /><span className="text-[11px] font-bold text-neutral-400">OR ENTER PINCODE</span><span className="flex-1 h-px bg-neutral-200" /></div>
            <label className="block text-xs font-bold text-neutral-600" htmlFor="pincode">PINCODE</label>
            <div className="flex gap-2 mt-1">
              <input id="pincode" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="e.g. 244001"
                className="flex-1 border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
              <button onClick={savePin} className="px-4 py-2.5 rounded-xl bg-brand-700 text-white font-bold text-sm hover:bg-brand-800">Use pincode</button>
            </div>
            {pinErr && <p className="text-xs text-red-600 mt-1.5 font-semibold" role="alert">{pinErr}</p>}
            <div className="mt-4 space-y-1.5">
              <p className="text-xs font-bold text-neutral-500 uppercase tracking-wide">Cities we serve from</p>
              {CITIES.map((c) => {
                const active = location.pincode === c.pincode;
                return (
                  <button key={c.pincode} onClick={() => { setLocation({ pincode: c.pincode, area: c.area, city: c.city, eta: c.eta, hub: c.hub }); setLocOpen(false); }}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left ${active ? 'border-brand-600 bg-brand-50' : 'border-neutral-200 hover:border-brand-300'}`}>
                    <MapPin size={17} className="text-brand-600 shrink-0" />
                    <span className="flex-1"><span className="block text-sm font-bold">{c.area}, {c.city} <span className="text-neutral-400 font-semibold">{c.pincode}</span></span>
                      <span className="block text-xs text-neutral-500">{c.hub} · Deliver in {c.eta}</span></span>
                    {active && <Check size={17} className="text-brand-700" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
