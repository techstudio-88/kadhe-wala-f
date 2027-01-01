'use client';
import Link from 'next/link';
import { use, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { ArrowLeft, BadgeCheck, Camera, Check, ChevronDown, ChevronLeft, ChevronRight, MessageCircle, Minus, PenLine, Plus, RotateCcw, ShieldCheck, ShoppingCart, Star, Truck } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import ProductCard from '@/components/ProductCard';
import PersonalizeModal from '@/components/PersonalizeModal';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import ToastViewport from '@/components/ToastViewport';
import BangleArt from '@/components/BangleArt';
import { PRODUCTS, SIZES, poolFor, type BangleSize, type Product } from '@/data/catalog';
import { applyProductFlags, useStore } from '@/store/cartStore';
import { themeCssVars } from '@/lib/themes';
import { discountPct, inr } from '@/lib/format';
import { estimateDelivery } from '@/lib/eta';

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const customProducts = useStore((s) => s.customProducts);
  const setCustomProducts = useStore((s) => s.setCustomProducts);
  const [fetchedProduct, setFetchedProduct] = useState<Product | null>(null);
  const baseProduct = PRODUCTS.find((p) => p.id === slug) || customProducts.find((p) => p.id === slug) || fetchedProduct || PRODUCTS[0];
  const addItem = useStore((s) => s.addItem);
  const defaultSize = useStore((s) => s.defaultSize);
  const pushToast = useStore((s) => s.pushToast);
  const productFlags = useStore((s) => s.productFlags);
  const productFlag = productFlags[baseProduct.id];
  const product: Product = productFlag ? { ...baseProduct, price: productFlag.price ?? baseProduct.price, stock: productFlag.stock ?? baseProduct.stock } : baseProduct;
  useEffect(() => {
    if (!PRODUCTS.some((p) => p.id === slug)) {
      fetch('/api/products').then((r) => r.json()).then((d) => {
        const all: Product[] = Array.isArray(d.products) ? d.products : [];
        const found = all.find((p) => p.id === slug);
        if (found) { setFetchedProduct(found); setCustomProducts(all.filter((p) => p.id.startsWith('x'))); }
      }).catch(() => {});
    }
  }, [slug]); // eslint-disable-line react-hooks/exhaustive-deps
  const location = useStore((s) => s.location);
  const etaLabel = estimateDelivery({ instant: product.instant, pincode: location.pincode, distKm: location.distKm }).label;
  const [recent, setRecent] = useState<Product[]>([]);
  const [showAllSug, setShowAllSug] = useState(false);
  useEffect(() => {
    try {
      const raw: unknown = JSON.parse(sessionStorage.getItem('khanak-recent') || '[]');
      const ids: string[] = (Array.isArray(raw) ? raw : []).filter((x: any) => typeof x === 'string' && x !== product.id);
      setRecent([...PRODUCTS, ...customProducts].filter((p) => ids.includes(p.id)).slice(0, 5));
      sessionStorage.setItem('khanak-recent', JSON.stringify([product.id, ...ids].slice(0, 8)));
    } catch { /* private mode — recently viewed is best-effort */ }
  }, [product.id]);

  const gallery = useMemoGallery(product);
  const [active, setActive] = useState(0);
  const [size, setSize] = useState<BangleSize>(defaultSize);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [personalise, setPersonalise] = useState<Product | null>(null);

  const inactive = productFlags[product.id]?.active === false;
  const related = applyProductFlags([...PRODUCTS, ...customProducts], productFlags).filter((p) => p.category === product.category && p.id !== product.id).slice(0, 5);
  const suggestions = useMemo(() => {
    const seen = new Set<string>([product.id]);
    const out: Product[] = [];
    for (const cand of [...related, ...PRODUCTS.filter((x) => x.category === product.category), ...PRODUCTS]) {
      if (seen.has(cand.id)) continue;
      seen.add(cand.id); out.push(cand);
      if (out.length >= 20) break;
    }
    return out;
  }, [related, product.id, product.category]);
  const off = discountPct(product.price, product.mrp);
  const isGlassLike = ['glass', 'bridal', 'festive'].includes(product.category);
  const etaDays: [number, number] = product.instant ? [2, 3] : [4, 6];
  const fmtDay = (d: number) => new Date(Date.now() + d * 86400000).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  const highlights = [
    `${product.pack} — handcrafted in Firozabad, India's bangle capital`,
    product.category === 'glass' ? 'Premium glass/lac finish — deep shine with a smooth inner edge' :
    product.category === 'bridal' ? 'Complete bridal combination — kade, kangan and chudi matched as one set' :
    product.category === 'velvet' ? 'Luxury velvet box with optional gold-foil bride-name engraving' :
    product.category === 'custom' ? 'Made to your outfit shade — you approve the photo proof first' :
    'Karkhana-made, quality-checked piece by piece before dispatch',
    'All sizes 2-2 to 2-10 · free size exchange within 7 days',
    isGlassLike ? 'Covered by the 7-day breakage replacement guarantee' : 'Checked piece-by-piece before packing',
  ];
  const ratingFive = Math.min(88, Math.max(52, Math.round(52 + (product.rating - 4) * 50)));
  const ratingRest = 100 - ratingFive;
  const ratingDist = [ratingFive, Math.round(ratingRest * 0.6), Math.round(ratingRest * 0.25), 0, 0];
  ratingDist[3] = Math.max(1, Math.round(ratingRest * 0.09));
  ratingDist[4] = Math.max(1, 100 - ratingDist[0] - ratingDist[1] - ratingDist[2] - ratingDist[3]);
  const productJsonLd = {
    '@context': 'https://schema.org', '@type': 'Product',
    name: product.name, image: gallery, description: product.desc, sku: product.id,
    brand: { '@type': 'Brand', name: 'Khanak' },
    aggregateRating: { '@type': 'AggregateRating', ratingValue: String(product.rating), reviewCount: String(product.reviews) },
    offers: { '@type': 'Offer', priceCurrency: 'INR', price: String(product.price), availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
  };

  const add = () => {
    if (inactive) { pushToast('Ye item abhi available nahi hai — admin ne rok rakha hai.', 'err'); return; }
    addItem({ productId: product.id, name: product.name, pack: product.pack, price: product.price, mrp: product.mrp, size, etaLabel: product.etaLabel, instant: product.instant, art: product.art, colors: product.colors }, qty);
    setAdded(true); pushToast(`${product.name} (${size}) × ${qty} cart mein add ho gaya.`);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div style={themeCssVars(product.category) as CSSProperties} className="min-h-screen bg-cream">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }} />
      <SiteHeader />
      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-5 pb-44 lg:pb-10">
        <Link href="/shop" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:underline"><ArrowLeft size={15} /> Shop par wapas</Link>

        <div className="grid lg:grid-cols-2 gap-5 mt-4 items-start">
          <section aria-label="Product photos">
            <div className="group relative rounded-3xl overflow-hidden border border-brand-100 shadow-card aspect-square bg-white animate-rise">
              <BangleArt colors={product.colors} art={product.art} className="absolute inset-0 w-full h-full p-6" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={gallery[active]} src={gallery[active]} alt={product.name} className="absolute inset-0 w-full h-full object-cover animate-fadein transition-transform duration-700 hover:scale-110" />
              <button onClick={() => setActive((a) => (a - 1 + gallery.length) % gallery.length)} aria-label="Previous photo" className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 shadow grid place-items-center text-brand-800 opacity-90 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 active:scale-90 transition"><ChevronLeft size={18} /></button>
              <button onClick={() => setActive((a) => (a + 1) % gallery.length)} aria-label="Next photo" className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 shadow grid place-items-center text-brand-800 opacity-90 lg:opacity-0 lg:group-hover:opacity-100 focus:opacity-100 active:scale-90 transition"><ChevronRight size={18} /></button>
              <span className="absolute bottom-3 right-3 bg-black/60 text-white text-[11px] font-bold px-2 py-1 rounded-md">{active + 1} / {gallery.length}</span>
              <span className="absolute top-3 left-3 bg-white/95 text-brand-800 text-[11px] font-extrabold px-2.5 py-1 rounded-md shadow flex items-center gap-1"><Truck size={12} className="text-brand-600" />{product.etaLabel}</span>
              {off > 0 && <span className="absolute bottom-3 left-3 bg-brand-700 text-white text-xs font-extrabold px-2.5 py-1 rounded-md">{off}% OFF</span>}
            </div>
            <div className="flex gap-2 mt-2 overflow-x-auto no-scrollbar pb-1">
              {gallery.map((src, i) => (
                <button key={src} onClick={() => setActive(i)} aria-label={`Photo ${i + 1}`} aria-pressed={active === i}
                  className={`relative w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all active:scale-95 ${active === i ? 'border-brand-600 shadow-card scale-105' : 'border-transparent opacity-70 hover:opacity-100'}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" loading="lazy" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </section>

          <section className="animate-rise" style={{ animationDelay: '100ms' }}>
            <p className="text-[11px] font-extrabold tracking-[.18em] uppercase text-brand-600">{product.category} · Khanak Karkhana</p>
            <h1 className="text-2xl sm:text-3xl font-black leading-tight mt-1">{product.name}</h1>
            <p className="flex items-center gap-1.5 text-sm text-neutral-500 mt-1.5">
              <Star size={15} className="fill-gold-400 text-gold-400" /><b className="text-neutral-800">{product.rating}</b> ({product.reviews.toLocaleString('en-IN')} reviews) · {product.pack}
            </p>
            <div className="flex items-end gap-2.5 mt-3">
              <span className="text-3xl font-black">{inr(product.price)}</span>
              <s className="text-neutral-400 font-semibold">{inr(product.mrp)}</s>
              {off > 0 && <span className="text-emerald-700 font-extrabold text-sm">{off}% off</span>}
            </div>
            <p className="text-sm text-neutral-600 leading-relaxed mt-3">{product.desc}</p>
            <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-emerald-700 mt-3"><Truck size={16} /> Estimated delivery {etaLabel}<span className="text-neutral-400 font-semibold">· {product.instant ? `ready stock at the ${location.hub}` : 'made to order at Firozabad karkhana'} · COD available</span></p>
            <div className="mt-4 bg-white border border-brand-100 rounded-2xl p-4">
              <h2 className="font-extrabold text-sm">About this item</h2>
              <ul className="mt-2 space-y-1.5 text-sm text-neutral-600">
                {highlights.map((h) => <li key={h} className="flex gap-2"><Check size={15} className="text-emerald-600 shrink-0 mt-0.5" />{h}</li>)}
              </ul>
            </div>

            <p className="text-sm font-extrabold mt-5 mb-2">Bangle size</p>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Bangle size">
              {SIZES.map((s) => (
                <button key={s} role="radio" aria-checked={size === s} onClick={() => setSize(s)}
                  className={`px-4 py-2.5 rounded-xl border-2 text-sm font-extrabold transition active:scale-95 ${size === s ? 'bg-brand-700 text-white border-brand-700 shadow-card' : 'bg-white border-neutral-200 hover:border-brand-300'}`}>{s}</button>
              ))}
            </div>
            <p className="text-[11px] text-neutral-400 mt-1.5">Free size exchange — if the size is wrong, we will change it from 2-2 to 2-10.</p>

            {product.stock <= 0 && (
              <div className="mt-5 bg-red-50 border border-red-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3 animate-rise">
                <div className="flex-1">
                  <p className="font-extrabold text-red-800">This set is out of stock</p>
                  <p className="text-xs text-red-600 mt-0.5">A new batch is being made at our Firozabad karkhana. Message us on WhatsApp and we will notify you the moment it is back.</p>
                </div>
                <a href={`https://wa.me/918859985492?text=${encodeURIComponent(`Hello Khanak! ${product.name} is out of stock — please notify me when it is back.`)}`} target="_blank" rel="noreferrer" className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white font-extrabold text-sm hover:bg-emerald-700 active:scale-95 transition">
                  <MessageCircle size={17} /> Notify me on WhatsApp
                </a>
              </div>
            )}
            <div className="flex items-center gap-2.5 mt-5">
              <span className="flex items-center rounded-xl bg-white border-2 border-brand-100 overflow-hidden" aria-label="Quantity">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="px-3.5 py-3 hover:bg-brand-50 active:scale-90 transition"><Minus size={16} /></button>
                <span className="min-w-8 text-center font-extrabold">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Increase quantity" className="px-3.5 py-3 hover:bg-brand-50 active:scale-90 transition"><Plus size={16} /></button>
              </span>
              <button onClick={add} disabled={inactive || product.stock <= 0} className={`flex-1 py-3.5 rounded-xl font-extrabold text-white shadow-card flex items-center justify-center gap-2 active:scale-[.98] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${added ? 'bg-emerald-600' : 'bg-gradient-to-r from-brand-700 to-brand-600 hover:brightness-110 disabled:opacity-50'}`}>
                {product.stock <= 0 ? 'Out of stock' : added ? <><Check size={18} /> Added to cart</> : <><ShoppingCart size={18} /> Add to cart · {inr(product.price * qty)}</>}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-3">
              {product.personalisable && (
                <button onClick={() => setPersonalise(product)} className="py-3 rounded-xl bg-gold-50 hover:bg-gold-100 border-2 border-gold-300 text-gold-700 font-extrabold text-sm flex items-center justify-center gap-1.5 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500">
                  <PenLine size={16} /> Personalise velvet box (+₹299)
                </button>
              )}
              <Link href="/ai-match" className="py-3 rounded-xl bg-white border-2 border-brand-600 text-brand-700 font-extrabold text-sm flex items-center justify-center gap-1.5 hover:bg-brand-50 active:scale-95 transition">
                <Camera size={16} /> Match with your lehenga
              </Link>
            </div>

            <ul className="mt-5 space-y-2 text-sm text-neutral-600">
              <li className="flex gap-2"><Truck size={16} className="text-brand-600 shrink-0 mt-0.5" /> Delivery: {product.etaLabel.toLowerCase()} · COD/UPI available · free delivery ₹559+ par</li>
              {isGlassLike && <li className="flex gap-2"><ShieldCheck size={16} className="text-emerald-600 shrink-0 mt-0.5" /> <span><b>Breakage guarantee:</b> glass/lac chudi 7 din mein tooti to free replacement.</span></li>}
              <li className="flex gap-2"><RotateCcw size={16} className="text-brand-600 shrink-0 mt-0.5" /> Free size exchange (2-2 → 2-10), koi sawaal nahi poochhenge.</li>
            </ul>
            {inactive && <p className="mt-3 text-xs font-bold bg-red-50 border border-red-200 text-red-700 rounded-xl px-3 py-2.5" role="alert">Ye item abhi admin dwara roka gaya hai — dusra design chuno, ya kuch din mein wapas aao. Jo cart mein pehle se hai woh safe hai.</p>}
            <p className={`text-xs font-bold mt-4 ${product.stock <= 0 ? 'text-red-600' : product.stock <= 25 ? 'text-brand-600' : 'text-neutral-400'}`}>{product.stock <= 0 ? 'Out of stock — new batch being made' : inactive ? 'Stock currently unavailable' : product.stock <= 25 ? `Only ${product.stock} left at this hub — order soon.` : `${product.stock} ready stock available`}</p>
          </section>
        </div>

        {/* Policies — complete buying confidence, Amazon-style */}
        <section className="mt-10" aria-label="Policies">
          <h2 className="text-xl font-extrabold mb-3">Delivery, returns & guarantee</h2>
          <div className="grid sm:grid-cols-2 gap-2.5">
            {[
              { icon: <Truck size={17} />, t: 'Delivery & COD', s: `Ready sets arrive in 2–4 days — ${location.eta} to ${location.city}. Free delivery on ₹559+. COD up to ₹49,999; instant confirmation on UPI/Card.` },
              { icon: <ShieldCheck size={17} />, t: '7-Day Breakage Guarantee', s: 'If glass/lac bangles break within 7 days of delivery, get a FREE replacement — send a photo on WhatsApp and a new set will be dispatched.' },
              { icon: <RotateCcw size={17} />, t: 'Free Size Exchange & Returns', s: 'Size 2-2 → 2-10 free exchange, bina sawaal. Custom shade-match sets par bhi size exchange milta hai (shade, proof approve hone ke baad change nahi hota).' },
              { icon: <BadgeCheck size={17} />, t: 'Secure Payments & Invoice', s: 'UPI, cards aur COD — sab secure tareeke se. Har order ki downloadable tax invoice order page se turant milti hai.' },
            ].map((x, i) => (
              <article key={x.t} className="bg-white border border-brand-100 rounded-2xl p-4 flex gap-3 shadow-card animate-rise" style={{ animationDelay: `${i * 60}ms` }}>
                <span className="w-9 h-9 rounded-full bg-brand-50 text-brand-700 grid place-items-center shrink-0">{x.icon}</span>
                <span><span className="block font-extrabold text-sm">{x.t}</span><span className="block text-xs text-neutral-500 leading-relaxed mt-1">{x.s}</span></span>
              </article>
            ))}
          </div>
          <details className="group mt-2.5 bg-white border border-brand-100 rounded-2xl shadow-card">
            <summary className="px-4 py-3.5 font-extrabold text-sm cursor-pointer list-none flex items-center justify-between gap-2 [&::-webkit-details-marker]:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-2xl">
              Size chart — kaunsa size tumhara hai?<ChevronDown size={16} className="text-brand-600 shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <div className="px-4 pb-4 overflow-x-auto">
              <table className="w-full text-sm min-w-[420px]">
                <thead><tr className="text-left text-[11px] uppercase tracking-wide text-neutral-400 border-b border-brand-100"><th className="py-2 pr-3">Size</th><th className="py-2 pr-3">Inner diameter</th><th className="py-2">Kiske liye</th></tr></thead>
                <tbody>
                  {[['2-2', '56 mm', 'Petite kalai'], ['2-4', '59 mm', 'Sabse common — zyadatar dulhan yahi leti hain'], ['2-6', '62 mm', 'Medium kalai'], ['2-8', '65 mm', 'Thodi badi kalai'], ['2-10', '68 mm', 'Plus size / loose daily fit']].map(([sz, d, tip]) => (
                    <tr key={sz} className="border-b border-brand-50"><td className="py-2 pr-3 font-extrabold">{sz}</td><td className="py-2 pr-3">{d}</td><td className="py-2 text-neutral-500">{tip}</td></tr>
                  ))}
                </tbody>
              </table>
              <p className="text-[11px] text-neutral-400 mt-2">Tip: ungliyan mila kar haath andar ghusao — jo size bina kheenche aaram se guzre, wahi sahi hai. Phir bhi galat aaya to exchange free hai.</p>
            </div>
          </details>
        </section>

        {/* Reviews */}
        <section className="mt-10" aria-label="Reviews">
          <h2 className="text-xl font-extrabold mb-3">Customers kya kehte hain</h2>
          <div className="grid lg:grid-cols-[280px_1fr] gap-2.5 items-start">
            <div className="bg-white border border-brand-100 rounded-3xl p-5 shadow-card text-center animate-rise">
              <p className="text-4xl font-black text-brand-700">{product.rating}</p>
              <p className="flex justify-center gap-0.5 mt-1" aria-label={`${product.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={16} className={n <= Math.round(product.rating) ? 'fill-gold-400 text-gold-400' : 'text-neutral-300'} />)}
              </p>
              <p className="text-xs font-bold text-neutral-400 mt-1">{product.reviews.toLocaleString('en-IN')} verified reviews</p>
              <div className="mt-3 space-y-1.5 text-left">
                {ratingDist.map((pct, i) => (
                  <p key={i} className="flex items-center gap-2 text-[11px] font-bold text-neutral-500">
                    <span className="w-6 shrink-0">{5 - i}★</span>
                    <span className="flex-1 h-2 bg-brand-50 rounded-full overflow-hidden"><span className="block h-full bg-gradient-to-r from-gold-400 to-brand-600 rounded-full" style={{ width: `${pct}%` }} /></span>
                    <span className="w-9 text-right shrink-0">{pct}%</span>
                  </p>
                ))}
              </div>
            </div>
            <div className="space-y-2.5">
              {[
                { n: 'Ananya Sharma', c: 'Jaipur', s: 5, t: 'Set arrived exactly like the photo — colour and shine both perfect. The name was engraved correctly on the velvet box. My mother ordered the same too.' },
                { n: 'Priya Verma', c: 'Lucknow', s: 5, t: 'I needed one size up — exchange was completely free and the new size arrived in 2 days. Premium quality with true karkhana finishing.' },
                { n: 'Kavita Rathore', c: 'Indore', s: 4, t: 'Ordered in bulk for my boutique. Rates better than the market and packing was excellent — not a single piece broke. Will order again.' },
              ].map((r, i) => (
                <article key={r.n} className="bg-white border border-brand-100 rounded-2xl p-4 shadow-card animate-rise" style={{ animationDelay: `${i * 70}ms` }}>
                  <p className="flex items-center gap-2 text-sm font-extrabold">{r.n} <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">VERIFIED PURCHASE</span></p>
                  <p className="flex items-center gap-0.5 mt-1">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={13} className={n <= r.s ? 'fill-gold-400 text-gold-400' : 'text-neutral-300'} />)}<span className="text-[11px] font-bold text-neutral-400 ml-1.5">{r.c}</span></p>
                  <p className="text-sm text-neutral-600 leading-relaxed mt-1.5">“{r.t}”</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-10" aria-label="Suggested products">
          <h2 className="text-xl font-extrabold mb-3">You may also like</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
            {suggestions.slice(0, showAllSug ? 20 : 10).map((p) => <ProductCard key={p.id} product={p} onPersonalise={setPersonalise} />)}
          </div>
          {!showAllSug && suggestions.length > 10 && (
            <button onClick={() => setShowAllSug(true)} className="mt-4 w-full py-3 rounded-xl bg-white border-2 border-brand-600 text-brand-700 font-extrabold text-sm hover:bg-brand-50 active:scale-[.98] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
              Show more designs ({suggestions.length - 10} more)
            </button>
          )}
        </section>
        {recent.length > 0 && (
          <section className="mt-10" aria-label="Recently viewed">
            <h2 className="text-xl font-extrabold mb-3">Recently viewed</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
              {recent.map((p) => <ProductCard key={p.id} product={p} onPersonalise={setPersonalise} />)}
            </div>
          </section>
        )}
      </main>
      {/* Mobile sticky buy bar — sits above the bottom taskbar */}
      <div className="fixed inset-x-0 bottom-[calc(4.6rem+env(safe-area-inset-bottom))] lg:hidden z-40 bg-white/95 backdrop-blur border-t border-brand-100 shadow-pop" aria-label="Buy this item">
        <div className="px-3 pt-2.5 flex items-center gap-2.5" style={{ paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom))' }}>
          <span className="shrink-0">
            <span className="block font-black leading-none">{inr(product.price)}</span>
            <s className="block text-[11px] text-neutral-400 leading-tight">{inr(product.mrp)}</s>
          </span>
          <button onClick={add} disabled={inactive || product.stock <= 0} className={`flex-1 py-3 rounded-xl font-extrabold text-sm text-white shadow-card flex items-center justify-center gap-1.5 active:scale-[.98] transition ${added ? 'bg-emerald-600' : 'bg-gradient-to-r from-brand-700 to-brand-600 disabled:opacity-50'}`}>
            {product.stock <= 0 ? 'Out of stock' : added ? <><Check size={16} /> Added to cart</> : <><ShoppingCart size={16} /> Add to cart · {inr(product.price * qty)}</>}
          </button>
        </div>
      </div>

      <PersonalizeModal product={personalise} onClose={() => setPersonalise(null)} onAdded={() => pushToast('Personalised velvet box added to cart')} />
      <WhatsAppFloat text={`Hello Khanak! I have a question about "${product.name}".`} />
      <ToastViewport />
    </div>
  );
}

function useMemoGallery(product: Product): string[] {
  const pool = poolFor(product.category);
  const self = product.image;
  const rest = pool.filter((src) => src !== self);
  return [self, ...rest].filter(Boolean).slice(0, 7) as string[];
}
