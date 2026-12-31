'use client';
import Link from 'next/link';
import { useEffect, useState, type CSSProperties } from 'react';
import { Camera, CheckCircle2, ClipboardList, Sparkles } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import ShadeMatchModal from '@/components/ShadeMatchModal';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import ToastViewport from '@/components/ToastViewport';
import Reveal from '@/components/Reveal';
import { IMAGE_POOL } from '@/data/catalog';
import { useStore } from '@/store/cartStore';
import { themeCssVars } from '@/lib/themes';
import { inr } from '@/lib/format';

interface MatchReq { id: string; shadeName: string; shadeCss?: string; style: string; finish?: string; size?: string; status: string; createdAt: number }

export default function AiMatchPage() {
  const [open, setOpen] = useState(false);
  const [requests, setRequests] = useState<MatchReq[]>([]);
  const pushToast = useStore((s) => s.pushToast);

  const load = () => {
    fetch('/api/match-requests').then((r) => r.json()).then((d) => setRequests(Array.isArray(d.requests) ? d.requests : [])).catch(() => {});
  };
  useEffect(load, []);

  return (
    <div style={themeCssVars('custom') as CSSProperties} className="min-h-screen bg-cream">
      <SiteHeader />
      <main className="max-w-6xl mx-auto px-3 sm:px-4 py-5 pb-24">
        <Reveal>
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-950 via-brand-800 to-fuchsia-800 text-white p-5 sm:p-8 shadow-card">
            <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full border-[14px] border-gold-300/25 animate-floaty" aria-hidden />
            <p className="text-[11px] font-extrabold tracking-[.2em] uppercase text-gold-300 flex items-center gap-1.5"><Sparkles size={13} /> AI Match Engine · Lehenga Shade-Match</p>
            <h1 className="text-3xl sm:text-4xl font-black mt-1.5 leading-tight">Photo bhejo, exact-shade bangles pao.</h1>
            <p className="text-sm text-brand-100 mt-2 max-w-xl leading-relaxed">Engine tumhari outfit photo ke dominant shades nikalta hai (photo device se bahar nahi jaati), catalogue se closest matches rank karta hai, phir finish choose karke Firozabad karkhana mein 3–5 din mein banvata hai. Har request admin panel mein review hoti hai.</p>
            <button onClick={() => setOpen(true)} className="relative mt-4 inline-flex items-center gap-2 px-5 py-3.5 rounded-xl bg-gold-400 hover:bg-gold-300 text-brand-950 font-black shadow-pop active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
              <Camera size={18} /> Abhi shade-match karo
            </button>
          </section>
        </Reveal>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-2 mt-3" aria-label="Outfit inspiration gallery">
          {IMAGE_POOL.custom.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt={`Outfit inspiration ${i + 1}`} loading="lazy" onClick={() => setOpen(true)}
              className="w-full aspect-[3/4] object-cover rounded-2xl border border-brand-100 shadow-card cursor-pointer hover:scale-[1.04] hover:-rotate-1 transition-transform duration-300 animate-rise" style={{ animationDelay: `${i * 70}ms` }} />
          ))}
        </div>
        <p className="text-[11px] text-neutral-400 mt-1.5 text-center">Kisi bhi photo par tap karo — match flow khulega. Apni asal photo wahi upload karna.</p>

        <div className="grid md:grid-cols-3 gap-2.5 mt-5">
          {[
            { t: '1 · Photo upload karo', s: 'Lehenga, dupatta ya saree ki saaf photo. Colours browser mein hi read hote hain — photo kahin upload nahi hoti.' },
            { t: '2 · Shade + finish confirm', s: 'Dominant shades mein se apna pick karo, style (glass/kada/kangan/bridal) aur finish (matte gold, antique oxidised, glass/lac) chuno.' },
            { t: '3 · Proof, phir making', s: 'Cart checkout par photo + finish + size ka proof confirm hoga. Karkhana 3–5 din mein banakar bhejega.' },
          ].map((x, i) => (
            <Reveal key={x.t} delay={i * 90}>
              <div className="bg-white border border-brand-100 rounded-2xl p-4 h-full hover:shadow-card hover:-translate-y-0.5 transition-all">
                <p className="font-extrabold text-sm text-brand-800">{x.t}</p>
                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{x.s}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <section className="mt-6" aria-label="Past match requests">
          <h2 className="font-extrabold text-lg flex items-center gap-2"><ClipboardList size={18} className="text-brand-600" /> Match requests ledger</h2>
          <p className="text-xs text-neutral-500 mt-0.5">Is device/server par bani saari shade-match requests — admin inhe review karke APPROVED karta hai. Prices ₹899 (glass) se ₹3,099 (bridal + antique) tak.</p>
          {requests.length === 0 ? (
            <div className="bg-white border border-dashed border-brand-200 rounded-3xl py-10 px-6 text-center mt-3">
              <CheckCircle2 size={36} className="mx-auto text-brand-200" />
              <p className="text-sm text-neutral-500 mt-2">Abhi koi request nahi bani. Pehli match request upar wale button se banao — yahan dikhegi.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 mt-3">
              {requests.map((r, i) => (
                <article key={r.id} className="bg-white border border-brand-100 rounded-2xl p-3.5 shadow-card animate-rise" style={{ animationDelay: `${Math.min(i, 8) * 60}ms` }}>
                  <div className="flex items-center gap-2.5">
                    <span className="w-11 h-11 rounded-full border-2 border-white shadow grid place-items-center shrink-0" style={{ background: r.shadeCss || '#7e1a3a' }} aria-hidden />
                    <span className="flex-1 min-w-0">
                      <span className="block font-extrabold text-sm truncate">{r.shadeName}</span>
                      <span className="block text-xs text-neutral-500 truncate">{r.style}{r.finish ? ` · ${r.finish}` : ''}{r.size ? ` · ${r.size}` : ''}</span>
                    </span>
                    <span className={`text-[10px] font-extrabold px-2 py-1 rounded-md shrink-0 ${r.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : r.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-gold-100 text-gold-700'}`}>{r.status}</span>
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-2">#{r.id} · {new Date(r.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p>
                </article>
              ))}
            </div>
          )}
          <p className="text-xs text-neutral-400 mt-3">Custom set banana hai? <Link href="/shop" className="font-bold text-brand-700 underline underline-offset-2">Shop</Link> dekho ya <Link href="/gift-boxes" className="font-bold text-brand-700 underline underline-offset-2">Gift Boxes</Link> — engraving ke saath poora trousseau ek jagah.</p>
        </section>
      </main>

      <ShadeMatchModal open={open} onClose={() => setOpen(false)} onAdded={() => { pushToast('Shade-matched set cart mein hai — request ledger mein bhi save ho gayi.'); load(); }} />
      <WhatsAppFloat text="Namaste Khanak! Mujhe apne lehenga ke shade ki matching bangles banwani hain." />
      <ToastViewport />
    </div>
  );
}
