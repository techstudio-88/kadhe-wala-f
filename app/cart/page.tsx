'use client';
import Link from 'next/link';
import { useState, type CSSProperties } from 'react';
import { ArrowRight, Gift, Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2, Truck } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import ToastViewport from '@/components/ToastViewport';
import BangleArt from '@/components/BangleArt';
import { ENGRAVING_FEE, FREE_DELIVERY_ABOVE, PROMOS } from '@/data/catalog';
import { cartTotals, useStore } from '@/store/cartStore';
import { themeCssVars } from '@/lib/themes';
import { inr } from '@/lib/format';

export default function CartPage() {
  const items = useStore((s) => s.items); const promoCode = useStore((s) => s.promoCode);
  const applyPromo = useStore((s) => s.applyPromo); const clearPromo = useStore((s) => s.clearPromo);
  const inc = useStore((s) => s.inc); const dec = useStore((s) => s.dec); const removeItem = useStore((s) => s.removeItem);
  const category = useStore((s) => s.category);
  const [code, setCode] = useState(''); const [msg, setMsg] = useState('');
  const totals = cartTotals(items, promoCode);
  const progress = Math.min(100, Math.round((totals.subtotal / FREE_DELIVERY_ABOVE) * 100));

  return (
    <div style={themeCssVars(category) as CSSProperties} className="min-h-screen bg-cream">
      <SiteHeader />
      <main className="max-w-5xl mx-auto px-3 sm:px-4 py-5 pb-32">
        <h1 className="text-2xl sm:text-3xl font-black animate-rise">Your cart {totals.count > 0 && <span className="text-brand-600 text-xl">· {totals.count} items</span>}</h1>

        {items.length === 0 ? (
          <div className="bg-white border border-dashed border-brand-200 rounded-3xl py-16 px-6 text-center mt-5 animate-rise">
            <ShoppingBag size={48} className="mx-auto text-brand-200" />
            <h2 className="font-extrabold text-lg mt-3">Cart khaali hai</h2>
            <p className="text-sm text-neutral-500 mt-1">Ek kada pair, chudi dozen ya bridal set add karo — 2–4 din mein ghar tak.</p>
            <Link href="/shop" className="inline-flex items-center gap-2 mt-4 px-5 py-3 rounded-xl bg-brand-700 text-white font-extrabold text-sm hover:bg-brand-800 active:scale-95 transition">Shop bangles <ArrowRight size={16} /></Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1.5fr_1fr] gap-4 mt-5 items-start">
            <div className="space-y-2.5">
              <div className="bg-white border border-brand-100 rounded-2xl p-3 animate-rise">
                {totals.deliveryFee === 0
                  ? <p className="text-xs font-bold text-emerald-700 flex items-center gap-1.5"><Truck size={14} /> FREE delivery unlocked!</p>
                  : <p className="text-xs font-semibold text-neutral-600"><b className="text-brand-700">{inr(FREE_DELIVERY_ABOVE - totals.subtotal)}</b> aur add karo — FREE delivery ke liye</p>}
                <div className="h-2 rounded-full bg-brand-50 mt-2 overflow-hidden"><div className="h-full bg-gradient-to-r from-gold-400 to-brand-600 transition-all duration-700" style={{ width: `${progress}%` }} /></div>
              </div>

              {items.map((i, ix) => (
                <div key={i.key} className="bg-white border border-brand-100 rounded-2xl p-3 flex gap-3 shadow-card animate-rise" style={{ animationDelay: `${ix * 60}ms` }}>
                  <Link href={`/product/${i.productId}`} className="w-[76px] h-[76px] rounded-xl shrink-0 overflow-hidden relative block bg-cream" aria-label={`View ${i.name}`}>
                    <BangleArt colors={i.colors} art={i.art} className="w-full h-full p-1" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${i.productId}`} className="font-bold text-sm leading-tight line-clamp-2 hover:text-brand-700">{i.name}</Link>
                    <p className="text-[11px] text-neutral-500 mt-0.5">{i.pack} · Size <b>{i.size}</b> · {i.etaLabel}</p>
                    {i.custom && (
                      <p className="text-[11px] font-semibold text-brand-700 flex items-center gap-1 mt-1">
                        {i.custom.photoThumb ? <img src={i.custom.photoThumb} alt="Outfit" className="w-5 h-5 rounded object-cover border border-black/10" /> : <span className="w-3 h-3 rounded-full border border-black/10 inline-block" style={{ background: i.custom.shadeCss }} />}
                        {i.custom.shadeName} · {i.custom.style}{i.custom.finish ? ` · ${i.custom.finish}` : ''}
                      </p>
                    )}
                    {i.personalisation && (
                      <p className="text-[11px] font-semibold text-gold-700 bg-gold-50 border border-gold-100 rounded-md px-1.5 py-0.5 mt-1 inline-flex items-center gap-1">
                        <Gift size={11} /> “{i.personalisation.brideName}”{i.personalisation.weddingDate ? ` · ${new Date(i.personalisation.weddingDate + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''} · +{inr(ENGRAVING_FEE)}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      <span className="font-extrabold">{inr(i.price * i.qty)} <s className="text-[11px] text-neutral-400 font-medium">{inr(i.mrp * i.qty)}</s></span>
                      <span className="flex items-center gap-1.5">
                        <span className="flex items-center rounded-lg bg-brand-700 text-white">
                          <button onClick={() => dec(i.key)} aria-label="Decrease" className="px-2.5 py-1.5 active:scale-90 transition"><Minus size={14} /></button>
                          <span className="min-w-6 text-center text-sm font-extrabold">{i.qty}</span>
                          <button onClick={() => inc(i.key)} aria-label="Increase" className="px-2.5 py-1.5 active:scale-90 transition"><Plus size={14} /></button>
                        </span>
                        <button onClick={() => removeItem(i.key)} aria-label={`Remove ${i.name}`} className="p-2 text-neutral-400 hover:text-red-600 active:scale-90 transition"><Trash2 size={16} /></button>
                      </span>
                    </div>
                  </div>
                </div>
              ))}

              <div className="bg-emerald-50 border border-emerald-100 rounded-2xl px-3.5 py-3 text-xs leading-relaxed text-emerald-900 flex gap-2 animate-rise">
                <ShieldCheck size={16} className="shrink-0 mt-0.5" />
                <span><b>Breakage guarantee:</b> glass/lac bangles broken within 7 days of delivery get a FREE replacement — send a photo, new set dispatched. COD up to ₹49,999 · UPI instant.</span>
              </div>
            </div>

            <aside className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card lg:sticky lg:top-20 animate-rise" style={{ animationDelay: '120ms' }}>
              <h2 className="font-extrabold flex items-center gap-1.5"><Tag size={16} className="text-brand-600" /> Promo & bill</h2>
              {promoCode ? (
                <div className="flex items-center justify-between mt-2.5 bg-brand-50 border border-brand-100 rounded-xl px-3 py-2.5">
                  <span className="text-sm font-bold text-brand-800">{promoCode}{totals.discount > 0 && <> · −{inr(totals.discount)}</>}</span>
                  <button onClick={() => { clearPromo(); setMsg(''); }} className="text-xs font-bold text-red-600">Remove</button>
                </div>
              ) : (
                <>
                  <div className="flex gap-2 mt-2.5">
                    <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="BRIDE10" aria-label="Promo code" className="flex-1 min-w-0 border rounded-xl px-3 py-2.5 text-sm uppercase outline-none focus:ring-2 focus:ring-brand-600" />
                    <button onClick={() => setMsg(applyPromo(code))} className="px-4 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-extrabold active:scale-95 transition">Apply</button>
                  </div>
                  {msg && <p className="text-xs mt-1.5 font-semibold text-brand-700" role="status">{msg}</p>}
                  <div className="flex flex-wrap gap-1.5 mt-2">{PROMOS.map((p) => <button key={p.code} onClick={() => { setCode(p.code); setMsg(applyPromo(p.code)); }} className="text-[11px] font-bold px-2 py-1 rounded-md border border-dashed border-brand-300 text-brand-700 hover:bg-brand-50 active:scale-95 transition">{p.code}</button>)}</div>
                </>
              )}
              <div className="text-sm space-y-1.5 text-neutral-600 mt-4 border-t border-brand-100 pt-3">
                <p className="flex justify-between"><span>Subtotal</span><span>{inr(totals.subtotal)}</span></p>
                {totals.discount > 0 && <p className="flex justify-between text-emerald-700 font-semibold"><span>Promo</span><span>−{inr(totals.discount)}</span></p>}
                {totals.engravingFee > 0 && <p className="flex justify-between text-gold-700 font-semibold"><span>Engraving</span><span>+{inr(totals.engravingFee)}</span></p>}
                {totals.autoOffer > 0 && <p className="flex justify-between text-emerald-700 font-semibold"><span>Offer · order above ₹1,159</span><span>−{inr(totals.autoOffer)}</span></p>}
                <p className="flex justify-between"><span>Delivery</span><span>{totals.deliveryFee === 0 ? <b className="text-emerald-700">FREE</b> : inr(totals.deliveryFee)}</span></p>
                <p className="flex justify-between"><span>Handling</span><span>{totals.handlingFee === 0 ? <b className="text-emerald-700">FREE</b> : inr(totals.handlingFee)}</span></p>
                <p className="flex justify-between font-black text-neutral-900 pt-1.5 border-t"><span>To pay</span><span>{inr(totals.total)}</span></p>
              </div>
              <Link href="/checkout" className="mt-4 w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-700 to-brand-600 text-white font-extrabold flex items-center justify-center gap-2 shadow-card hover:brightness-110 active:scale-[.98] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                Proceed to checkout <ArrowRight size={17} />
              </Link>
              <p className="text-[11px] text-center text-neutral-400 mt-2">You save {inr(totals.savings)} on this order</p>
            </aside>
          </div>
        )}
      </main>
      <ToastViewport />
    </div>
  );
}

