'use client';
import Link from 'next/link';
import { useState, type CSSProperties, type FormEvent } from 'react';
import { BadgeIndianRupee, Building2, CheckCircle2, ChevronDown, Factory, HandCoins, IndianRupee, ShieldCheck, Store, Truck, Warehouse } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import Footer from '@/components/Footer';
import ToastViewport from '@/components/ToastViewport';
import Reveal from '@/components/Reveal';
import { CATEGORIES, poolFor } from '@/data/catalog';
import { useStore } from '@/store/cartStore';
import { themeCssVars } from '@/lib/themes';
import { inr } from '@/lib/format';

const CAT_LABELS: Record<string, string> = {
  bridal: 'Bridal Sets', kade: 'Kade', kangan: 'Kangan', glass: 'Glass Bangles',
  custom: 'Lehenga-Match Custom', velvet: 'Velvet Boxes', daily: 'Daily Wear', festive: 'Festive Combos', gifting: 'Gifting',
};
const TYPES = ['Retail Shop (Dukandaar)', 'Wholesale / Godown', 'Karkhana / Manufacturer', 'Boutique / Designer'];
const CAPACITIES = ['Up to 100 pcs / month', '100–500 pcs / month', '500–2,000 pcs / month', '2,000+ pcs (bulk / godown)'];
const YEARS = ['Less than 1 year', '1–3 years', '3–10 years', '10+ years'];

interface FormState {
  businessType: string; businessName: string; ownerName: string; phone: string; whatsapp: string;
  email: string; city: string; pincode: string; gstin: string; categories: string[]; capacity: string; years: string; message: string;
}
const EMPTY: FormState = {
  businessType: TYPES[0], businessName: '', ownerName: '', phone: '', whatsapp: '', email: '', city: '',
  pincode: '', gstin: '', categories: [], capacity: CAPACITIES[1], years: YEARS[1], message: '',
};

export default function SellPage() {
  const pushToast = useStore((s) => s.pushToast);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [err, setErr] = useState('');
  const [sending, setSending] = useState(false);
  const [doneId, setDoneId] = useState('');

  const set = (patch: Partial<FormState>) => setForm((f) => ({ ...f, ...patch }));
  const toggleCat = (label: string) =>
    setForm((f) => ({ ...f, categories: f.categories.includes(label) ? f.categories.filter((c) => c !== label) : [...f.categories, label] }));

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr('');
    const phone = form.phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(phone)) return setErr('Sahi 10-digit mobile number daalo.');
    if (form.businessName.trim().length < 2 || form.ownerName.trim().length < 2) return setErr('Business/shop ka naam aur owner ka naam likho.');
    if (form.city.trim().length < 2) return setErr('City likho — pickup hub wahi se assign hoga.');
    if (form.pincode && !/^\d{6}$/.test(form.pincode)) return setErr('Pincode 6-digit hona chahiye.');
    if (form.categories.length === 0) return setErr('Kam se kam ek category chuno jismein tum deal karte ho.');
    setSending(true);
    try {
      const res = await fetch('/api/seller-applications', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...form, phone, whatsapp: form.whatsapp.replace(/\D/g, '') || phone, pincode: form.pincode.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) setErr(data.error || 'Application submit nahi hui — dobara try karo.');
      else { setDoneId(data.id); pushToast('Seller application submit ho gayi!'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    } catch { setErr('Network error — application save nahi hui. Dobara try karo.'); }
    setSending(false);
  };

  const inputCls = 'w-full border rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-brand-600';
  const labelCls = 'block text-xs font-extrabold text-neutral-600 mb-1';

  return (
    <div style={themeCssVars('all') as CSSProperties} className="min-h-screen bg-cream">
      <SiteHeader />
      <main className="pb-28 lg:pb-10">
        {/* ── Hero ── */}
        <section className="relative overflow-hidden bg-brand-950 text-white" aria-label="Sell on Khanak">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/custom/04.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover opacity-40 kenburns" />
          <div className="absolute inset-0 bg-gradient-to-b from-brand-950/70 via-brand-950/40 to-brand-950" aria-hidden />
          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-14 text-center">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-[.2em] uppercase bg-white/10 border border-white/15 backdrop-blur rounded-full px-3.5 py-1.5 animate-rise">
              <Store size={13} className="text-gold-300" /> Seller Programme · Registration Free
            </p>
            <h1 className="text-3xl sm:text-5xl font-black leading-tight mt-4 animate-rise" style={{ animationDelay: '90ms' }}>
              Tumhara stock, <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-200 via-gold-400 to-amber-300">poora Bharat</span> mein bikega.
            </h1>
            <p className="text-brand-100/90 text-sm sm:text-lg leading-relaxed mt-3 max-w-2xl mx-auto animate-rise" style={{ animationDelay: '180ms' }}>
              Dukandaar ho, godown/godam chalate ho, ya Firozabad ka karkhana — Khanak par apne aap ko list karo. Hum orders, payments aur pan-India delivery sambhalte hain; tum sirf quality stock aur sahi rate do.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mt-6 animate-rise" style={{ animationDelay: '260ms' }}>
              <span className="bg-gold-400 text-brand-950 font-black text-sm px-4 py-2.5 rounded-full flex items-center gap-1.5"><BadgeIndianRupee size={16} /> 0% commission — pehle 90 din</span>
              <span className="bg-white/10 border border-white/20 backdrop-blur font-extrabold text-sm px-4 py-2.5 rounded-full flex items-center gap-1.5"><HandCoins size={16} className="text-gold-300" /> Weekly payments</span>
              <span className="bg-white/10 border border-white/20 backdrop-blur font-extrabold text-sm px-4 py-2.5 rounded-full flex items-center gap-1.5"><Truck size={16} className="text-gold-300" /> Hub pickup — Firozabad network</span>
            </div>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-3 sm:px-6">
          {/* ── Who can join ── */}
          <Reveal>
            <h2 className="text-2xl font-black mt-8 mb-3">Kaun seller ban sakta hai?</h2>
          </Reveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {[
              { icon: <Store size={20} />, t: 'Retail Shop / Dukandaar', s: 'Apni dukaan ka bangle counter online — extra stock, kam daam par, bina extra kharcha.' },
              { icon: <Warehouse size={20} />, t: 'Wholesale / Godown', s: 'Bulk lots seedha Khanak buyers ko — boutiques aur shaadi orders tak regularly.' },
              { icon: <Factory size={20} />, t: 'Karkhana / Manufacturer', s: 'Apni bani hui chudi/kada/kangan factory rate par list karo. Shade-match custom orders bhi milenge.' },
              { icon: <Building2 size={20} />, t: 'Boutique / Designer', s: 'Apne lehenga collections ke saath matching sets jodo — customers ko complete look do.' },
            ].map((x, i) => (
              <Reveal key={x.t} delay={i * 80}>
                <article className="bg-white border border-brand-100 rounded-3xl p-4 h-full hover:shadow-card hover:-translate-y-0.5 transition-all group">
                  <span className="w-10 h-10 rounded-2xl bg-brand-50 text-brand-700 grid place-items-center group-hover:bg-brand-700 group-hover:text-gold-300 transition-colors">{x.icon}</span>
                  <h3 className="font-extrabold text-sm mt-2.5">{x.t}</h3>
                  <p className="text-xs text-neutral-500 leading-relaxed mt-1">{x.s}</p>
                </article>
              </Reveal>
            ))}
          </div>

          {/* ── Commission + steps ── */}
          <div className="grid lg:grid-cols-2 gap-2.5 mt-4">
            <Reveal>
              <section className="bg-white border border-brand-100 rounded-3xl p-5 shadow-card h-full" aria-label="Commission">
                <h2 className="font-black text-lg flex items-center gap-2"><IndianRupee size={19} className="text-brand-600" /> Commission simple rakha hai</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  <li className="flex justify-between border-b border-brand-100 pb-2"><span>Launch offer (pehle 90 din)</span><b className="text-emerald-700">0% commission</b></li>
                  <li className="flex justify-between border-b border-brand-100 pb-2"><span>Ready stock (glass, kade, kangan)</span><b>8%</b></li>
                  <li className="flex justify-between border-b border-brand-100 pb-2"><span>Bridal sets & velvet boxes</span><b>10%</b></li>
                  <li className="flex justify-between"><span>Bulk / wholesale lots</span><b>5%</b></li>
                </ul>
                <p className="text-[11px] text-neutral-400 mt-3 leading-relaxed">Koi listing fee nahi, koi monthly charge nahi. Jo bika, usi par commission — payment har Somvaar bank/UPI mein. GST invoice tumhare dwara, TDS humara zimma formula ke mutabik.</p>
              </section>
            </Reveal>
            <Reveal delay={90}>
              <section className="bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 text-white rounded-3xl p-5 shadow-card h-full" aria-label="How it works">
                <h2 className="font-black text-lg flex items-center gap-2"><ShieldCheck size={19} className="text-gold-300" /> Sirf 3 steps mein live</h2>
                <ol className="mt-3 space-y-3 text-sm">
                  <li className="flex gap-3"><span className="w-7 h-7 rounded-full bg-gold-400 text-brand-950 font-black grid place-items-center shrink-0">1</span><span><b>Neeche form bharo</b><span className="block text-brand-100/85 text-xs mt-0.5">2 minute lagega — dukaan/karkhane ki basic details.</span></span></li>
                  <li className="flex gap-3"><span className="w-7 h-7 rounded-full bg-gold-400 text-brand-950 font-black grid place-items-center shrink-0">2</span><span><b>Team verify karegi (24–48 ghante)</b><span className="block text-brand-100/85 text-xs mt-0.5">Call/WhatsApp par baat hogi, rate aur stock capacity confirm hoga.</span></span></li>
                  <li className="flex gap-3"><span className="w-7 h-7 rounded-full bg-gold-400 text-brand-950 font-black grid place-items-center shrink-0">3</span><span><b>Stock list, orders pao</b><span className="block text-brand-100/85 text-xs mt-0.5">Photos bhejo ya team shoot degi — product live, pehla order jald hi.</span></span></li>
                </ol>
              </section>
            </Reveal>
          </div>

          {/* ── Form / success ── */}
          {doneId ? (
            <section className="mt-6 bg-white border-2 border-emerald-200 rounded-3xl p-6 sm:p-8 text-center shadow-card animate-rise" aria-label="Application received">
              <CheckCircle2 size={52} className="mx-auto text-emerald-600" />
              <h2 className="text-2xl font-black mt-3">Application mil gayi! 🎉</h2>
              <p className="text-sm text-neutral-500 mt-2 max-w-md mx-auto leading-relaxed">
                Tumhara Application ID hai <b className="text-brand-700">{doneId}</b>. Hamari team <b>24–48 ghante</b> mein {form.phone ? `+91 ${form.phone.replace(/\D/g, '')}` : 'tumhare number'} par call/WhatsApp karke verify karegi. Tab tak apna best-selling stock ready rakho.
              </p>
              <div className="flex flex-wrap justify-center gap-2 mt-5">
                <a href="/shop" className="px-5 py-3 rounded-xl bg-brand-700 text-white font-extrabold text-sm hover:bg-brand-800 active:scale-95 transition">Marketplace dekho</a>
                <button onClick={() => { setDoneId(''); setForm(EMPTY); }} className="px-5 py-3 rounded-xl border-2 border-brand-200 font-extrabold text-sm text-brand-700 hover:bg-brand-50 active:scale-95 transition">Ek aur business add karo</button>
              </div>
            </section>
          ) : (
                      <>
                      <section className="mt-10" aria-label="Categories you can supply">
            <Reveal>
              <h2 className="text-xl sm:text-2xl font-black">Kin categories mein supply <span className="text-brand-700">kar sakte ho?</span></h2>
              <p className="text-sm text-neutral-500 mt-1.5 leading-relaxed max-w-2xl">Har category par Khanak buyers har hafte order karte hain. Kisi bhi card par tap karo — wahan ki live demand, designs aur retail rates dekh lo. Phir neeche registration bhar do, verification call 24–48 ghante mein aayega.</p>
            </Reveal>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              {CATEGORIES.filter((c) => c.id !== 'all').map((c, i) => (
                <Reveal key={c.id} delay={Math.min(i, 7) * 60}>
                  <Link href={`/shop?cat=${c.id}`} className="block bg-white border border-brand-100 rounded-3xl overflow-hidden shadow-card hover:shadow-pop hover:-translate-y-0.5 transition-all group" aria-label={`${c.label} — live demand dekho`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={poolFor(c.id)[0]} alt={c.label} loading="lazy" className="w-full h-28 sm:h-32 object-cover group-hover:scale-105 transition-transform duration-500" />
                    <span className="block p-3.5">
                      <span className="font-extrabold text-sm block leading-tight">{c.label}</span>
                      <span className="text-[11px] text-neutral-400 block mt-0.5">{c.sub}</span>
                      <span className="text-[11px] font-extrabold text-brand-700 block mt-1.5">Live demand dekho →</span>
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </section>

          <section className="mt-6 grid sm:grid-cols-3 gap-3" aria-label="Payouts, pickup and quality">
            <Reveal><div className="bg-white border border-brand-100 rounded-3xl p-5 shadow-card h-full">
              <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white grid place-items-center"><HandCoins size={20} /></span>
              <h3 className="font-extrabold mt-3">Weekly payout, seedha bank mein</h3>
              <p className="text-xs text-neutral-500 leading-relaxed mt-1">Har Monday pichhle hafte ki confirmed sales ka payout — koi credit-cycle jhanjhat nahi. Statement WhatsApp aur email par bhi milta hai.</p>
            </div></Reveal>
            <Reveal delay={80}><div className="bg-white border border-brand-100 rounded-3xl p-5 shadow-card h-full">
              <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-700 to-brand-500 text-white grid place-items-center"><Truck size={20} /></span>
              <h3 className="font-extrabold mt-3">Pickup tumhare sheher se</h3>
              <p className="text-xs text-neutral-500 leading-relaxed mt-1">Ready stock Firozabad hub ya nazdeeki Khanak hub par de do. Pan-India delivery, COD handling aur tracking — sab hum sambhalte hain.</p>
            </div></Reveal>
            <Reveal delay={160}><div className="bg-white border border-brand-100 rounded-3xl p-5 shadow-card h-full">
              <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-gold-500 to-gold-700 text-white grid place-items-center"><ShieldCheck size={20} /></span>
              <h3 className="font-extrabold mt-3">Quality proof, phir order</h3>
              <p className="text-xs text-neutral-500 leading-relaxed mt-1">Custom shade-match orders par pehle photo proof approve hota hai, phir making shuru. Breakage claims ke liye 7-day replacement policy seller ko cover karti hai.</p>
            </div></Reveal>
          </section>

            <section className="mt-6 bg-white border border-brand-100 rounded-3xl p-5 sm:p-7 shadow-card" aria-label="Seller registration form">
              <h2 className="text-xl font-black">Seller registration</h2>
              <p className="text-xs text-neutral-500 mt-1">Details sahi bharo — verification call isi number par aayegi. Koi fee nahi lagti.</p>
              <form onSubmit={submit} className="mt-4">
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="sl-type" className={labelCls}>Business type *</label>
                    <select id="sl-type" value={form.businessType} onChange={(e) => set({ businessType: e.target.value })} className={inputCls}>
                      {TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="sl-biz" className={labelCls}>Dukaan / Business ka naam *</label>
                    <input id="sl-biz" value={form.businessName} onChange={(e) => set({ businessName: e.target.value })} placeholder="e.g. Sharma Bangle House" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="sl-owner" className={labelCls}>Owner ka naam *</label>
                    <input id="sl-owner" value={form.ownerName} onChange={(e) => set({ ownerName: e.target.value })} placeholder="e.g. Ramesh Gupta" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="sl-phone" className={labelCls}>Mobile number *</label>
                    <input id="sl-phone" value={form.phone} onChange={(e) => set({ phone: e.target.value.replace(/[^\d\s]/g, '').slice(0, 11) })} inputMode="tel" placeholder="10-digit mobile" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="sl-wa" className={labelCls}>WhatsApp number</label>
                    <input id="sl-wa" value={form.whatsapp} onChange={(e) => set({ whatsapp: e.target.value.replace(/[^\d\s]/g, '').slice(0, 11) })} inputMode="tel" placeholder="Agar mobile se alag hai to" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="sl-email" className={labelCls}>Email (optional)</label>
                    <input id="sl-email" type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} placeholder="Invoice/agreement ke liye" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="sl-city" className={labelCls}>City *</label>
                    <input id="sl-city" value={form.city} onChange={(e) => set({ city: e.target.value })} placeholder="e.g. Firozabad, Agra, Jaipur" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="sl-pin" className={labelCls}>Pincode</label>
                    <input id="sl-pin" value={form.pincode} onChange={(e) => set({ pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })} inputMode="numeric" placeholder="6-digit" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="sl-gst" className={labelCls}>GSTIN (agar hai)</label>
                    <input id="sl-gst" value={form.gstin} onChange={(e) => set({ gstin: e.target.value.toUpperCase().slice(0, 15) })} placeholder="Optional — baad mein bhi chalega" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="sl-cap" className={labelCls}>Monthly stock capacity</label>
                    <select id="sl-cap" value={form.capacity} onChange={(e) => set({ capacity: e.target.value })} className={inputCls}>
                      {CAPACITIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="sl-yrs" className={labelCls}>Business purana kitna hai?</label>
                    <select id="sl-yrs" value={form.years} onChange={(e) => set({ years: e.target.value })} className={inputCls}>
                      {YEARS.map((y) => <option key={y}>{y}</option>)}
                    </select>
                  </div>
                </div>

                <p className={`${labelCls} mt-4`}>Kis category mein deal karte ho? *</p>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Categories">
                  {CATEGORIES.filter((c) => c.id !== 'all').map((c) => {
                    const label = CAT_LABELS[c.id] || c.id;
                    const on = form.categories.includes(label);
                    return (
                      <button key={c.id} type="button" onClick={() => toggleCat(label)} aria-pressed={on}
                        className={`px-3.5 py-2 rounded-full border-2 text-xs font-extrabold transition active:scale-95 ${on ? 'bg-brand-700 text-white border-brand-700 shadow-card' : 'bg-white border-neutral-200 hover:border-brand-300'}`}>{label}</button>
                    );
                  })}
                </div>

                <div className="mt-4">
                  <label htmlFor="sl-msg" className={labelCls}>Kuch aur batana chahte ho? (optional)</label>
                  <textarea id="sl-msg" value={form.message} onChange={(e) => set({ message: e.target.value })} rows={3} placeholder="Apne best designs, rates, ya koi khaas baat — e.g. 'Glass chudi mein 200+ shades bana sakte hain, sample ready hai.'" className={`${inputCls} resize-none`} />
                </div>

                {err && <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5 mt-3" role="alert">{err}</p>}
                <button type="submit" disabled={sending} className="mt-4 w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-brand-700 to-brand-600 text-white font-extrabold shadow-card hover:brightness-110 disabled:opacity-60 active:scale-[.98] transition flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                  {sending ? 'Application bhej rahe hain…' : <>Seller application bhejo <ChevronDown size={16} className="-rotate-90" /></>}
                </button>
                <p className="text-[11px] text-neutral-400 mt-2">Submit karne par tumhari details sirf verification ke liye use hongi. Spam calls bilkul nahi — sirf ek verification sampark.</p>
              </form>
            </section>
            </>
          )}

          {/* ── FAQ ── */}
          <Reveal>
            <h2 className="text-2xl font-black mt-10 mb-3">Sawaal? Jawab yahan hai</h2>
          </Reveal>
          <div className="space-y-2 pb-4">
            {[
              { q: 'Kya registration sach mein free hai?', a: 'Haan, bilkul free. Koi listing fee ya monthly charge nahi hai. Sirf bikne par commission kat-ta hai — pehle 90 din woh bhi 0%.' },
              { q: 'Payment kab aur kaise milega?', a: 'Har Somvaar pichhle hafte ki sales ka payment seedha tumhare bank/UPI mein. Har payment ke saath poora hisaab (order-wise) milega.' },
              { q: 'Delivery kaise hogi? Stock kahan bhejna hai?', a: 'Tum apne sheher se ready stock Firozabad hub ya apne nazdeeki Khanak hub par de sakte ho. Wahan se pan-India delivery hum sambhalte hain — tracking customer ko bhi dikhta hai.' },
              { q: 'Mere paas GST number nahi hai. Kya main list kar sakta hoon?', a: 'Ho sakta hai. Choti dukaanon ke liye bina GST bhi verification ho jata hai (PAN kaafi hai shuruaat mein). GST baad mein add kar sakte ho.' },
              { q: 'Karkhane ke liye custom shade-match orders bhi milenge?', a: 'Haan — jab customer lehenga photo se matching mangta hai, wo order approved karkhanon ko milta hai. Shade proof pehle approve hota hai, phir making shuru hoti hai.' },
            ].map((f, i) => (
              <Reveal key={f.q} delay={Math.min(i, 4) * 60}>
                <details className="group bg-white border border-brand-100 rounded-2xl px-4 py-3.5 shadow-card">
                  <summary className="font-extrabold text-sm cursor-pointer list-none flex items-center justify-between gap-2 [&::-webkit-details-marker]:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-lg">
                    {f.q}<ChevronDown size={16} className="text-brand-600 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="text-sm text-neutral-500 leading-relaxed mt-2">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>

          <p className="text-center text-xs text-neutral-400 pb-6">
            Pehle se Khanak buyer ho? <a href="/shop" className="font-bold text-brand-700 underline underline-offset-2">Shop par shopping karo</a> · Bulk sample chahiye to boutique mode bhi hai home par.
          </p>
        </div>
      </main>
      <Footer />
      <WhatsAppFloat text="Namaste Khanak! Main apna stock Khanak par bechna chahta hoon. Seller registration ke baare mein details chahiye." />
      <ToastViewport />
    </div>
  );
}
