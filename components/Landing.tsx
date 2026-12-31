'use client';
import { ArrowRight, Camera, ChevronDown, Gift, Globe, Heart, IndianRupee, PenLine, RefreshCcw, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import Reveal from '@/components/Reveal';
import { CATEGORIES, IMAGE_POOL, PRODUCTS } from '@/data/catalog';
import { useStore } from '@/store/cartStore';
import { LANGS, t, type Key } from '@/lib/i18n';
import { inr } from '@/lib/format';

const FAQS = [
  { q: 'Delivery mein kitna time lagta hai?', a: 'Ready bangle sets poore Bharat mein 2–4 din mein pahuchte hain. Custom lehenga shade-match sets karkhane mein 3–5 din mein bante hain aur kul 4–6 din mein deliver hote hain.' },
  { q: 'Kya Cash on Delivery (COD) available hai?', a: 'Haan. COD ₹49,999 tak ke orders par uplabdh hai. UPI aur card payments bhi accepted hain, aur har order ka GST invoice download ho sakta hai.' },
  { q: 'Agar glass chudi toot jaye to?', a: 'Delivery ke 7 din ke andar tooti glass/lac chudi ki FREE replacement milti hai — bas WhatsApp par photo bhej do, naya set raste mein hoga.' },
  { q: 'Size galat aa gaya to kya hoga?', a: '2-2 se 2-10 tak free size exchange uplabdh hai, bina koi sawaal poochhe.' },
  { q: 'Lehenga se matching bangles kaise banegi?', a: 'Apne outfit ki photo upload karo — hum photo se exact dominant shade nikaalte hain. Shade, finish (matte gold, antique oxidised, glass-lac) aur size tum confirm karte ho, phir set Firozabad karkhane mein 3–5 din mein banta hai.' },
  { q: 'Main dukandaar / karkhana hoon — Khanak par kaise bechu?', a: 'Sell page par free registration karo. Hamari team 24–48 ghante mein verify karke stock live karti hai. Pehle 90 din 0% commission, uske baad category ke hisaab se 5–10%.' },
];

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
};

/** Cinematic first screen — plays AFTER the logo splash, BEFORE the app.
 *  No permission asks here: location/mic/camera are requested contextually
 *  at the moment a feature actually needs them. */
export default function Landing({ onStart, onMatch }: { onStart: () => void; onMatch: () => void }) {
  const lang = useStore((s) => s.lang);
  const setLang = useStore((s) => s.setLang);
  const setCategory = useStore((s) => s.setCategory);

  const startCategory = (id: string) => { setCategory(id); onStart(); };
  const marquee = ['BRIDAL SETS', 'GLASS CHUDI', 'KADE', 'KANGAN', 'VELVET BOXES', 'CUSTOM SHADE-MATCH', 'FESTIVE COMBOS', 'DAILY WEAR', 'GIFTING'];

  return (
    <div className="min-h-screen bg-brand-950 text-white overflow-x-clip">
      {/* ── Top bar: brand + language ─────────────────────────────── */}
      <header className="absolute top-0 inset-x-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 flex items-start gap-3">
          <p className="text-2xl font-black tracking-tight shrink-0 pt-1">khanak<span className="text-gold-400">.</span></p>
          <span className="flex-1" />
          <div className="flex items-center gap-2 min-w-0">
            <Globe size={16} className="text-gold-300 shrink-0 hidden sm:block" aria-hidden />
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar max-w-[62vw] sm:max-w-md py-0.5" role="radiogroup" aria-label="Choose language">
              {LANGS.map((l) => (
                <button key={l.id} role="radio" aria-checked={lang === l.id} onClick={() => setLang(l.id)}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-extrabold border transition active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 ${lang === l.id ? 'bg-gold-400 text-brand-950 border-gold-400 shadow-pop' : 'bg-white/10 text-white border-white/20 hover:bg-white/20 backdrop-blur'}`}>
                  {l.native}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* ── Hero ──────────────────────────────────────────────────── */}
      <section className="relative" aria-label="Khanak intro">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/bridal/01.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover opacity-50 kenburns" />
        <div className="absolute inset-0 bg-gradient-to-b from-brand-950/70 via-brand-950/35 to-brand-950" aria-hidden />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-28 sm:pt-36 pb-14 grid lg:grid-cols-[1.15fr_1fr] gap-10 items-center">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-[.18em] uppercase bg-white/10 border border-white/15 backdrop-blur rounded-full px-3.5 py-1.5 animate-rise">
              <Sparkles size={13} className="text-gold-300" /> Firozabad Karkhana Direct · Poore Bharat mein
            </p>
            <h1 className="text-[2.6rem] leading-[1.05] sm:text-6xl font-black mt-4 animate-rise" style={{ animationDelay: '90ms' }}>
              Choodiyan jo<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-gold-200 via-gold-400 to-amber-300">kahani</span> bolti hain.
            </h1>
            <p className="text-brand-100/90 text-base sm:text-lg leading-relaxed mt-4 max-w-xl animate-rise" style={{ animationDelay: '180ms' }}>
              Bridal sets, glass chudi, kade-kangan — aur tumhare <b className="text-white">lehenga ke exact shade</b> mein custom bangles, Firozabad ke karkhane se seedha tumhare ghar, 2–4 din mein.
            </p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 mt-5 text-sm font-bold text-brand-100 animate-rise" style={{ animationDelay: '260ms' }}>
              <li className="flex items-center gap-1.5"><Truck size={16} className="text-gold-300" /> 2–4 din delivery · COD/UPI</li>
              <li className="flex items-center gap-1.5"><ShieldCheck size={16} className="text-gold-300" /> 7-day breakage guarantee</li>
              <li className="flex items-center gap-1.5"><RefreshCcw size={16} className="text-gold-300" /> Free size exchange 2-2 → 2-10</li>
            </ul>
            <div className="flex flex-wrap items-center gap-3 mt-7 animate-rise" style={{ animationDelay: '340ms' }}>
              <button onClick={onStart} className="group inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl bg-gradient-to-r from-gold-300 to-gold-500 text-brand-950 text-base font-black shadow-pop hover:brightness-105 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                Start Purchasing
                <ArrowRight size={19} className="transition-transform group-hover:translate-x-1" />
              </button>
              <button onClick={onMatch} className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 backdrop-blur font-extrabold active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300">
                <Camera size={18} className="text-gold-300" /> Lehenga se match karo
              </button>
            </div>
            <p className="text-[11px] text-brand-200/70 mt-3">Pehle order par <b className="text-gold-300">FIRST50</b> · Shaadi orders par <b className="text-gold-300">BRIDE10</b> · Free delivery ₹499+</p>
          </div>

          {/* Floating photo cards */}
          <div className="relative hidden md:block h-[460px]" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/bridal/02.jpg" alt="" className="absolute right-6 top-2 w-[340px] h-[400px] object-cover rounded-[2rem] border-2 border-gold-300/50 shadow-pop rotate-2" />
            <div className="absolute left-0 top-16 w-44 bg-white text-neutral-900 rounded-2xl shadow-pop p-2 -rotate-3 animate-floaty">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/glass/03.jpg" alt="" className="w-full h-28 object-cover rounded-xl" />
              <p className="text-[11px] font-extrabold mt-1.5 leading-tight">Glass Chudi Dozen</p>
              <p className="text-[11px] text-brand-700 font-black flex items-center gap-0.5"><IndianRupee size={11} />299 se shuru</p>
            </div>
            <div className="absolute left-8 bottom-2 w-48 bg-white text-neutral-900 rounded-2xl shadow-pop p-2 rotate-2 animate-floaty" style={{ animationDelay: '900ms' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/velvet/05.jpg" alt="" className="w-full h-28 object-cover rounded-xl" />
              <p className="text-[11px] font-extrabold mt-1.5 leading-tight flex items-center gap-1"><PenLine size={12} className="text-brand-600" /> Velvet box · naam engraving</p>
              <p className="text-[11px] text-neutral-400">Bride name + wedding date</p>
            </div>
            <span className="absolute right-0 bottom-16 w-24 h-24 rounded-full bg-gold-400 text-brand-950 grid place-items-center text-center shadow-pop rotate-6 animate-floaty" style={{ animationDelay: '450ms' }}>
              <span><span className="block text-lg font-black leading-none">2–4 din</span><span className="block text-[9px] font-extrabold mt-0.5">MEIN DELIVERY</span></span>
            </span>
          </div>
        </div>
      </section>

      {/* ── Marquee ───────────────────────────────────────────────── */}
      <div className="relative border-y border-gold-400/25 bg-brand-900/80 py-3 overflow-hidden" aria-hidden>
        <div className="flex w-max animate-marquee gap-0">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center shrink-0">
              {marquee.map((w) => (
                <span key={`${copy}-${w}`} className="flex items-center gap-6 px-6 text-sm font-black tracking-[.22em] text-gold-200/90 whitespace-nowrap">
                  {w}<Sparkles size={14} className="text-gold-400" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── Cream body ────────────────────────────────────────────── */}
      <div className="bg-cream text-neutral-900 rounded-t-[2rem] -mt-1 relative">
        <main className="max-w-7xl mx-auto px-3 sm:px-6 pt-8 pb-36">
          {/* Stats */}
          <Reveal>
            <dl className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              {[
                { v: '24+', l: 'Designs · har type mein' },
                { v: '2–4 din', l: 'Poore Bharat delivery' },
                { v: '7 din', l: 'Breakage replacement cover' },
                { v: inr(299) + ' se', l: 'Chudi dozen shuruaat' },
              ].map((s) => (
                <div key={s.l} className="bg-white border border-brand-100 rounded-2xl px-4 py-4 text-center shadow-card hover:-translate-y-0.5 hover:shadow-pop transition-all">
                  <dd className="text-2xl font-black text-brand-700">{s.v}</dd>
                  <dt className="text-[11px] font-bold text-neutral-500 mt-0.5">{s.l}</dt>
                </div>
              ))}
            </dl>
          </Reveal>

          {/* Categories */}
          <Reveal>
            <div className="flex items-end justify-between mt-10 mb-3 px-1">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black">Har type ka kuch khaas</h2>
                <p className="text-sm text-neutral-500">Kisi bhi category par tap karo — seedha wahi shopping khulegi.</p>
              </div>
              <button onClick={onStart} className="hidden sm:inline-flex items-center gap-1 text-sm font-extrabold text-brand-700 hover:underline shrink-0">Sab dekho <ArrowRight size={15} /></button>
            </div>
          </Reveal>
          <div className="grid grid-cols-3 md:grid-cols-5 gap-2.5">
            {CATEGORIES.filter((c) => c.id !== 'all').map((c, i) => (
              <Reveal key={c.id} delay={Math.min(i, 5) * 70}>
                <button onClick={() => startCategory(c.id)} className="group relative w-full aspect-[4/5] rounded-2xl overflow-hidden shadow-card text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 active:scale-[.97] transition" aria-label={`${t(lang, `cat_${c.id}` as Key)} — shopping shuru karo`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={IMAGE_POOL[c.id][0]} alt={t(lang, `cat_${c.id}` as Key)} loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <span className="absolute inset-0 bg-gradient-to-t from-brand-950/85 via-brand-950/10 to-transparent" aria-hidden />
                  <span className="absolute bottom-0 inset-x-0 p-2.5">
                    <span className="block text-white font-extrabold text-[13px] leading-tight">{t(lang, `cat_${c.id}` as Key)}</span>
                    <span className="block text-gold-300 text-[10px] font-bold">{PRODUCTS.filter((p) => p.category === c.id).length} designs</span>
                  </span>
                </button>
              </Reveal>
            ))}
          </div>

          {/* Feature cards */}
          <Reveal>
            <h2 className="text-2xl sm:text-3xl font-black mt-12 mb-3 px-1">Khanak kyun khaas hai</h2>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {[
              { icon: <Camera size={20} />, t: 'Photo se exact shade-match', s: 'Apne lehenga ki photo bhejo — engine wahi shade nikalega, karkhana 3–5 din mein matching set banayega. Matte gold, antique ya glass-lac finish mein.' },
              { icon: <PenLine size={20} />, t: 'Velvet box engraving', s: 'Bride ka naam aur wedding date gold-foil mein velvet box par. Pehle spelling proof, phir engraving — galti ki gunjaish nahi.' },
              { icon: <ShieldCheck size={20} />, t: 'Breakage guarantee', s: 'Glass/lac chudi delivery ke 7 din mein tooti to FREE replacement. Photo bhejo, naya set raste mein hoga.' },
              { icon: <RefreshCcw size={20} />, t: 'Free size exchange', s: 'Size 2-2 se 2-10 tak — galat aaya to bina sawaal exchange. COD ₹49,999 tak, UPI par instant confirmation.' },
            ].map((f, i) => (
              <Reveal key={f.t} delay={i * 80}>
                <article className="bg-white border border-brand-100 rounded-3xl p-5 h-full hover:shadow-card hover:-translate-y-1 transition-all group">
                  <span className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-700 grid place-items-center group-hover:bg-brand-700 group-hover:text-gold-300 transition-colors">{f.icon}</span>
                  <h3 className="font-extrabold mt-3">{f.t}</h3>
                  <p className="text-sm text-neutral-500 leading-relaxed mt-1">{f.s}</p>
                </article>
              </Reveal>
            ))}
          </div>

          {/* Offer band */}
          <Reveal>
            <section className="mt-8 relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-950 via-brand-800 to-brand-600 text-white p-5 sm:p-7 shadow-card" aria-label="Offers">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/festive/02.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover opacity-25" />
              <div className="relative flex flex-wrap items-center gap-4">
                <span className="w-12 h-12 rounded-2xl bg-gold-400 text-brand-950 grid place-items-center shrink-0"><Gift size={24} /></span>
                <div className="flex-1 min-w-[220px]">
                  <h3 className="font-black text-xl">Shaadi season ke offers</h3>
                  <p className="text-sm text-brand-100/90">Pehle order par seedha discount — checkout par promo lagao, bas.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className="bg-white/12 border border-white/25 rounded-xl px-4 py-2.5 font-black tracking-wider backdrop-blur">FIRST50 · <span className="text-gold-300">₹50 OFF</span></span>
                  <span className="bg-white/12 border border-white/25 rounded-xl px-4 py-2.5 font-black tracking-wider backdrop-blur">BRIDE10 · <span className="text-gold-300">10% OFF</span></span>
                </div>
              </div>
            </section>
          </Reveal>

          {/* How it works */}
          <Reveal>
            <h2 className="text-2xl sm:text-3xl font-black mt-12 mb-3 px-1">Kaise kaam karta hai</h2>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-2.5">
            {[
              { n: '01', t: 'Design chuno ya photo bhejo', s: 'Ready set 2–4 din mein, custom shade-match photo se. Size 2-2 se 2-10 tak sab available.' },
              { n: '02', t: 'Proof confirm karo', s: 'Custom photo, finish aur engraving spelling checkout par dikhta hai — tumhari haan ke baad hi karkhana banata hai.' },
              { n: '03', t: 'Ghar baithe pao', s: 'Live tracking ke saath delivery. Tooti chudi? 7 din ke andar free replacement, size galat? free exchange.' },
            ].map((x, i) => (
              <Reveal key={x.n} delay={i * 90}>
                <article className="relative bg-white border border-brand-100 rounded-3xl p-5 h-full overflow-hidden hover:shadow-card transition-shadow">
                  <span className="absolute -right-2 -top-4 text-6xl font-black text-brand-50 select-none" aria-hidden>{x.n}</span>
                  <h3 className="relative font-extrabold">{x.t}</h3>
                  <p className="relative text-sm text-neutral-500 leading-relaxed mt-1">{x.s}</p>
                </article>
              </Reveal>
            ))}
          </div>

          {/* Testimonials */}
          <Reveal>
            <h2 className="text-2xl sm:text-3xl font-black mt-12 mb-3 px-1 flex items-center gap-2">Dulhanon ki zid <Heart size={22} className="text-brand-600 fill-brand-600" /></h2>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-2.5">
            {[
              { q: 'Lehenga ke shade ki exact matching chudi mili — photo bheji thi, bilkul wahi wine colour aaya. Maa ko bhi same set gift kiya velvet box mein.', n: 'Priya Sharma', c: 'Lucknow · Bridal set + engraving' },
              { q: 'Glass chudi ek tooti delivery ke baad — photo bheji, bina sawaal naya set aa gaya. Ye guarantee sach mein kaam karti hai.', n: 'Ananya Mehta', c: 'Jaipur · Glass chudi dozen' },
              { q: 'Boutique ke liye 200 piece ka lot liya — rate bazaar se behtar aur GST bill ke saath. Ab regular customer hoon.', n: 'Kavita Rathore', c: 'Indore · Boutique B2B' },
            ].map((x, i) => (
              <Reveal key={x.n} delay={i * 80}>
                <figure className="bg-white border border-brand-100 rounded-3xl p-5 h-full hover:shadow-card hover:-translate-y-0.5 transition-all">
                  <blockquote className="text-sm text-neutral-600 leading-relaxed">“{x.q}”</blockquote>
                  <figcaption className="mt-3">
                    <span className="block font-extrabold text-sm">{x.n}</span>
                    <span className="block text-[11px] font-bold text-brand-600">{x.c}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>

          {/* FAQ — direct answers people (and AI assistants) can cite */}
          <Reveal>
            <h2 className="text-2xl sm:text-3xl font-black mt-12 mb-3 px-1">Aksar poochhe jaane wale sawaal</h2>
          </Reveal>
          <div className="space-y-2">
            {FAQS.map((f, i) => (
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
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

          {/* Final CTA */}
          <Reveal>
            <section className="mt-12 text-center relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 text-white px-5 py-10 sm:py-14 shadow-card" aria-label="Start shopping">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/bridal/04.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover opacity-25 kenburns" />
              <div className="relative">
                <h2 className="text-3xl sm:text-4xl font-black leading-tight">Tumhari shaadi ki choodiyan,<br />ek tap door.</h2>
                <p className="text-brand-100 mt-2 text-sm sm:text-base">2–4 din mein delivery · COD/UPI · 7-day breakage guarantee</p>
                <button onClick={onStart} className="group mt-6 inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-gradient-to-r from-gold-300 to-gold-500 text-brand-950 font-black text-base shadow-pop hover:brightness-105 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                  Start Purchasing <ArrowRight size={19} className="transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </section>
          </Reveal>

          <footer className="text-center text-[11px] text-neutral-400 mt-8 pb-2">
            khanak. — Firozabad karkhana direct · Made in Bharat · Glass/lac breakage par 7-day replacement · Free size exchange (2-2 → 2-10)
            <span className="block mt-1.5">WhatsApp <a className="font-bold text-brand-700 underline underline-offset-2" href="https://wa.me/918859985492" target="_blank" rel="noreferrer">+91 88599 85492</a> · <a className="font-bold text-brand-700 underline underline-offset-2" href="mailto:techstudio7808@gmail.com">techstudio7808@gmail.com</a></span>
          </footer>
        </main>
      </div>

      {/* ── Sticky CTA bar ────────────────────────────────────────── */}
      <div className="fixed bottom-0 inset-x-0 z-50 bg-brand-950/92 backdrop-blur border-t border-gold-400/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-3 flex items-center gap-3" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
          <p className="hidden md:block text-xs font-bold text-brand-100 shrink-0">Free delivery ₹499+ par · COD available<br /><span className="text-gold-300">FIRST50 · BRIDE10</span> lagao checkout par</p>
          <button onClick={onStart} className="group flex-1 md:flex-none md:ml-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-gold-300 to-gold-500 text-brand-950 font-black shadow-pop hover:brightness-105 active:scale-[.97] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300" aria-label="Start purchasing">
            Start Purchasing <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
}
