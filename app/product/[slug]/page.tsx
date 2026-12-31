'use client';
import Link from 'next/link';
import { use, useState, type CSSProperties } from 'react';
import { ArrowLeft, Camera, Check, Minus, PenLine, Plus, RotateCcw, ShieldCheck, ShoppingCart, Star, Truck } from 'lucide-react';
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

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const product = PRODUCTS.find((p) => p.id === slug) || PRODUCTS[0];
  const addItem = useStore((s) => s.addItem);
  const defaultSize = useStore((s) => s.defaultSize);
  const pushToast = useStore((s) => s.pushToast);
  const productFlags = useStore((s) => s.productFlags);

  const gallery = useMemoGallery(product);
  const [active, setActive] = useState(0);
  const [size, setSize] = useState<BangleSize>(defaultSize);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [personalise, setPersonalise] = useState<Product | null>(null);

  const inactive = productFlags[product.id]?.active === false;
  const related = applyProductFlags(PRODUCTS, productFlags).filter((p) => p.category === product.category && p.id !== product.id).slice(0, 5);
  const off = discountPct(product.price, product.mrp);
  const isGlassLike = ['glass', 'bridal', 'festive'].includes(product.category);

  const add = () => {
    if (inactive) { pushToast('Ye item abhi available nahi hai — admin ne rok rakha hai.', 'err'); return; }
    addItem({ productId: product.id, name: product.name, pack: product.pack, price: product.price, mrp: product.mrp, size, etaLabel: product.etaLabel, instant: product.instant, art: product.art, colors: product.colors }, qty);
    setAdded(true); pushToast(`${product.name} (${size}) × ${qty} cart mein add ho gaya.`);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div style={themeCssVars(product.category) as CSSProperties} className="min-h-screen bg-cream">
      <SiteHeader />
      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-5 pb-24">
        <Link href="/shop" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:underline"><ArrowLeft size={15} /> Shop par wapas</Link>

        <div className="grid md:grid-cols-2 gap-5 mt-4 items-start">
          <section aria-label="Product photos">
            <div className="relative rounded-3xl overflow-hidden border border-brand-100 shadow-card aspect-square bg-white animate-rise">
              <BangleArt colors={product.colors} art={product.art} className="absolute inset-0 w-full h-full p-6" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img key={gallery[active]} src={gallery[active]} alt={product.name} className="absolute inset-0 w-full h-full object-cover animate-fadein" />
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

            <p className="text-sm font-extrabold mt-5 mb-2">Bangle size</p>
            <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Bangle size">
              {SIZES.map((s) => (
                <button key={s} role="radio" aria-checked={size === s} onClick={() => setSize(s)}
                  className={`px-4 py-2.5 rounded-xl border-2 text-sm font-extrabold transition active:scale-95 ${size === s ? 'bg-brand-700 text-white border-brand-700 shadow-card' : 'bg-white border-neutral-200 hover:border-brand-300'}`}>{s}</button>
              ))}
            </div>
            <p className="text-[11px] text-neutral-400 mt-1.5">Free size exchange — size galat aaya to 2-2 se 2-10 tak badal denge.</p>

            <div className="flex items-center gap-2.5 mt-5">
              <span className="flex items-center rounded-xl bg-white border-2 border-brand-100 overflow-hidden" aria-label="Quantity">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="px-3.5 py-3 hover:bg-brand-50 active:scale-90 transition"><Minus size={16} /></button>
                <span className="min-w-8 text-center font-extrabold">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(20, q + 1))} aria-label="Increase quantity" className="px-3.5 py-3 hover:bg-brand-50 active:scale-90 transition"><Plus size={16} /></button>
              </span>
              <button onClick={add} disabled={inactive} className={`flex-1 py-3.5 rounded-xl font-extrabold text-white shadow-card flex items-center justify-center gap-2 active:scale-[.98] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${added ? 'bg-emerald-600' : 'bg-gradient-to-r from-brand-700 to-brand-600 hover:brightness-110 disabled:opacity-50'}`}>
                {added ? <><Check size={18} /> Added to cart</> : <><ShoppingCart size={18} /> Add to cart · {inr(product.price * qty)}</>}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-3">
              {product.personalisable && (
                <button onClick={() => setPersonalise(product)} className="py-3 rounded-xl bg-gold-50 hover:bg-gold-100 border-2 border-gold-300 text-gold-700 font-extrabold text-sm flex items-center justify-center gap-1.5 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500">
                  <PenLine size={16} /> Personalise velvet box (+₹299)
                </button>
              )}
              <Link href="/ai-match" className="py-3 rounded-xl bg-white border-2 border-brand-600 text-brand-700 font-extrabold text-sm flex items-center justify-center gap-1.5 hover:bg-brand-50 active:scale-95 transition">
                <Camera size={16} /> Lehenga se match karo
              </Link>
            </div>

            <ul className="mt-5 space-y-2 text-sm text-neutral-600">
              <li className="flex gap-2"><Truck size={16} className="text-brand-600 shrink-0 mt-0.5" /> Delivery: {product.etaLabel.toLowerCase()} · COD/UPI available · free delivery ₹499+ par</li>
              {isGlassLike && <li className="flex gap-2"><ShieldCheck size={16} className="text-emerald-600 shrink-0 mt-0.5" /> <span><b>Breakage guarantee:</b> glass/lac chudi 7 din mein tooti to free replacement.</span></li>}
              <li className="flex gap-2"><RotateCcw size={16} className="text-brand-600 shrink-0 mt-0.5" /> Free size exchange (2-2 → 2-10), koi sawaal nahi poochhenge.</li>
            </ul>
            {inactive && <p className="mt-3 text-xs font-bold bg-red-50 border border-red-200 text-red-700 rounded-xl px-3 py-2.5" role="alert">Ye item abhi admin dwara roka gaya hai — dusra design chuno, ya kuch din mein wapas aao. Jo cart mein pehle se hai woh safe hai.</p>}
            <p className={`text-xs font-bold mt-4 ${product.stock <= 25 ? 'text-brand-600' : 'text-neutral-400'}`}>{inactive ? 'Stock abhi band hai' : product.stock <= 25 ? `Sirf ${product.stock} bache hain is hub par — jaldi karo.` : `${product.stock} ready stock available`}</p>
          </section>
        </div>

        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="text-xl font-extrabold mb-3">Same type ke aur designs</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
              {related.map((p) => <ProductCard key={p.id} product={p} onPersonalise={setPersonalise} />)}
            </div>
          </section>
        )}
      </main>
      <PersonalizeModal product={personalise} onClose={() => setPersonalise(null)} onAdded={() => pushToast('Personalised velvet box cart mein add ho gaya 🎁')} />
      <WhatsAppFloat text={`Namaste Khanak! Mujhe "${product.name}" ke baare mein kuch poochna hai.`} />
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
