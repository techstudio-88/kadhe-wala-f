'use client';
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Mic, Search, X } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import ProductGrid from '@/components/ProductGrid';
import PersonalizeModal from '@/components/PersonalizeModal';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import Footer from '@/components/Footer';
import ToastViewport from '@/components/ToastViewport';
import { CATEGORIES, PRODUCTS, type Product } from '@/data/catalog';
import { applyProductFlags, useStore } from '@/store/cartStore';
import { themeCssVars } from '@/lib/themes';
import { t, type Key } from '@/lib/i18n';

export default function ShopPage() {
  const storeCategory = useStore((s) => s.category);
  const lang = useStore((s) => s.lang);
  const pushToast = useStore((s) => s.pushToast);
  const productFlags = useStore((s) => s.productFlags); const hydrateProductFlags = useStore((s) => s.hydrateProductFlags);
  const customProducts = useStore((s) => s.customProducts);
  const [category, setCategory] = useState(storeCategory);
  const [q, setQ] = useState('');
  const [personalise, setPersonalise] = useState<Product | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const term = params.get('q');
    if (term) setQ(term);
    const cat = params.get('cat');
    if (cat && CATEGORIES.some((c) => c.id === cat)) setCategory(cat);
  }, []);

  useEffect(() => { fetch('/api/product-flags').then((r) => r.json()).then((d) => { if (d.flags) hydrateProductFlags(d.flags); }).catch(() => {}); }, []); // eslint-disable-line

  const filtered = useMemo(() => {
    let list = applyProductFlags([...PRODUCTS, ...customProducts], productFlags);
    if (category !== 'all') list = list.filter((p) => p.category === category);
    const needle = q.trim().toLowerCase();
    if (needle) list = list.filter((p) => `${p.name} ${p.pack} ${p.category} ${p.desc}`.toLowerCase().includes(needle));
    return list;
  }, [category, q, productFlags, customProducts]);

  return (
    <div style={themeCssVars(category) as CSSProperties} className="min-h-screen bg-cream">
      <SiteHeader />
      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-5 pb-24 lg:pb-10">
        <h1 className="text-2xl sm:text-3xl font-black animate-rise">{t(lang, 'cat_all')} — Shop all bangles</h1>
        <p className="text-sm text-neutral-500 mt-1 animate-rise" style={{ animationDelay: '80ms' }}>Kade, kangan, glass chudi, bridal sets and velvet boxes — delivery in 2–4 days, across India.</p>

        <div className="flex flex-col sm:flex-row gap-2 mt-4">
          <label className="flex items-center gap-2 bg-white border border-brand-100 rounded-xl px-3 flex-1 shadow-sm focus-within:ring-2 focus-within:ring-brand-600">
            <Search size={17} className="text-neutral-400 shrink-0" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(lang, 'searchPh')} aria-label="Search products" className="flex-1 min-w-0 py-2.5 text-base sm:text-sm outline-none placeholder:text-neutral-400" />
            {q && <button onClick={() => setQ('')} aria-label="Clear search" className="p-1.5 rounded-full hover:bg-brand-50 text-neutral-400 shrink-0"><X size={16} /></button>}
            <button onClick={() => {
              const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
              if (!SR) return;
              const rec = new SR(); rec.lang = 'en-IN'; rec.interimResults = false;
              rec.onresult = (e: any) => setQ(e.results[0][0].transcript);
              rec.onerror = () => {};
              try { rec.start(); } catch { /* ignored */ }
            }} aria-label="Search by voice" className="p-1.5 rounded-full hover:bg-brand-50 text-brand-600 shrink-0"><Mic size={16} /></button>
          </label>
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar mt-3 pb-1" role="tablist" aria-label="Categories">
          {CATEGORIES.map((c) => (
            <button key={c.id} role="tab" aria-selected={category === c.id} onClick={() => setCategory(c.id)}
              className={`shrink-0 px-3.5 py-2 rounded-full border-2 text-sm font-extrabold transition-all active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${category === c.id ? 'bg-brand-700 text-white border-brand-700 shadow-card scale-[1.03]' : 'bg-white border-brand-100 text-neutral-700 hover:border-brand-300'}`}>
              {t(lang, `cat_${c.id}` as Key)}
            </button>
          ))}
        </div>

        <div className="mt-5" key={`${category}-${q}`}>
          <ProductGrid
            title={q ? `Results for “${q}”` : `${t(lang, `cat_${category}` as Key)}`}
            subtitle={`${filtered.length} products · delivery 2-4 days · free size exchange`}
            products={filtered}
            onPersonalise={setPersonalise}
            onClear={() => { setCategory('all'); setQ(''); }}
          />
        </div>
      </main>
      <Footer />
      <PersonalizeModal product={personalise} onClose={() => setPersonalise(null)} onAdded={() => pushToast('Personalised velvet box added to cart')} />
      <WhatsAppFloat />
      <ToastViewport />
    </div>
  );
}
