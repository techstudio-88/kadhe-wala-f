'use client';
import Link from 'next/link';
import { useEffect, useMemo, useState, type CSSProperties, type FormEvent } from 'react';
import { BadgeIndianRupee, Building2, CheckCircle2, ChevronDown, Factory, HandCoins, IndianRupee, ShieldCheck, Store, TrendingUp, Truck, Warehouse } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import Footer from '@/components/Footer';
import ToastViewport from '@/components/ToastViewport';
import Reveal from '@/components/Reveal';
import { CATEGORIES, PRODUCTS, poolFor } from '@/data/catalog';
import { useStore } from '@/store/cartStore';
import { themeCssVars } from '@/lib/themes';
import { inr } from '@/lib/format';

const CAT_LABELS: Record<string, string> = {
  bridal: 'Bridal Sets', kade: 'Kade', kangan: 'Kangan', glass: 'Glass Bangles',
  custom: 'Lehenga-Match Custom', velvet: 'Velvet Boxes', daily: 'Daily Wear', festive: 'Festive Combos', gifting: 'Gifting',
  oxidised: 'Oxidised Silver', pearl: 'Pearl (Moti) Sets', kids: 'Kids Bangles',
};
const TYPES = ['Retail Shop', 'Wholesale / Godown', 'Karkhana / Manufacturer', 'Boutique / Designer'];
const CAPACITIES = ['Up to 100 pcs / month', '100–500 pcs / month', '500–2,000 pcs / month', '2,000+ pcs (bulk / godown)'];
const YEARS = ['Less than 1 year', '1–3 years', '3–10 years', '10+ years'];

interface FormState {
  businessType: string; businessName: string; ownerName: string; phone: string; whatsapp: string;
  email: string; city: string; pincode: string; gstin: string; categories: string[]; capacity: string; years: string; message: string; extra: string;
}
const EMPTY: FormState = {
  businessType: TYPES[0], businessName: '', ownerName: '', phone: '', whatsapp: '', email: '', city: '',
  pincode: '', gstin: '', categories: [], capacity: CAPACITIES[1], years: YEARS[1], message: '', extra: '',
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

  const [otpNeeded, setOtpNeeded] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);
  const [otpMsg, setOtpMsg] = useState('');
  const [customCat, setCustomCat] = useState('');
  const [extraCats, setExtraCats] = useState<string[]>([]);
  const [statusId, setStatusId] = useState('');
  const [statusPhone, setStatusPhone] = useState('');
  const [statusResult, setStatusResult] = useState<any>(null);
  const [statusBusy, setStatusBusy] = useState(false);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get('status');
    if (p) setStatusId(p);
  }, []);

  const demand = useMemo(() => {
    const labelToId: Record<string, string> = {};
    CATEGORIES.forEach((c) => { labelToId[CAT_LABELS[c.id] || c.label] = c.id; });
    return form.categories.map((label) => {
      const cid = labelToId[label];
      const items = cid ? PRODUCTS.filter((p) => p.category === cid) : [];
      return { label, cid, count: items.length, low: items.filter((p) => p.stock <= 25).length, reviews: items.reduce((a, p) => a + (p.reviews || 0), 0) };
    }).filter((d) => d.cid);
  }, [form.categories]);

  const doSubmit = async () => {
    setErr('');
    const phone = form.phone.replace(/\D/g, '');
    const whatsapp = form.whatsapp.replace(/\D/g, '') || phone;
    if (!/^[6-9]\d{9}$/.test(phone)) return setErr('Enter a valid 10-digit mobile number.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) return setErr('A valid business email is compulsory — agreement and payment updates are sent here.');
    if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(form.gstin.trim().toUpperCase())) return setErr('Enter a valid 15-digit GSTIN — GST verification is compulsory so only genuine businesses can register.');
    if (form.businessName.trim().length < 2 || form.ownerName.trim().length < 2) return setErr('Enter the business/shop name and owner name.');
    if (form.city.trim().length < 2) return setErr('Enter your city — the pickup hub will be assigned from there.');
    if (form.pincode && !/^\d{6}$/.test(form.pincode)) return setErr('Pincode must be 6 digits.');
    if (form.categories.length === 0) return setErr('Select at least one category you deal in.');
    setSending(true);
    try {
      const res = await fetch('/api/seller-applications', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...form, phone, whatsapp, gstin: form.gstin.trim().toUpperCase(), email: form.email.trim(), pincode: form.pincode.trim(), lang: 'en', details: { extra: form.extra || '', categoryNote: form.businessType } }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.needsOtp) { setOtpNeeded(true); setOtpMsg(''); setErr(''); }
        else setErr(data.error || 'Application could not be submitted — please try again.');
      } else { setDoneId(data.id); setOtpNeeded(false); pushToast('Seller application submitted!'); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    } catch { setErr('Network error — application was not saved. Please try again.'); }
    setSending(false);
  };

  const submit = (e: FormEvent) => { e.preventDefault(); doSubmit(); };

  const waNumber = () => form.whatsapp.replace(/\D/g, '') || form.phone.replace(/\D/g, '');

  const sendOtp = async () => {
    const ph = waNumber();
    if (!/^[6-9]\d{9}$/.test(ph)) return setOtpMsg('Enter a valid 10-digit WhatsApp number first.');
    setOtpBusy(true); setOtpMsg('');
    try {
      const r = await fetch('/api/otp/send', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: ph }) });
      const d = await r.json().catch(() => ({}));
      setOtpBusy(false);
      if (!r.ok) return setOtpMsg(d.error || 'OTP could not be sent. Please try again.');
      setOtpMsg(d.demoCode ? `Demo mode: your OTP is ${d.demoCode}.` : `OTP sent on WhatsApp to +91 ${ph}. Valid for 5 minutes.`);
    } catch { setOtpBusy(false); setOtpMsg('Network error — please try again.'); }
  };

  const verifyOtp = async () => {
    if (!/^\d{6}$/.test(otpCode)) return setOtpMsg('Enter the 6-digit OTP.');
    setOtpBusy(true); setOtpMsg('');
    try {
      const r = await fetch('/api/otp/verify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: waNumber(), code: otpCode }) });
      const d = await r.json().catch(() => ({}));
      setOtpBusy(false);
      if (!r.ok) return setOtpMsg(d.error || 'Invalid OTP.');
      setOtpNeeded(false); setOtpCode('');
      doSubmit();
    } catch { setOtpBusy(false); setOtpMsg('Network error — please try again.'); }
  };

  const checkStatus = async () => {
    const ph = statusPhone.replace(/\D/g, '');
    if (!statusId.trim() || !/^[6-9]\d{9}$/.test(ph)) { setStatusResult({ error: 'Enter your Application ID and valid 10-digit mobile number.' }); return; }
    setStatusBusy(true); setStatusResult(null);
    try {
      const r = await fetch(`/api/seller-applications?id=${encodeURIComponent(statusId.trim())}&phone=${ph}`);
      const d = await r.json().catch(() => ({}));
      setStatusResult(r.ok && d.found ? d : { error: 'No application found with this ID + mobile number.' });
    } catch { setStatusResult({ error: 'Network error — please try again.' }); }
    setStatusBusy(false);
  };

  const inputCls = 'w-full border rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-brand-600';
  const labelCls = 'block text-xs font-extrabold text-neutral-600 mb-1';

  return (
    <div style={themeCssVars('all') as CSSProperties} className="min-h-screen bg-cream">
      <SiteHeader />
      <main className="pb-32 lg:pb-10">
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
              Your stock will sell <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-200 via-gold-400 to-amber-300">across India</span>.
            </h1>
            <p className="text-brand-100/90 text-sm sm:text-lg leading-relaxed mt-3 max-w-2xl mx-auto animate-rise" style={{ animationDelay: '180ms' }}>
              Whether you run a retail shop, a wholesale godown, or a Firozabad karkhana — list yourself on Khanak. We handle orders, payments and pan-India delivery; you bring quality stock at honest rates.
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
            <h2 className="text-2xl font-black mt-8 mb-3">Who can become a seller?</h2>
          </Reveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            {[
              { icon: <Store size={20} />, t: 'Retail Shop', s: 'Put your shop bangle counter online — extra stock movement at honest rates, with zero extra cost.' },
              { icon: <Warehouse size={20} />, t: 'Wholesale / Godown', s: 'Supply bulk lots directly to Khanak buyers — boutiques and wedding orders, regularly.' },
              { icon: <Factory size={20} />, t: 'Karkhana / Manufacturer', s: 'List bangles you make at factory rates. You will also receive lehenga shade-match custom orders.' },
              { icon: <Building2 size={20} />, t: 'Boutique / Designer', s: 'Pair matching sets with your lehenga collections — give customers the complete look.' },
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
                <h2 className="font-black text-lg flex items-center gap-2"><IndianRupee size={19} className="text-brand-600" /> Simple, transparent commission</h2>
                <ul className="mt-3 space-y-2 text-sm">
                  <li className="flex justify-between border-b border-brand-100 pb-2"><span>Launch offer (first 90 days)</span><b className="text-emerald-700">0% commission</b></li>
                  <li className="flex justify-between border-b border-brand-100 pb-2"><span>Ready stock (glass, kade, kangan)</span><b>8%</b></li>
                  <li className="flex justify-between border-b border-brand-100 pb-2"><span>Bridal sets & velvet boxes</span><b>10%</b></li>
                  <li className="flex justify-between"><span>Bulk / wholesale lots</span><b>5%</b></li>
                </ul>
                <p className="text-[11px] text-neutral-400 mt-3 leading-relaxed">No listing fee, no monthly charge. Commission only on what sells — payouts every Monday to your bank/UPI. GST invoicing is yours; TDS is handled as per formula.</p>
              </section>
            </Reveal>
            <Reveal delay={90}>
              <section className="bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 text-white rounded-3xl p-5 shadow-card h-full" aria-label="How it works">
                <h2 className="font-black text-lg flex items-center gap-2"><ShieldCheck size={19} className="text-gold-300" /> Live in just 3 steps</h2>
                <ol className="mt-3 space-y-3 text-sm">
                  <li className="flex gap-3"><span className="w-7 h-7 rounded-full bg-gold-400 text-brand-950 font-black grid place-items-center shrink-0">1</span><span><b>Fill the form below</b><span className="block text-brand-100/85 text-xs mt-0.5">Takes 2 minutes — basic shop/karkhana details.</span></span></li>
                  <li className="flex gap-3"><span className="w-7 h-7 rounded-full bg-gold-400 text-brand-950 font-black grid place-items-center shrink-0">2</span><span><b>Team verification (12–48 hours)</b><span className="block text-brand-100/85 text-xs mt-0.5">We call/WhatsApp you to confirm rates and stock capacity.</span></span></li>
                  <li className="flex gap-3"><span className="w-7 h-7 rounded-full bg-gold-400 text-brand-950 font-black grid place-items-center shrink-0">3</span><span><b>List stock, receive orders</b><span className="block text-brand-100/85 text-xs mt-0.5">Send photos or our team shoots — your products go live, first order soon.</span></span></li>
                </ol>
              </section>
            </Reveal>
          </div>

          {/* ── Form / success ── */}
          {doneId ? (
            <section className="mt-6 bg-white border-2 border-emerald-200 rounded-3xl p-6 sm:p-8 text-center shadow-card animate-rise" aria-label="Application received">
              <CheckCircle2 size={52} className="mx-auto text-emerald-600" />
              <h2 className="text-2xl font-black mt-3">Application received!</h2>
              <p className="text-sm text-neutral-500 mt-2 max-w-md mx-auto leading-relaxed">
                Your Application ID is <b className="text-brand-700">{doneId}</b>. Our team will verify your GST and business details and call/WhatsApp you on {form.phone ? `+91 ${form.phone.replace(/\D/g, '')}` : 'your number'} within <b>12–48 hours</b>. An acknowledgement email has been sent to {form.email || 'your email'} — keep your best-selling stock ready meanwhile.
              </p>
              <div className="flex flex-wrap justify-center gap-2 mt-5">
                <a href="/shop" className="px-5 py-3 rounded-xl bg-brand-700 text-white font-extrabold text-sm hover:bg-brand-800 active:scale-95 transition">Go to marketplace</a>
                <a href="#seller-status" className="px-5 py-3 rounded-xl border-2 border-brand-200 font-extrabold text-sm text-brand-700 hover:bg-brand-50 active:scale-95 transition">Track my seller status</a>
                <button onClick={() => { setDoneId(''); setForm(EMPTY); setExtraCats([]); }} className="px-5 py-3 rounded-xl border-2 border-brand-200 font-extrabold text-sm text-brand-700 hover:bg-brand-50 active:scale-95 transition">Add another business</button>
              </div>
            </section>
          ) : (
                      <>
                      <section className="mt-10" aria-label="Categories you can supply">
            <Reveal>
              <h2 className="text-xl sm:text-2xl font-black">Which categories can you <span className="text-brand-700">supply?</span></h2>
              <p className="text-sm text-neutral-500 mt-1.5 leading-relaxed max-w-2xl">Khanak buyers order in every category, every week. Tap any card to see live demand, designs and retail rates. Then complete the registration below — verification happens within 12–48 hours.</p>
            </Reveal>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
              {CATEGORIES.filter((c) => c.id !== 'all').map((c, i) => (
                <Reveal key={c.id} delay={Math.min(i, 7) * 60}>
                  <Link href={`/shop?cat=${c.id}`} className="block bg-white border border-brand-100 rounded-3xl overflow-hidden shadow-card hover:shadow-pop hover:-translate-y-0.5 transition-all group" aria-label={`${c.label} — see live demand`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={poolFor(c.id)[0]} alt={c.label} loading="lazy" className="w-full h-28 sm:h-32 object-cover group-hover:scale-105 transition-transform duration-500" />
                    <span className="block p-3.5">
                      <span className="font-extrabold text-sm block leading-tight">{c.label}</span>
                      <span className="text-[11px] text-neutral-400 block mt-0.5">{c.sub}</span>
                      <span className="text-[11px] font-extrabold text-brand-700 block mt-1.5">See live demand →</span>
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
              <p className="text-xs text-neutral-500 leading-relaxed mt-1">Payout every Monday for last week's confirmed sales — no credit-cycle delays. Statements also arrive on WhatsApp and email.</p>
            </div></Reveal>
            <Reveal delay={80}><div className="bg-white border border-brand-100 rounded-3xl p-5 shadow-card h-full">
              <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-700 to-brand-500 text-white grid place-items-center"><Truck size={20} /></span>
              <h3 className="font-extrabold mt-3">Pickup from your city</h3>
              <p className="text-xs text-neutral-500 leading-relaxed mt-1">Hand over ready stock at the Firozabad hub or your nearest Khanak hub. Pan-India delivery, COD handling and tracking — we manage it all.</p>
            </div></Reveal>
            <Reveal delay={160}><div className="bg-white border border-brand-100 rounded-3xl p-5 shadow-card h-full">
              <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-gold-500 to-gold-700 text-white grid place-items-center"><ShieldCheck size={20} /></span>
              <h3 className="font-extrabold mt-3">Quality proof, then order</h3>
              <p className="text-xs text-neutral-500 leading-relaxed mt-1">On custom shade-match orders, a photo proof is approved first, then making begins. The 7-day breakage replacement policy also covers sellers.</p>
            </div></Reveal>
          </section>

            <section className="mt-6 bg-white border border-brand-100 rounded-3xl p-5 sm:p-7 shadow-card" aria-label="Seller registration form">
              <h2 className="text-xl font-black">Seller registration</h2>
              <p className="text-xs text-neutral-500 mt-1">Fill accurate details — the verification call comes on this number. Email and GSTIN are compulsory. No fee is charged.</p>
              <form onSubmit={submit} className="mt-4">
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="sl-type" className={labelCls}>Business type *</label>
                    <select id="sl-type" value={form.businessType} onChange={(e) => set({ businessType: e.target.value })} className={inputCls}>
                      {TYPES.map((t) => <option key={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="sl-biz" className={labelCls}>Shop / Business name *</label>
                    <input id="sl-biz" value={form.businessName} onChange={(e) => set({ businessName: e.target.value })} placeholder="e.g. Sharma Bangle House" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="sl-owner" className={labelCls}>Owner name *</label>
                    <input id="sl-owner" value={form.ownerName} onChange={(e) => set({ ownerName: e.target.value })} placeholder="e.g. Ramesh Gupta" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="sl-phone" className={labelCls}>Mobile number *</label>
                    <input id="sl-phone" value={form.phone} onChange={(e) => set({ phone: e.target.value.replace(/[^\d\s]/g, '').slice(0, 11) })} inputMode="tel" placeholder="10-digit mobile" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="sl-wa" className={labelCls}>WhatsApp number</label>
                    <input id="sl-wa" value={form.whatsapp} onChange={(e) => set({ whatsapp: e.target.value.replace(/[^\d\s]/g, '').slice(0, 11) })} inputMode="tel" placeholder="Only if different from mobile" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="sl-email" className={labelCls}>Business email *</label>
                    <input id="sl-email" type="email" value={form.email} onChange={(e) => set({ email: e.target.value })} placeholder="Agreement & payment updates come here" className={inputCls} />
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
                    <label htmlFor="sl-gst" className={labelCls}>GSTIN *</label>
                    <input id="sl-gst" value={form.gstin} onChange={(e) => set({ gstin: e.target.value.toUpperCase().slice(0, 15) })} placeholder="15-digit GSTIN — compulsory for verification" className={inputCls} />
                  </div>
                  <div>
                    <label htmlFor="sl-cap" className={labelCls}>Monthly stock capacity</label>
                    <select id="sl-cap" value={form.capacity} onChange={(e) => set({ capacity: e.target.value })} className={inputCls}>
                      {CAPACITIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="sl-yrs" className={labelCls}>How long has the business been running?</label>
                    <select id="sl-yrs" value={form.years} onChange={(e) => set({ years: e.target.value })} className={inputCls}>
                      {YEARS.map((y) => <option key={y}>{y}</option>)}
                    </select>
                  </div>
                </div>

                <p className={`${labelCls} mt-4`}>Which categories do you deal in? *</p>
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

                <div className="flex gap-2 mt-2.5 max-w-md">
                  <input value={customCat} onChange={(e) => setCustomCat(e.target.value)} placeholder="Your own category — e.g. Lac Bangles" aria-label="Custom category" className={inputCls} />
                  <button type="button" onClick={() => { const v = customCat.trim(); if (v.length < 2) return; if (!form.categories.includes(v)) toggleCat(v); setExtraCats((x) => x.includes(v) ? x : [...x, v]); setCustomCat(''); }} className="px-4 py-2.5 rounded-xl border-2 border-brand-600 text-brand-700 text-xs font-extrabold shrink-0 hover:bg-brand-50">+ Add</button>
                </div>
                {extraCats.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {extraCats.map((label) => {
                      const on = form.categories.includes(label);
                      return <button key={label} type="button" onClick={() => toggleCat(label)} aria-pressed={on} className={`px-3.5 py-2 rounded-full border-2 text-xs font-extrabold transition active:scale-95 ${on ? 'bg-brand-700 text-white border-brand-700 shadow-card' : 'bg-white border-neutral-200 hover:border-brand-300'}`}>{label}</button>;
                    })}
                  </div>
                )}
                {demand.length > 0 && (
                  <div className="mt-4 bg-brand-50 border border-brand-100 rounded-2xl p-4" aria-label="Live demand for your categories">
                    <p className="text-sm font-extrabold flex items-center gap-1.5"><TrendingUp size={16} className="text-brand-700" /> Live demand in your selected categories</p>
                    <p className="text-[11px] text-neutral-500 mt-0.5">From today's live marketplace — categories running low need suppliers like you.</p>
                    <div className="grid sm:grid-cols-2 gap-2 mt-3">
                      {demand.map((d) => (
                        <div key={d.label} className="bg-white border border-brand-100 rounded-xl px-3 py-2.5">
                          <p className="flex justify-between text-xs font-extrabold"><span>{d.label}</span><span className="text-brand-700">{d.count} designs live</span></p>
                          <p className="text-[11px] text-neutral-500 mt-0.5">{d.low} designs running low · {d.reviews.toLocaleString('en-IN')} buyer reviews — strong, steady demand</p>
                          <div className="h-1.5 bg-neutral-100 rounded-full mt-1.5 overflow-hidden"><div className="h-full bg-gradient-to-r from-brand-600 to-gold-400 rounded-full" style={{ width: `${Math.min(96, 30 + d.low * 12 + Math.min(24, d.reviews / 400))}%` }} /></div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {(form.businessType.includes('Manufacturer') || form.businessType.includes('Karkhana')) && (
                  <div className="mt-3 max-w-md">
                    <label htmlFor="sl-extra" className={labelCls}>Making time for custom orders</label>
                    <select id="sl-extra" value={form.extra} onChange={(e) => set({ extra: e.target.value })} className={inputCls}>
                      <option value="">Select making time</option>
                      <option>Ready stock — dispatch in 1–2 days</option>
                      <option>Made to order — 3–5 days</option>
                      <option>Made to order — 5–7 days</option>
                    </select>
                  </div>
                )}
                {form.businessType.includes('Boutique') && (
                  <div className="mt-3 max-w-md">
                    <label htmlFor="sl-extra2" className={labelCls}>Store location & customer base</label>
                    <input id="sl-extra2" value={form.extra} onChange={(e) => set({ extra: e.target.value })} placeholder="e.g. Main market, Jaipur — wedding orders mostly" className={inputCls} />
                  </div>
                )}
                <div className="mt-4">
                  <label htmlFor="sl-msg" className={labelCls}>Anything else we should know? (optional)</label>
                  <textarea id="sl-msg" value={form.message} onChange={(e) => set({ message: e.target.value })} rows={3} placeholder="Your best designs, rates, or anything special — e.g. '200+ glass shades ready, samples available.'" className={`${inputCls} resize-none`} />
                </div>

                {err && <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5 mt-3" role="alert">{err}</p>}
                {otpNeeded && (
                  <div className="mt-4 border-2 border-brand-200 bg-brand-50 rounded-2xl p-4 animate-rise" role="alert">
                    <p className="flex items-center gap-1.5 text-sm font-extrabold text-neutral-800"><ShieldCheck size={16} className="text-brand-700" /> Verify your WhatsApp number</p>
                    <p className="text-xs text-neutral-500 mt-1">Enter the 6-digit OTP sent on WhatsApp to <b>+91 {waNumber()}</b> to complete your application — this keeps only genuine sellers on Khanak.</p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <input value={otpCode} onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit OTP" aria-label="OTP code" className="flex-1 min-w-[140px] border rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-brand-600 tracking-widest" />
                      <button type="button" onClick={verifyOtp} disabled={otpBusy} className="px-4 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-extrabold disabled:opacity-60">{otpBusy ? 'Verifying…' : 'Verify & submit'}</button>
                      <button type="button" onClick={sendOtp} disabled={otpBusy} className="px-3 py-2.5 text-xs font-extrabold text-brand-700 underline underline-offset-2">Resend OTP</button>
                    </div>
                    {otpMsg && <p className="text-xs font-bold text-brand-700 mt-2" role="status">{otpMsg}</p>}
                  </div>
                )}
                <button type="submit" disabled={sending} className="mt-4 w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-brand-700 to-brand-600 text-white font-extrabold shadow-card hover:brightness-110 disabled:opacity-60 active:scale-[.98] transition flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                  {sending ? 'Sending application…' : <>Submit seller application <ChevronDown size={16} className="-rotate-90" /></>}
                </button>
                <p className="text-[11px] text-neutral-400 mt-2">On submit, your details are used only for verification. No spam calls — just one verification contact.</p>
              </form>
            </section>
            </>
          )}

          {/* ── Seller status tracker ── */}
          <section id="seller-status" className="mt-8 bg-white border border-brand-100 rounded-3xl p-5 shadow-card scroll-mt-24" aria-label="Seller application status">
            <h2 className="font-black text-lg">Track your seller application</h2>
            <p className="text-xs text-neutral-500 mt-1">Enter your Application ID (from the acknowledgement email) and your registered mobile number. Approved sellers receive dashboard and business details automatically by email — no manual chasing needed.</p>
            <div className="flex flex-col sm:flex-row gap-2 mt-3 max-w-xl">
              <input value={statusId} onChange={(e) => setStatusId(e.target.value)} placeholder="Application ID" aria-label="Application ID" className={inputCls} />
              <input value={statusPhone} onChange={(e) => setStatusPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" placeholder="10-digit mobile" aria-label="Registered mobile number" className={inputCls} />
              <button type="button" onClick={checkStatus} disabled={statusBusy} className="px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-extrabold hover:bg-brand-800 disabled:opacity-60 shrink-0">{statusBusy ? 'Checking…' : 'Check status'}</button>
            </div>
            {statusResult && (
              <div className={`mt-3 rounded-2xl border p-4 text-sm animate-rise ${statusResult.error ? 'bg-red-50 border-red-100 text-red-700' : 'bg-brand-50 border-brand-100'}`} role="status">
                {statusResult.error ? <p className="font-bold">{statusResult.error}</p> : (
                  <div className="space-y-1">
                    <p className="flex flex-wrap items-center gap-2"><b>{statusResult.businessName}</b>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${statusResult.status === 'APPROVED' ? 'bg-emerald-600 text-white' : statusResult.status === 'REJECTED' ? 'bg-red-600 text-white' : 'bg-amber-400 text-brand-950'}`}>{statusResult.status}</span>
                    </p>
                    <p className="text-xs text-neutral-600">{statusResult.businessType} · {(statusResult.categories || []).join(', ')} · {statusResult.city}</p>
                    <p className="text-xs text-neutral-500">{statusResult.status === 'APPROVED' ? 'Approved — your dashboard and business details have been emailed to you.' : statusResult.status === 'REJECTED' ? 'Not approved. For details, WhatsApp us on 8859985492.' : 'Verification in progress — our team checks GST and business details within 12–48 hours. You will be emailed and messaged on WhatsApp at every step.'}</p>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* ── FAQ ── */}
          <Reveal>
            <h2 className="text-2xl font-black mt-10 mb-3">Questions? Answers here</h2>
          </Reveal>
          <div className="space-y-2 pb-4">
            {[
              { q: 'Is registration really free?', a: 'Yes, completely free. No listing fee or monthly charge. Commission applies only on what sells — and for the first 90 days even that is 0%.' },
              { q: 'When and how will I get paid?', a: 'Every Monday, payment for last week\'s sales goes straight to your bank/UPI with a complete order-wise statement.' },
              { q: 'How does delivery work? Where do I send stock?', a: 'Hand over ready stock from your city at the Firozabad hub or your nearest Khanak hub. From there we handle pan-India delivery — tracking is visible to the customer too.' },
              { q: 'I don\'t have a GST number. Can I still list?', a: 'GSTIN is compulsory for seller verification on Khanak, so only registered businesses can complete onboarding. If you are in the process of getting your GST, apply once it is issued.' },
              { q: 'Will karkhanas get custom shade-match orders?', a: 'Yes — when a customer orders a lehenga-photo match, that order goes to approved karkhanas. The shade proof is approved first, then making begins.' },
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
            Already a Khanak buyer? <a href="/shop" className="font-bold text-brand-700 underline underline-offset-2">Shop now</a> · Need bulk samples? Boutique mode is on the home page.
          </p>
        </div>
      </main>
      <Footer />
      <WhatsAppFloat text="Namaste Khanak! Main apna stock Khanak par bechna chahta hoon. Seller registration ke baare mein details chahiye." />
      <ToastViewport />
    </div>
  );
}
