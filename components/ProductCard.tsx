'use client';
import { useMemo, useState } from 'react';
import { Heart, MessageCircle, Minus, Plus, Star, PenLine, Clock3, ShieldCheck } from 'lucide-react';
import { SIZES, type BangleSize, type Product } from '@/data/catalog';
import { useStore, keyFor } from '@/store/cartStore';
import { discountPct, inr } from '@/lib/format';
import { t } from '@/lib/i18n';
import BangleArt from './BangleArt';

export default function ProductCard({ product, onPersonalise }: { product: Product; onPersonalise: (p: Product) => void }) {
  const addItem = useStore((s) => s.addItem);
  const inc = useStore((s) => s.inc); const dec = useStore((s) => s.dec);
  const items = useStore((s) => s.items);
  const wishlist = useStore((s) => s.wishlist); const toggleWish = useStore((s) => s.toggleWish);
  const defaultSize = useStore((s) => s.defaultSize);
  const lang = useStore((s) => s.lang);
  const sizeOptions = (product.sizes?.length ? product.sizes : [...SIZES]) as string[];
  const [size, setSize] = useState<BangleSize>(() => (sizeOptions.includes(defaultSize) ? defaultSize : (sizeOptions[1] || sizeOptions[0])) as BangleSize);
  const [justAdded, setJustAdded] = useState(false);
  const [imgErr, setImgErr] = useState(false);
  const outOfStock = product.stock <= 0;
  const key = keyFor(product.id, size);
  const line = items.find((i) => i.key === key);
  const qty = line?.qty || 0;
  const off = discountPct(product.price, product.mrp);
  const wished = wishlist.includes(product.id);
  const tint = useMemo(() => product.colors[2] + '33', [product.colors]);

  const add = () => {
    addItem({ productId: product.id, name: product.name, pack: product.pack, price: product.price, mrp: product.mrp, size, etaLabel: product.etaLabel, instant: product.instant, art: product.art, colors: product.colors }, 1);
    setJustAdded(true); setTimeout(() => setJustAdded(false), 900);
  };

  const saveScroll = () => { try { sessionStorage.setItem('khanak-scroll:' + window.location.pathname, String(window.scrollY)); } catch { /* private mode */ } };

  return (
    <article className="group bg-white rounded-2xl border border-brand-100 shadow-card overflow-hidden flex flex-col hover:shadow-pop hover:-translate-y-1 hover:scale-[1.015] active:scale-[.98] transition-all duration-300">
      <a href={`/product/${product.id}`} onClick={saveScroll} aria-label={`View ${product.name}`} className="relative block aspect-square overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600" style={{ background: `linear-gradient(150deg, ${tint}, #fffaf0 70%)` }}>
        <BangleArt colors={product.colors} art={product.art} className="w-full h-full p-3 sm:p-4 group-hover:scale-[1.07] group-hover:rotate-3 transition-transform duration-500" />
        {product.image && !imgErr && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={product.name} loading="lazy" onError={() => setImgErr(true)}
            className={`absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${outOfStock ? 'grayscale opacity-70' : ''}`} />
        )}
        <span className="absolute top-2 left-2 bg-white/95 text-brand-800 text-[10px] font-extrabold tracking-wide px-2 py-1 rounded-md shadow flex items-center gap-1">
          <Clock3 size={11} className="text-brand-600" />{product.etaLabel}
        </span>
        {outOfStock && <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 bg-brand-950/85 text-white text-center text-[11px] font-black tracking-[.22em] py-2">OUT OF STOCK</span>}
        {off > 0 && !outOfStock && <span className="absolute bottom-2 left-2 bg-brand-700 text-white text-[10px] font-bold px-2 py-0.5 rounded-md">{off}% OFF</span>}
        <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWish(product.id); }} aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'} aria-pressed={wished}
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/95 shadow grid place-items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
          <Heart size={16} className={wished ? 'fill-brand-600 text-brand-600' : 'text-neutral-500'} />
        </button>
        {product.badge && <span className="absolute bottom-2 right-2 bg-gold-100 text-gold-700 border border-gold-200 text-[10px] font-bold px-2 py-0.5 rounded-md">{product.badge}</span>}
      </a>

      <div className="p-2.5 sm:p-3 flex flex-col gap-1.5 flex-1">
        <div className="flex items-center gap-1 text-[11px] text-neutral-500">
          <Star size={11} className="fill-gold-400 text-gold-400" /><span className="font-bold text-neutral-700">{product.rating}</span>
          <span>({product.reviews.toLocaleString('en-IN')})</span><span className="mx-0.5">·</span><span className="truncate">{product.pack}</span>
        </div>
        <h3 className="text-[13px] sm:text-sm font-semibold leading-snug text-neutral-800 line-clamp-2 min-h-[34px]">{product.name}</h3>

        <div className="flex flex-wrap gap-1" role="radiogroup" aria-label="Bangle size">
          {sizeOptions.map((s) => (
            <button key={s} role="radio" aria-checked={size === s} onClick={() => setSize(s as BangleSize)}
              className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold border focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${size === s ? 'bg-brand-700 text-white border-brand-700' : 'bg-white text-neutral-600 border-neutral-200 hover:border-brand-300'}`}>{s}</button>
          ))}
        </div>

        <div className="mt-auto pt-1 flex items-end justify-between gap-2">
          <div className="leading-tight">
            <div className="text-sm sm:text-[15px] font-extrabold text-neutral-900">{inr(product.price)}</div>
            <div className="text-[11px] text-neutral-400"><s>{inr(product.mrp)}</s></div>
          </div>
          {outOfStock ? (
            <a href={`https://wa.me/918859985492?text=${encodeURIComponent(`Hello Khanak! Is ${product.name} (₹${product.price}) back in stock? Please notify me.`)}`} target="_blank" rel="noreferrer" aria-label={`Notify me on WhatsApp when ${product.name} is back`}
              className="shrink-0 px-4 py-2 rounded-lg bg-neutral-100 border-2 border-neutral-300 text-neutral-700 text-xs font-extrabold flex items-center gap-1.5 active:scale-95 transition">
              <MessageCircle size={14} /> Notify me
            </a>
          ) : qty === 0 ? (
            <button onClick={add} aria-label={`Add ${product.name} size ${size} to cart`}
              className={`shrink-0 px-4 sm:px-5 py-2 rounded-lg border-2 font-extrabold text-sm tracking-wide transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${justAdded ? 'bg-emerald-600 border-emerald-600 text-white scale-105' : 'bg-white text-brand-700 border-brand-600 hover:bg-brand-700 hover:text-white active:scale-95'}`}>
              {justAdded ? t(lang, 'added') : t(lang, 'add')}
            </button>
          ) : (
            <div className="shrink-0 flex items-center rounded-lg bg-brand-700 text-white overflow-hidden animate-pop" aria-label={`Quantity ${qty}`}>
              <button onClick={() => dec(key)} aria-label="Decrease quantity" className="px-2.5 py-2 hover:bg-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300"><Minus size={15} /></button>
              <span className="min-w-6 text-center font-extrabold text-sm">{qty}</span>
              <button onClick={() => inc(key)} aria-label="Increase quantity" className="px-2.5 py-2 hover:bg-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300"><Plus size={15} /></button>
            </div>
          )}
        </div>

        {product.personalisable && (
          <button onClick={() => onPersonalise(product)} className="mt-1 w-full text-[11px] font-bold text-gold-700 bg-gold-50 hover:bg-gold-100 border border-gold-200 rounded-lg py-1.5 flex items-center justify-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-500">
            <PenLine size={12} /> Personalise velvet box · +₹299
          </button>
        )}
        {product.stock > 0 && product.stock <= 25 && <p className="text-[10px] font-semibold text-brand-600">Only {product.stock} left at this hub</p>}
        {(product.category === 'glass' || product.category === 'bridal' || product.category === 'festive') && (
          <p className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1"><ShieldCheck size={11} /> 7-day breakage replacement</p>
        )}
      </div>
    </article>
  );
}
