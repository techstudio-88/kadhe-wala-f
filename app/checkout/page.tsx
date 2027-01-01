'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowLeft, FileText, Gift, Loader2, LocateFixed, MapPin, ShieldCheck, Truck } from 'lucide-react';
import { nearestHub, requestCurrentPosition } from '@/lib/geo';
import SiteHeader from '@/components/SiteHeader';
import ToastViewport from '@/components/ToastViewport';
import BangleArt from '@/components/BangleArt';
import { cartTotals, useStore, type Order } from '@/store/cartStore';
import { themeCssVars } from '@/lib/themes';
import { inr } from '@/lib/format';

export default function CheckoutPage() {
  const router = useRouter();
  const items = useStore((s) => s.items); const promoCode = useStore((s) => s.promoCode);
  const addresses = useStore((s) => s.addresses); const location = useStore((s) => s.location);
  const profile = useStore((s) => s.profile); const setProfile = useStore((s) => s.setProfile);
  const addOrder = useStore((s) => s.addOrder); const clearCart = useStore((s) => s.clearCart);
  const pushToast = useStore((s) => s.pushToast); const category = useStore((s) => s.category);
  const customerStatus = useStore((s) => s.customerStatus); const setCustomerStatus = useStore((s) => s.setCustomerStatus);
  const accountUser = useStore((s) => s.user); const setLocation = useStore((s) => s.setLocation);

  const [name, setName] = useState(profile.name); const [phone, setPhone] = useState(profile.phone);
  const [addrId, setAddrId] = useState(addresses[0]?.id || '');
  const [payment, setPayment] = useState('UPI');
  const [err, setErr] = useState(''); const [placing, setPlacing] = useState(false); const [step, setStep] = useState(0);
  const [proofOk, setProofOk] = useState(false);

  const totals = cartTotals(items, promoCode);
  const etaEnd = (() => { const m = /(\d+)\s*-\s*(\d+)/.exec(location.eta); const days = m ? parseInt(m[2], 10) : 4; return new Date(Date.now() + days * 86400000).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }); })();
  const selectedAddr = addresses.find((a) => a.id === addrId) || addresses[0];
  const needsProof = items.some((i) => i.custom || i.personalisation);

  useEffect(() => { if (!addrId && addresses[0]) setAddrId(addresses[0].id); }, [addresses, addrId]);

  const [locating, setLocating] = useState(false);
  const detectLocation = async () => {
    // Location permission asked contextually — at checkout, when it matters.
    setLocating(true);
    try {
      const pos = await requestCurrentPosition();
      const hub = nearestHub(pos.lat, pos.lng);
      setLocation({ pincode: hub.pincode, area: hub.area, city: hub.city, eta: hub.eta, hub: hub.hub });
      pushToast(`Location found — ${hub.city} · delivery ${hub.eta}`);
    } catch { pushToast('Location not found — please allow permission, or your saved address will be used.', 'err'); }
    setLocating(false);
  };

  const place = async () => {
    setErr('');
    if (!items.length) return setErr('Cart khaali hai — pehle kuch add karo.');
    if (name.trim().length < 2) return setErr('Apna poora naam daalo.');
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\s/g, ''))) return setErr('Sahi 10-digit Indian mobile number daalo.');
    if (!selectedAddr) return setErr('Delivery address is required — add one from My Orders / Account.');
    if (needsProof && !proofOk) return setErr('Proof confirm karo — photo, finish aur engraving spelling check karke checkbox tick karo.');
    // Account control: HOLD can browse but not order; BANNED cannot order.
    let status: string = customerStatus;
    try {
      const r = await fetch('/api/customer-status', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: phone.replace(/\s/g, ''), email: accountUser?.email || '' }) });
      const d = await r.json().catch(() => ({}));
      if (d.status) { status = d.status; setCustomerStatus(d.status); }
    } catch { /* offline demo: fall through with the store value */ }
    if (status === 'BANNED') return setErr('This account is blocked — orders are not allowed. WhatsApp support to appeal.');
    if (status === 'HOLD') return setErr('Your account is on hold — orders are paused right now. You can keep browsing; ordering resumes as soon as the hold is removed. Please contact support.');
    setPlacing(true); setStep(0);
    const stepTimer = setInterval(() => setStep((x) => Math.min(2, x + 1)), 600);
    const hasCustom = items.some((i) => !i.instant);
    const order: Order = {
      id: 'KH' + Date.now().toString(36).toUpperCase().slice(-8),
      items: items.map((i) => ({ ...i })), subtotal: totals.subtotal, discount: totals.discount,
      promoCode, deliveryFee: totals.deliveryFee, handlingFee: totals.handlingFee, engravingFee: totals.engravingFee,
      total: totals.total, name: name.trim(), phone: phone.replace(/\s/g, ''), email: useStore.getState().user?.email || '',
      address: selectedAddr.line, pincode: selectedAddr.pincode, city: selectedAddr.city,
      payment, etaLabel: hasCustom ? 'Made to order · arrives in 4-6 days' : `Arriving in ${location.eta}`,
      hasCustom, createdAt: Date.now(), hub: location.hub, status: 'CONFIRMED',
    };
    try {
      const ctrl = new AbortController();
      const killer = setTimeout(() => ctrl.abort(), 4000);
      await fetch('/api/orders', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(order), signal: ctrl.signal });
      clearTimeout(killer);
    } catch { /* local save below is authoritative in demo */ }
    clearInterval(stepTimer);
    addOrder(order); setProfile({ name: order.name, phone: order.phone }); clearCart();
    setPlacing(false);
    pushToast(`Order ${order.id} confirmed!`);
    router.push(`/order/${order.id}`);
  };

  const inputCls = 'w-full border rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-brand-600';

  return (
    <div style={themeCssVars(category) as CSSProperties} className="min-h-screen bg-cream">
      <SiteHeader />
      <main className="max-w-5xl mx-auto px-3 sm:px-4 py-5 pb-32">
        <Link href="/cart" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:underline"><ArrowLeft size={15} /> Back to cart</Link>
        <h1 className="text-2xl sm:text-3xl font-black mt-2 animate-rise">Checkout</h1>
        <p className="text-sm text-neutral-500 mt-1">COD / UPI ready · delivery {location.eta} mein {location.city} tak</p>
        <ol className="flex items-center gap-1.5 mt-4 max-w-md" aria-label="Checkout steps">
          {[{ label: 'Cart', state: 'done' }, { label: 'Details & Payment', state: 'current' }, { label: 'Confirmation', state: 'todo' }].map((s, i) => (
            <li key={s.label} className="flex items-center gap-1.5 flex-1 last:flex-none">
              <span className={`w-6 h-6 rounded-full grid place-items-center text-[11px] font-black shrink-0 ${s.state === 'done' ? 'bg-emerald-600 text-white' : s.state === 'current' ? 'bg-brand-700 text-white' : 'bg-white border-2 border-brand-200 text-neutral-400'}`}>{s.state === 'done' ? '✓' : i + 1}</span>
              <span className={`text-xs font-extrabold whitespace-nowrap ${s.state === 'current' ? 'text-brand-800' : 'text-neutral-400'}`}>{s.label}</span>
              {i < 2 && <span className="flex-1 h-0.5 rounded bg-brand-100 min-w-3" aria-hidden />}
            </li>
          ))}
        </ol>

        {items.length === 0 ? (
          <div className="bg-white border border-dashed border-brand-200 rounded-3xl py-14 px-6 text-center mt-5 animate-rise">
            <p className="font-extrabold">Cart khaali hai</p>
            <Link href="/shop" className="inline-block mt-3 px-5 py-2.5 rounded-xl bg-brand-700 text-white font-bold text-sm">Shop par jao</Link>
          </div>
        ) : (
          <div className="grid lg:grid-cols-[1.4fr_1fr] gap-4 mt-5 items-start">
            <div className="space-y-3">
              <section className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card animate-rise" aria-label="Delivery details">
                <h2 className="font-extrabold">Delivery details</h2>
                <div className="grid sm:grid-cols-2 gap-2.5 mt-3">
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Poora naam *" aria-label="Full name" className={inputCls} />
                  <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, '').slice(0, 11))} placeholder="10-digit mobile *" inputMode="tel" aria-label="Mobile number" className={inputCls} />
                </div>
                <div className="space-y-1.5 mt-3">
                  {addresses.map((a) => (
                    <label key={a.id} className={`flex gap-2 px-3 py-2.5 rounded-xl border cursor-pointer text-sm ${selectedAddr?.id === a.id ? 'border-brand-600 bg-brand-50' : 'border-neutral-200'}`}>
                      <input type="radio" name="addr" checked={selectedAddr?.id === a.id} onChange={() => setAddrId(a.id)} className="accent-brand-700 mt-0.5" />
                      <span><b>{a.label}</b> · {a.line}, {a.city} — {a.pincode}</span>
                    </label>
                  ))}
                  {addresses.length === 0 && <p className="text-xs text-neutral-500">No saved address yet — add one from Account → Addresses on the home page.</p>}
                </div>
                <p className="text-xs font-bold text-neutral-600 mt-4 mb-1.5">Payment</p>
                <div className="flex gap-2" role="radiogroup" aria-label="Payment method">
                  {['UPI', 'COD', 'Card'].map((pay) => (
                    <button key={pay} role="radio" aria-checked={payment === pay} onClick={() => setPayment(pay)}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-extrabold border-2 transition active:scale-95 ${payment === pay ? 'bg-brand-700 text-white border-brand-700' : 'border-neutral-200 hover:border-brand-300 bg-white'}`}>{pay}</button>
                  ))}
                </div>
                <p className="text-[11px] text-neutral-400 mt-1.5">{payment === 'COD' ? 'Cash on Delivery — ₹49,999 tak ke orders par. Delivery boy ko cash/UPI dena.' : payment === 'UPI' ? 'UPI par instant confirmation — GPay / PhonePe / Paytm sab chalega.' : 'Card payment server par secure process hoti hai.'}</p>
              </section>

              {customerStatus === 'HOLD' && (
                <p className="text-xs font-bold bg-amber-50 border border-amber-300 text-amber-800 rounded-2xl px-3.5 py-3 animate-rise" role="alert">Your account is on <b>hold</b> — browsing is fine, but orders are paused until the admin removes the hold.</p>
              )}
              {customerStatus === 'BANNED' && (
                <p className="text-xs font-bold bg-red-50 border border-red-200 text-red-700 rounded-2xl px-3.5 py-3 animate-rise" role="alert">Ye account <b>band</b> hai. Order nahi ho sakta — appeal ke liye support ko WhatsApp karo.</p>
              )}
              <button onClick={detectLocation} disabled={locating} className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-brand-600 text-brand-700 text-sm font-extrabold hover:bg-brand-50 active:scale-95 transition disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                <LocateFixed size={16} className={locating ? 'animate-spin' : ''} /> {locating ? 'Location dhundh rahe hain…' : `Meri location detect karo · abhi ${location.city} (${location.eta})`}
              </button>
              {needsProof && (
                <section className="bg-white border-2 border-dashed border-gold-300 rounded-3xl p-4 animate-rise" style={{ animationDelay: '120ms' }} aria-label="Proof check">
                  <h2 className="font-extrabold text-gold-700 flex items-center gap-1.5"><ShieldCheck size={17} /> Proof check — last confirm</h2>
                  <ul className="mt-2.5 space-y-1.5 text-xs">
                    {items.filter((i) => i.custom || i.personalisation).map((i) => (
                      <li key={i.key} className="flex items-center gap-2.5 bg-cream border border-brand-100 rounded-xl px-2.5 py-2">
                        <span className="w-10 h-10 rounded-lg overflow-hidden shrink-0 relative bg-brand-50 block">
                          <BangleArt colors={i.colors} art={i.art} className="w-full h-full p-0.5" />
                          {i.custom?.photoThumb && <img src={i.custom.photoThumb} alt="Outfit" className="absolute inset-0 w-full h-full object-cover" />}
                        </span>
                        <span className="min-w-0">
                          {i.custom && <span className="block font-bold">{i.custom.shadeName} · {i.custom.style}{i.custom.finish ? ` · ${i.custom.finish}` : ''} · Size {i.size}</span>}
                          {i.personalisation && <span className="block font-bold text-gold-700">Engraving: “{i.personalisation.brideName}”{i.personalisation.weddingDate ? ` · ${new Date(i.personalisation.weddingDate + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''} · {i.personalisation.boxColor || 'Velvet box'}</span>}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <label className="mt-3 flex items-start gap-2 text-xs font-bold text-neutral-700 cursor-pointer">
                    <input type="checkbox" checked={proofOk} onChange={(e) => setProofOk(e.target.checked)} className="mt-0.5 accent-brand-700 w-4 h-4" />
                    <span>Haan, photo, finish aur engraving spelling bilkul sahi hai — karkhana isi proof par banayega.</span>
                  </label>
                </section>
              )}

              <div className="bg-emerald-50 border border-emerald-100 rounded-2xl px-3.5 py-3 text-xs leading-relaxed text-emerald-900 flex gap-2 animate-rise" style={{ animationDelay: '200ms' }}>
                <ShieldCheck size={16} className="shrink-0 mt-0.5" />
                <span><b>Breakage guarantee:</b> glass/lac chudi delivery ke 7 din ke andar tooti to FREE replacement. Free size exchange (2-2 → 2-10) bhi included.</span>
              </div>
              {err && <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5 animate-rise" role="alert">{err}</p>}
            </div>

            <aside className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card lg:sticky lg:top-20 animate-rise" style={{ animationDelay: '100ms' }} aria-label="Order summary">
              <h2 className="font-extrabold">Order summary</h2>
              <div className="space-y-1.5 mt-2.5 max-h-56 overflow-y-auto pr-1">
                {items.map((i) => (
                  <p key={i.key} className="flex justify-between text-sm gap-2"><span className="min-w-0 truncate">{i.name} <span className="text-neutral-400">×{i.qty} · {i.size}</span></span><b className="shrink-0">{inr(i.price * i.qty)}</b></p>
                ))}
              </div>
              <div className="text-sm space-y-1.5 text-neutral-600 mt-3 border-t border-brand-100 pt-3">
                <p className="flex justify-between"><span>Subtotal</span><span>{inr(totals.subtotal)}</span></p>
                {totals.discount > 0 && <p className="flex justify-between text-emerald-700 font-semibold"><span>Promo {promoCode}</span><span>−{inr(totals.discount)}</span></p>}
                {totals.engravingFee > 0 && <p className="flex justify-between text-gold-700 font-semibold"><span>Engraving</span><span>+{inr(totals.engravingFee)}</span></p>}
                {totals.autoOffer > 0 && <p className="flex justify-between text-emerald-700 font-semibold"><span>Offer · order above ₹1,159</span><span>−{inr(totals.autoOffer)}</span></p>}
                {totals.deliveryFee === 0 && totals.subtotal < 1159 && <p className="text-[11px] text-emerald-700 font-semibold">You unlocked free delivery (above ₹559). Add {inr(1159 - totals.subtotal)} more for ₹50 off.</p>}
                <p className="flex justify-between"><span>Delivery</span><span>{totals.deliveryFee === 0 ? <b className="text-emerald-700">FREE</b> : inr(totals.deliveryFee)}</span></p>
                <p className="flex justify-between"><span>Handling</span><span>{totals.handlingFee === 0 ? <b className="text-emerald-700">FREE</b> : inr(totals.handlingFee)}</span></p>
                <p className="flex justify-between font-black text-base text-neutral-900 pt-1.5 border-t"><span>To pay ({payment})</span><span>{inr(totals.total)}</span></p>
              </div>
              <button onClick={place} disabled={placing} className="mt-4 w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-700 to-brand-600 text-white font-extrabold shadow-card hover:brightness-110 disabled:opacity-60 active:scale-[.98] transition flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                {placing ? <><Loader2 size={19} className="animate-spin" />{['Placing your order…', 'Confirming with the hub…', 'Almost done…'][step]}</> : <>Place order · {inr(totals.total)}</>}
              </button>
              {placing && <div className="h-1.5 rounded-full bg-brand-50 overflow-hidden mt-2" aria-hidden><div className="h-full bg-gradient-to-r from-gold-400 to-brand-600 transition-all duration-700" style={{ width: `${[25, 60, 100][step]}%` }} /></div>}
              <p className="text-[11px] text-center text-neutral-400 mt-2 flex items-center justify-center gap-1"><Gift size={11} /> Order ke baad receipt QR ke saath milegi</p>
              <div className="mt-4 space-y-2 border-t border-brand-100 pt-3.5 text-xs">
                <p className="flex gap-2"><Truck size={15} className="text-brand-600 shrink-0 mt-0.5" /><span><b>Arrives by {etaEnd}</b> — {location.city} · {location.eta} delivery window</span></p>
                <p className="flex gap-2"><FileText size={15} className="text-brand-600 shrink-0 mt-0.5" /><span><b>Downloadable tax invoice</b> — order ke baad order page se turant download karo.</span></p>
                <p className="flex gap-2"><ShieldCheck size={15} className="text-emerald-600 shrink-0 mt-0.5" /><span><b>7-day breakage replacement</b> glass/lac par · <b>free size exchange</b> 2-2 → 2-10</span></p>
                <p className="flex gap-2"><MapPin size={15} className="text-brand-600 shrink-0 mt-0.5" /><span>Dispatch hub: <b>{location.hub}</b> · COD ₹49,999 tak · UPI instant</span></p>
              </div>
            </aside>
          </div>
        )}
      </main>
      <ToastViewport />
    </div>
  );
}
