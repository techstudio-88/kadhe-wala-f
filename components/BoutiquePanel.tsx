'use client';
import { useMemo, useState } from 'react';
import { BadgeIndianRupee, Calculator, CheckCircle2, Copy, Download, Factory, MessageCircle, Package, Send, Store, TrendingUp } from 'lucide-react';
import { SAMPLE_PACKS } from '@/data/catalog';
import { useStore } from '@/store/cartStore';
import { inr } from '@/lib/format';
import BangleArt from './BangleArt';

export default function BoutiquePanel({ onCartOpen }: { onCartOpen: () => void }) {
  const addItem = useStore((s) => s.addItem);
  const [boxes, setBoxes] = useState(100);
  const [boutique, setBoutique] = useState(''); const [owner, setOwner] = useState(''); const [city, setCity] = useState('Moradabad');
  const [interest, setInterest] = useState(SAMPLE_PACKS[0].name); const [qty, setQty] = useState('100');
  const [phone, setPhone] = useState('');
  const [err, setErr] = useState(''); const [sent, setSent] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  const inquiryText = (ref?: string) =>
    `Namaste Khanak Karkhana! Main ${owner.trim() || boutique.trim() || 'boutique owner'} (${boutique.trim() || 'meri boutique'}, ${city}) bol raha/rahi hoon.\n` +
    `Interest: ${interest} | Quantity: ${qty || '100'} sets | Mobile: ${phone || '-'}${ref ? ` | Ref: ${ref}` : ''}\n` +
    `I need a sample quote + batch photos. Thank you!`;
  const whatsappHref = (ref?: string) => `https://api.whatsapp.com/send?text=${encodeURIComponent(inquiryText(ref))}`;
  const copyInquiry = async () => {
    try { await navigator.clipboard.writeText(inquiryText(sent || undefined)); } catch {
      const ta = document.createElement('textarea'); ta.value = inquiryText(sent || undefined); document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove();
    }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };
  const downloadInquiry = () => {
    const blob = new Blob([inquiryText(sent || undefined)], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `khanak-inquiry-${boutique.trim().replace(/\s+/g, '-').toLowerCase() || 'boutique'}.txt`; a.click();
    URL.revokeObjectURL(url);
  };

  const econ = useMemo(() => {
    const unit = boxes >= 500 ? 62 : boxes >= 200 ? 74 : boxes >= 100 ? 89 : boxes >= 25 ? 109 : 129;
    const retail = 249;
    const totalCost = unit * boxes;
    const totalRetail = retail * boxes;
    return { unit, retail, totalCost, totalRetail, margin: totalRetail - totalCost, marginPct: Math.round(((retail - unit) / retail) * 100) };
  }, [boxes]);

  const submit = async () => {
    setErr('');
    if (boutique.trim().length < 2) return setErr('Enter your boutique / store name.');
    if (!/^[6-9]\d{9}$/.test(phone.replace(/\s/g, ''))) return setErr('Enter a valid 10-digit mobile so the karkhana can call you back.');
    setBusy(true);
    const payload = { boutique: boutique.trim(), owner: owner.trim(), phone: phone.replace(/\s/g, ''), city, interest, quantity: Number(qty) || 0, createdAt: Date.now() };
    let ref = 'SMP' + Date.now().toString(36).toUpperCase().slice(-6);
    try {
      const res = await fetch('/api/samples', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
      const data = await res.json(); if (data.ref) ref = data.ref;
    } catch { /* keep local ref */ }
    setBusy(false); setSent(ref);
  };

  return (
    <section className="space-y-5 animate-rise">
      <div className="bg-gradient-to-r from-brand-950 via-brand-900 to-brand-800 text-white rounded-3xl p-5 sm:p-7 relative overflow-hidden">
        <Factory size={150} className="absolute -right-4 -bottom-6 text-white/5 rotate-12" aria-hidden />
        <p className="text-[11px] font-extrabold tracking-[.2em] text-gold-300 uppercase flex items-center gap-1.5"><Store size={13} /> Boutique · Reseller · B2B Mode</p>
        <h2 className="text-2xl sm:text-3xl font-black mt-1.5">Order samples straight from the Firozabad karkhana</h2>
        <p className="text-sm text-brand-100 mt-1.5 max-w-2xl">No middlemen. Sample boxes dispatch in 48 hours with GST invoice, and bulk lots ship direct from the bhatti line when your counter sells through.</p>
        <div className="flex flex-wrap gap-2 mt-4 text-[11px] font-bold">
          <span className="bg-white/10 rounded-full px-3 py-1.5">GST invoice on every lot</span>
          <span className="bg-white/10 rounded-full px-3 py-1.5">Mixed sizes 2-2 → 2-10</span>
          <span className="bg-white/10 rounded-full px-3 py-1.5">COD for verified boutiques</span>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-extrabold mb-2.5">Sample packs & karkhana lots</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
          {SAMPLE_PACKS.map((pack) => (
            <article key={pack.id} className="bg-white rounded-2xl border border-brand-100 shadow-card overflow-hidden flex flex-col hover:shadow-pop transition">
              <div className="aspect-[4/3] relative" style={{ background: pack.colors[2] + '2e' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={pack.image} alt={pack.name} loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                <span className="absolute top-2 left-2 bg-white/95 text-brand-800 text-[10px] font-extrabold px-2 py-1 rounded-md shadow">{pack.etaLabel}</span>
              </div>
              <div className="p-3 flex flex-col gap-1 flex-1">
                <h4 className="text-sm font-extrabold leading-snug">{pack.name}</h4>
                <p className="text-xs text-neutral-500">{pack.contents}</p>
                <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1"><TrendingUp size={12} /> {pack.marginNote}</p>
                <p className="text-[11px] text-neutral-400">MOQ: {pack.moq}</p>
                <div className="mt-auto pt-2 flex items-end justify-between gap-2">
                  <span><span className="font-extrabold">{inr(pack.price)}</span> <s className="text-[11px] text-neutral-400">{inr(pack.mrp)}</s></span>
                  <button onClick={() => { addItem({ productId: pack.id, name: pack.name, pack: pack.contents, price: pack.price, mrp: pack.mrp, size: '2-4', etaLabel: pack.etaLabel, instant: false, art: pack.art, colors: pack.colors }); onCartOpen(); }}
                    className="px-3.5 py-2 rounded-lg bg-brand-700 text-white text-xs font-extrabold hover:bg-brand-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">Order sample</button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <section className="bg-white border border-brand-100 rounded-3xl p-5 shadow-card" aria-label="Unit versus box economics calculator">
          <h3 className="font-extrabold flex items-center gap-2"><Calculator size={18} className="text-brand-700" /> Unit vs box economics</h3>
          <p className="text-xs text-neutral-500 mt-1">Drag your monthly volume — watch the karkhana unit price drop. Retail benchmark ₹249/set.</p>
          <label htmlFor="vol" className="block text-sm font-bold mt-4">Monthly volume: <span className="text-brand-700">{boxes} sets</span></label>
          <input id="vol" type="range" min={10} max={1000} step={10} value={boxes} onChange={(e) => setBoxes(Number(e.target.value))} className="w-full accent-brand-700 mt-1.5" />
          <div className="grid grid-cols-3 gap-2 mt-4 text-center">
            <div className="bg-brand-50 rounded-2xl p-3"><p className="text-[11px] font-bold text-neutral-500">UNIT PRICE</p><p className="font-black text-lg text-brand-800">{inr(econ.unit)}</p></div>
            <div className="bg-cream rounded-2xl p-3 border border-gold-100"><p className="text-[11px] font-bold text-neutral-500">YOU PAY (BOX)</p><p className="font-black text-lg">{inr(econ.totalCost)}</p></div>
            <div className="bg-emerald-50 rounded-2xl p-3"><p className="text-[11px] font-bold text-neutral-500">RETAIL RETURN</p><p className="font-black text-lg text-emerald-700">{inr(econ.totalRetail)}</p></div>
          </div>
          <div className="mt-3 overflow-hidden rounded-2xl border border-brand-100">
            <table className="w-full text-sm">
              <thead><tr className="bg-brand-900 text-white text-left"><th className="px-3 py-2 font-bold">Per set</th><th className="px-3 py-2 font-bold text-right">Karkhana</th><th className="px-3 py-2 font-bold text-right">Your counter</th></tr></thead>
              <tbody>
                <tr className="border-t"><td className="px-3 py-2">Cost price</td><td className="px-3 py-2 text-right font-bold">{inr(econ.unit)}</td><td className="px-3 py-2 text-right">—</td></tr>
                <tr className="border-t bg-brand-50/60"><td className="px-3 py-2">Selling price</td><td className="px-3 py-2 text-right">—</td><td className="px-3 py-2 text-right font-bold">{inr(econ.retail)}</td></tr>
                <tr className="border-t"><td className="px-3 py-2 flex items-center gap-1"><BadgeIndianRupee size={14} className="text-emerald-600" /> Margin</td><td className="px-3 py-2 text-right font-extrabold text-emerald-700" colSpan={2}>{inr(econ.margin)} ({econ.marginPct}%) at {boxes} sets</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-neutral-400 mt-2">Breaks even selling roughly 1 in every 3 sets — the rest is your margin. Prices ex-Firozabad, transport extra at actuals.</p>
        </section>

        <section className="bg-white border border-brand-100 rounded-3xl p-5 shadow-card" aria-label="Bulk inquiry and sample request form">
          <h3 className="font-extrabold flex items-center gap-2"><Package size={18} className="text-brand-700" /> Bulk inquiry / sample request</h3>
          {sent ? (
            <div className="mt-4 text-center py-6 animate-rise">
              <CheckCircle2 size={44} className="mx-auto text-emerald-600" />
              <p className="font-extrabold mt-2">Request received!</p>
              <p className="text-sm text-neutral-500 mt-1">Reference <b className="text-brand-800">{sent}</b> · The karkhana sales desk will call {phone} within one working day with batch photos & GST quote.</p>
              <a href={whatsappHref(sent)} target="_blank" rel="noreferrer" className="mt-3 mx-auto flex w-fit items-center gap-2 px-4 py-2.5 rounded-xl bg-[#128C4B] text-white text-sm font-extrabold hover:bg-[#0e7a3f] active:scale-95 transition"><MessageCircle size={16} /> Send this inquiry on WhatsApp (with ref)</a>
              <br /><button onClick={() => setSent(null)} className="mt-2 text-sm font-bold text-brand-700 underline">Send another inquiry</button>
            </div>
          ) : (
            <div className="space-y-2.5 mt-3">
              <div className="grid sm:grid-cols-2 gap-2.5">
                <input value={boutique} onChange={(e) => setBoutique(e.target.value)} placeholder="Boutique / store name *" aria-label="Boutique name" className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
                <input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Owner name" aria-label="Owner name" className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
                <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, '').slice(0, 11))} placeholder="Mobile (10-digit) *" inputMode="tel" aria-label="Mobile number" className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
                <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="City" aria-label="City" className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
              </div>
              <select value={interest} onChange={(e) => setInterest(e.target.value)} aria-label="I'm interested in" className="w-full border rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-brand-600">
                {SAMPLE_PACKS.map((p) => <option key={p.id}>{p.name}</option>)}
                <option>Full karkhana bulk lot (custom)</option>
              </select>
              <div>
                <label htmlFor="bqty" className="text-sm font-bold">Estimated quantity (sets)</label>
                <input id="bqty" type="number" min={1} value={qty} onChange={(e) => setQty(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
              </div>
              {err && <p className="text-xs font-bold text-red-600" role="alert">{err}</p>}
              <button onClick={submit} disabled={busy} className="w-full py-3 rounded-xl bg-brand-700 text-white font-extrabold hover:bg-brand-800 disabled:opacity-60 flex items-center justify-center gap-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                <Send size={16} /> {busy ? 'Sending to karkhana…' : 'Request callback & sample quote'}
              </button>
              <div className="grid grid-cols-2 gap-2">
                <a href={whatsappHref()} target="_blank" rel="noreferrer" className="py-2.5 rounded-xl bg-[#128C4B] hover:bg-[#0e7a3f] text-white text-sm font-extrabold flex items-center justify-center gap-1.5 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500">
                  <MessageCircle size={16} /> WhatsApp inquiry
                </a>
                <button type="button" onClick={copyInquiry} className="py-2.5 rounded-xl bg-white border-2 border-brand-600 text-brand-700 text-sm font-extrabold flex items-center justify-center gap-1.5 hover:bg-brand-50 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                  <Copy size={15} /> {copied ? 'Copied ✓' : 'Copy inquiry'}
                </button>
              </div>
              <button type="button" onClick={downloadInquiry} className="w-full text-xs font-bold text-neutral-500 hover:text-brand-700 flex items-center justify-center gap-1.5 py-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-lg">
                <Download size={13} /> Download inquiry (.txt) — CA/Tally record ke liye
              </button>
              <p className="text-[11px] text-neutral-400 text-center">Verified boutiques get COD + 7-day counter-exchange on breakage.</p>
            </div>
          )}
        </section>

      </div>

      <div className="grid lg:grid-cols-2 gap-4 mt-4">
        <section className="bg-white border border-brand-100 rounded-3xl p-5 shadow-card overflow-hidden" aria-label="MOQ pricing tiers">
          <h3 className="font-extrabold flex items-center gap-2"><BadgeIndianRupee size={18} className="text-brand-700" /> MOQ tiers — per-piece karkhana rates</h3>
          <p className="text-xs text-neutral-500 mt-1">Higher volume, lower per-piece rate. Highlighted row = your calculator selection ({boxes} sets).</p>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-brand-100">
            <table className="w-full text-sm min-w-[420px]">
              <thead><tr className="bg-brand-900 text-white text-left"><th className="px-3 py-2">Tier (sets)</th><th className="px-3 py-2 text-right">Per-piece</th><th className="px-3 py-2 text-right">Margin/set*</th><th className="px-3 py-2 text-right">Dispatch</th></tr></thead>
              <tbody>
                {[
                  { tier: '10–49', unit: 129, dispatch: '48 hrs (sample)' },
                  { tier: '50–99', unit: 109, dispatch: '48 hrs' },
                  { tier: '100–199', unit: 89, dispatch: '3–4 days' },
                  { tier: '200–499', unit: 74, dispatch: '5–7 days' },
                  { tier: '500+', unit: 62, dispatch: '7–10 days (bulk lot)' },
                ].map((r) => {
                  const [lo, hi] = r.tier.replace('+', '').split('–').map(Number);
                  const active = boxes >= lo && (r.tier.endsWith('+') || boxes <= hi);
                  return (
                    <tr key={r.tier} className={`border-t ${active ? 'bg-gold-50 font-bold text-brand-900' : ''}`}>
                      <td className="px-3 py-2">{r.tier} sets {active && <span className="text-[10px] font-extrabold bg-brand-700 text-white rounded-md px-1.5 py-0.5 ml-1">YOU</span>}</td>
                      <td className="px-3 py-2 text-right">{inr(r.unit)}</td>
                      <td className="px-3 py-2 text-right text-emerald-700 font-bold">{inr(249 - r.unit)}</td>
                      <td className="px-3 py-2 text-right">{r.dispatch}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-neutral-400 mt-2">*Retail benchmark ₹249/set. Mixed sizes 2-2 se 2-10 tak ek hi lot mein chalenge.</p>
        </section>

        <section className="bg-white border border-brand-100 rounded-3xl p-5 shadow-card overflow-hidden" aria-label="Sample pack pricing versus per-piece rates">
          <h3 className="font-extrabold flex items-center gap-2"><Package size={18} className="text-brand-700" /> Sample pack vs per-piece rates</h3>
          <p className="text-xs text-neutral-500 mt-1">Sample packs pehle counter test karne ke liye hain — per-piece rate unki MRP ke mukable kitna sasta hai:</p>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-brand-100">
            <table className="w-full text-sm min-w-[440px]">
              <thead><tr className="bg-brand-900 text-white text-left"><th className="px-3 py-2">Pack</th><th className="px-3 py-2 text-right">Pack price</th><th className="px-3 py-2 text-right">Per-piece</th><th className="px-3 py-2 text-right">MRP/pc</th><th className="px-3 py-2 text-right">Saving</th></tr></thead>
              <tbody>
                {[
                  { name: 'Starter Sample Box', price: 999, pieces: 12, unit: 'set', mrpPc: 166 },
                  { name: 'Bridal Trial Kit', price: 2499, pieces: 8, unit: 'pc', mrpPc: 562 },
                  { name: 'Glass Chudi Tray', price: 3499, pieces: 144, unit: 'pc', mrpPc: 42 },
                  { name: 'Bulk Kada Lot (100 pairs)', price: 18999, pieces: 100, unit: 'pair', mrpPc: 330 },
                ].map((r) => (
                  <tr key={r.name} className="border-t">
                    <td className="px-3 py-2 font-semibold">{r.name}<span className="block text-[11px] text-neutral-400 font-normal">{r.pieces} {r.unit}s</span></td>
                    <td className="px-3 py-2 text-right font-bold">{inr(r.price)}</td>
                    <td className="px-3 py-2 text-right">{inr(r.price / r.pieces)}/{r.unit}</td>
                    <td className="px-3 py-2 text-right text-neutral-500"><s>{inr(r.mrpPc)}</s></td>
                    <td className="px-3 py-2 text-right text-emerald-700 font-extrabold">{Math.round((1 - (r.price / r.pieces) / r.mrpPc) * 100)}% off</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-neutral-400 mt-2">Counter par bikne ke baad bulk tier (₹62–89/piece) par switch karo — sample test ka kharcha pehle bulk lot mein adjust bhi ho jata hai.</p>
        </section>
      </div>
    </section>
  );
}
