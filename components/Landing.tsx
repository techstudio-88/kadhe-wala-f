'use client';
import { ArrowRight, Camera, Check, ChevronDown, Factory, Globe, Heart, MessageCircle, Percent, RefreshCcw, ShieldCheck, Sparkles, Star, Truck } from 'lucide-react';
import Reveal from '@/components/Reveal';
import { CATEGORIES, IMAGE_POOL, PRODUCTS } from '@/data/catalog';
import { useStore } from '@/store/cartStore';
import { LANGS, t, type Key } from '@/lib/i18n';
import { KHANAK_EMAIL, KHANAK_WHATSAPP } from '@/components/WhatsAppFloat';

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

const TESTIMONIALS = [
  { name: 'Meera Sharma', city: 'Jaipur', text: 'Lehenga-match set ka shade bilkul photo jaisa aaya. Pehle proof dikhaya, phir banaya — meri shaadi ke liye perfect.' },
  { name: 'Kajal Verma', city: 'Lucknow', text: 'Glass chudi dozen sirf ₹499 mein aur 3 din mein ghar. Do chudi tooti thi — photo bheji, replacement free mil gaya.' },
  { name: 'Ritu Bansal', city: 'Delhi · Boutique owner', text: 'Apni boutique ke liye trays order karti hoon. Rates karkhana wale hain aur har order par GST invoice milta hai.' },
];

const OFFERS = [
  { code: 'FIRST50', big: '₹50 OFF', small: 'Pehle order par · min ₹499' },
  { code: 'BRIDE10', big: '10% OFF', small: 'Bridal orders par · min ₹999' },
  { code: 'FESTIVE15', big: '15% OFF', small: 'Festive season · min ₹1,499 par' },
];

const WHY = [
  { icon: <Factory size={20} />, title: 'Karkhana direct', text: 'Firozabad ke karigaron se seedha — beech mein dealer ya wholesale margin nahi.' },
  { icon: <Truck size={20} />, title: '2–4 din delivery', text: 'Ready sets poore Bharat mein 2–4 din. COD available, live tracking har order par.' },
  { icon: <ShieldCheck size={20} />, title: 'Breakage guarantee', text: 'Glass/lac chudi 7 din mein tooti to free replacement — sirf photo bhejo WhatsApp par.' },
  { icon: <RefreshCcw size={20} />, title: 'Free size exchange', text: 'Size 2-2 se 2-10 tak free exchange, bina sawaal. Pehle proof, phir packing.' },
];

/** First-visit welcome screen — shown once after the logo splash, BEFORE
 *  the app. No permission asks here: location/mic/camera are requested
 *  contextually at the moment a feature actually needs them. */
export default function Landing({ onStart, onMatch }: { onStart: () => void; onMatch: () => void }) {
  const lang = useStore((s) => s.lang);
  const setLang = useStore((s) => s.setLang);
  const setCategory = useStore((s) => s.setCategory);

  const startCategory = (id: string) => { setCategory(id); onStart(); };
  const marquee = ['BRIDAL SETS', 'GLASS CHUDI', 'KADE', 'KANGAN', 'VELVET BOXES', 'CUSTOM SHADE-MATCH', 'FESTIVE COMBOS', 'DAILY WEAR', 'GIFTING'];
  const totalReviews = PRODUCTS.reduce((a, p) => a + p.reviews, 0);
  const avgRating = (PRODUCTS.reduce((a, p) => a + p.rating, 0) / PRODUCTS.length).toFixed(1);

  return (
    <div className="min-h-screen bg-cream text-neutral-900 overflow-x-clip pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      {/* ── Top bar: brand + language + start ─────────────────────── */}
      <header className="sticky top-0 z-30 bg-white/92 backdrop-blur border-b border-brand-100">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 flex items-center gap-2 sm:gap-3">
          <p className="text-2xl font-black tracking-tight shrink-0">khanak<span className="text-gold-500">.</span></p>
          <span className="flex-1" />
          <Globe size={15} className="text-brand-600 shrink-0 hidden sm:block" aria-hidden />
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-[52vw] sm:max-w-md py-1" role="radiogroup" aria-label="Choose language">
            {LANGS.map((l) => (
              <button key={l.id} role="radio" aria-checked={lang === l.id} onClick={() => setLang(l.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-extrabold border transition active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${lang === l.id ? 'bg-brand-700 text-white border-brand-700 shadow-card' : 'bg-white text-neutral-600 border-neutral-200 hover:border-brand-300'}`}>
                {l.native}
              </button>
            ))}
          </div>
          <button onClick={onStart} className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-brand-700 text-white text-xs font-extrabold hover:bg-brand-800 active:scale-95 transition shrink-0">
            Start <ArrowRight size={13} />
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-6">
        {/* ── Hero ──────────────────────────────────────────────────── */}
        <section className="grid lg:grid-cols-2 gap-8 lg:gap-14 items-center pt-8 sm:pt-12 pb-10" aria-label="Khanak intro">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold tracking-[.16em] uppercase bg-brand-700 text-white rounded-full px-3.5 py-1.5 animate-rise">
              <Sparkles size={13} className="text-gold-300" /> Firozabad karkhana direct · Made in Bharat
            </p>
            <h1 className="text-[2.5rem] leading-[1.04] sm:text-6xl font-black mt-4 animate-rise" style={{ animationDelay: '80ms' }}>
              Choodyan jo <span className="text-brand-700">tumhare outfit</span> se bilkul match karein.
            </h1>
            <p className="text-neutral-500 text-base sm:text-lg leading-relaxed mt-4 max-w-xl animate-rise" style={{ animationDelay: '160ms' }}>
              Lehenga photo bhejo — exact shade mein set banega. Ya ready bridal, glass chudi, kade-kangan aur engraved velvet boxes ghar baithe mangwao, 2–4 din mein delivery.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 mt-6 animate-rise" style={{ animationDelay: '240ms' }}>
              <button onClick={onStart} className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-brand-700 text-white font-extrabold shadow-card hover:bg-brand-800 active:scale-[.97] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                Start Purchasing <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </button>
              <button onClick={onMatch} className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-white border-2 border-brand-600 text-brand-700 font-extrabold hover:bg-brand-50 active:scale-[.97] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                <Camera size={18} /> Photo se shade-match
              </button>
            </div>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 mt-6 text-sm font-bold text-neutral-600 animate-rise" style={{ animationDelay: '320ms' }}>
              {['Free delivery ₹499+ par', 'COD available', '7-day breakage replacement'].map((x) => (
                <li key={x} className="flex items-center gap-1.5"><Check size={15} className="text-emerald-600" />{x}</li>
              ))}
            </ul>
            <p className="flex items-center gap-1.5 text-sm text-neutral-500 mt-4 animate-rise" style={{ animationDelay: '390ms' }}>
              <Star size={15} className="fill-gold-400 text-gold-400" />
              <b className="text-neutral-800">{avgRating}</b> rating · {(totalReviews / 1000).toFixed(0)}k+ verified reviews
            </p>
          </div>

          <div className="relative animate-rise" style={{ animationDelay: '200ms' }}>
            <div className="relative rounded-[2rem] overflow-hidden shadow-pop aspect-[4/5] sm:aspect-[5/4] lg:aspect-[4/5] bg-brand-100">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/bridal/01.jpg" alt="Bridal bangle set" className="absolute inset-0 w-full h-full object-cover" />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 bg-white/95 text-brand-800 text-[11px] font-extrabold px-3 py-1.5 rounded-full shadow" aria-hidden>
                <Factory size={12} className="text-brand-600" /> Karkhana se seedha
              </span>
            </div>
            <div className="absolute -bottom-5 left-3 sm:left-6 bg-white rounded-2xl shadow-pop border border-brand-100 p-2 flex items-center gap-2.5 animate-floaty">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/glass/02.jpg" alt="" className="w-12 h-12 rounded-xl object-cover" loading="lazy" />
              <span><span className="block text-xs font-extrabold leading-tight">Glass chudi dozen</span><span className="block text-[11px] font-bold text-brand-700">₹499 se · 2-4 din</span></span>
            </div>
            <div className="absolute -top-4 right-3 sm:right-6 bg-white rounded-2xl shadow-pop border border-brand-100 p-2 flex items-center gap-2.5 animate-floaty" style={{ animationDelay: '700ms' }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/velvet/02.jpg" alt="" className="w-12 h-12 rounded-xl object-cover" loading="lazy" />
              <span><span className="block text-xs font-extrabold leading-tight">Velvet box + engraving</span><span className="block text-[11px] font-bold text-brand-700">Naam + date gold-foil</span></span>
            </div>
          </div>
        </section>
      </main>

      {/* ── Marquee ─────────────────────────────────────────────────── */}
      <div className="bg-brand-950 text-gold-300 overflow-hidden py-3" aria-hidden>
        <div className="flex w-max animate-marquee gap-0">
          {[0, 1].map((dup) => (
            <span key={dup} className="flex shrink-0">
              {marquee.map((m) => <span key={dup + m} className="mx-5 text-sm font-black tracking-[.2em]">{m} <span className="text-brand-400 ml-8">✦</span></span>)}
            </span>
          ))}
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-3 sm:px-6">
        {/* ── Categories ────────────────────────────────────────────── */}
        <section className="mt-10" aria-label="Categories">
          <Reveal>
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black">Har type ka kuch khaas</h2>
                <p className="text-sm text-neutral-500 mt-1">Kisi bhi category par tap karo — seedha wahi shopping khulegi.</p>
              </div>
              <button onClick={onStart} className="hidden sm:inline-flex items-center gap-1 text-sm font-extrabold text-brand-700 hover:underline shrink-0">Sab dekho <ArrowRight size={15} /></button>
            </div>
          </Reveal>
          <div className="grid grid-cols-3 md:grid-cols-4 gap-2.5 mt-5">
            {CATEGORIES.filter((c) => c.id !== 'all').map((c, i) => (
              <Reveal key={c.id} delay={Math.min(i, 7) * 60}>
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
        </section>

        {/* ── Why Khanak ────────────────────────────────────────────── */}
        <section className="mt-12" aria-label="Why Khanak">
          <Reveal><h2 className="text-2xl sm:text-3xl font-black">Khanak kyun khaas hai</h2></Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5 mt-5">
            {WHY.map((w, i) => (
              <Reveal key={w.title} delay={i * 70}>
                <div className="bg-white border border-brand-100 rounded-3xl p-5 shadow-card h-full hover:-translate-y-0.5 hover:shadow-pop transition-all">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-700 to-brand-500 text-white grid place-items-center shadow-card">{w.icon}</span>
                  <h3 className="font-extrabold mt-3">{w.title}</h3>
                  <p className="text-xs text-neutral-500 leading-relaxed mt-1">{w.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── Offers ────────────────────────────────────────────────── */}
        <section className="mt-10" aria-label="Offers">
          <Reveal><h2 className="text-2xl sm:text-3xl font-black flex items-center gap-2"><Percent size={24} className="text-brand-600" /> Aaj ke offers</h2></Reveal>
          <div className="grid sm:grid-cols-3 gap-2.5 mt-5">
            {OFFERS.map((o, i) => (
              <Reveal key={o.code} delay={i * 70}>
                <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-950 via-brand-800 to-brand-600 text-white p-5 shadow-card h-full">
                  <span className="absolute -right-6 -top-6 w-24 h-24 rounded-full border-[10px] border-white/10" aria-hidden />
                  <p className="text-2xl font-black text-gold-300">{o.big}</p>
                  <p className="text-xs text-brand-100/80 mt-1">{o.small}</p>
                  <p className="inline-block mt-3 bg-white/12 border border-white/25 rounded-xl px-4 py-2 font-black tracking-wider backdrop-blur">{o.code}</p>
                  <p className="text-[11px] text-brand-100/60 mt-2">Checkout par promo lagao</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── How it works ──────────────────────────────────────────── */}
        <section className="mt-12" aria-label="How it works">
          <Reveal><h2 className="text-2xl sm:text-3xl font-black">Kaise kaam karta hai</h2></Reveal>
          <div className="grid md:grid-cols-3 gap-2.5 mt-5">
            {[
              { n: '1', icon: <Camera size={20} />, t: 'Photo bhejo ya set chuno', s: 'Lehenga/outfit ki photo upload karo — exact shade match hoga. Ya ready sets mein se pasand ka design chuno.' },
              { n: '2', icon: <Check size={20} />, t: 'Proof approve karo', s: 'Custom set par pehle shade proof dikhega — tumhare haan bolne ke baad hi karkhane mein making shuru hoti hai.' },
              { n: '3', icon: <Truck size={20} />, t: 'Ghar delivery 2–4 din', s: 'COD/UPI se pay karo, live tracking dekho. Size galat aaya to free exchange, glass tooti to free replacement.' },
            ].map((st, i) => (
              <Reveal key={st.n} delay={i * 80}>
                <div className="bg-white border border-brand-100 rounded-3xl p-5 shadow-card h-full">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-full bg-brand-700 text-white grid place-items-center font-black">{st.n}</span>
                    <span className="text-brand-600">{st.icon}</span>
                  </div>
                  <h3 className="font-extrabold mt-3">{st.t}</h3>
                  <p className="text-xs text-neutral-500 leading-relaxed mt-1">{st.s}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── Testimonials ──────────────────────────────────────────── */}
        <section className="mt-12" aria-label="Customer stories">
          <Reveal><h2 className="text-2xl sm:text-3xl font-black flex items-center gap-2">Grahkon ki zubani <Heart size={22} className="text-brand-600 fill-brand-600" /></h2></Reveal>
          <div className="grid md:grid-cols-3 gap-2.5 mt-5">
            {TESTIMONIALS.map((x, i) => (
              <Reveal key={x.name} delay={i * 80}>
                <figure className="bg-white border border-brand-100 rounded-3xl p-5 shadow-card h-full">
                  <span className="flex gap-0.5" aria-label="5 star rating">{[0, 1, 2, 3, 4].map((s) => <Star key={s} size={14} className="fill-gold-400 text-gold-400" />)}</span>
                  <blockquote className="text-sm text-neutral-600 leading-relaxed mt-3">“{x.text}”</blockquote>
                  <figcaption className="mt-3"><span className="block font-extrabold text-sm">{x.name}</span><span className="block text-[11px] text-neutral-400 font-semibold">{x.city}</span></figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── FAQ ───────────────────────────────────────────────────── */}
        <section className="mt-12" aria-label="Frequently asked questions">
          <Reveal><h2 className="text-2xl sm:text-3xl font-black">Aksar poochhe jaane wale sawaal</h2></Reveal>
          <div className="space-y-2 mt-5 max-w-3xl">
            {FAQS.map((f, i) => (
              <Reveal key={f.q} delay={Math.min(i, 4) * 50}>
                <details className="group bg-white border border-brand-100 rounded-2xl px-4 py-3.5 shadow-card">
                  <summary className="font-extrabold text-sm cursor-pointer list-none flex items-center justify-between gap-2 [&::-webkit-details-marker]:hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-lg">
                    {f.q}<ChevronDown size={16} className="text-brand-600 shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="text-sm text-neutral-500 leading-relaxed mt-2">{f.a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ── CTA band ──────────────────────────────────────────────── */}
        <Reveal>
          <section className="mt-12 relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 text-white px-5 py-10 sm:py-12 shadow-card text-center" aria-label="Start shopping">
            <span className="absolute -left-10 -top-10 w-48 h-48 rounded-full border-[14px] border-gold-400/20" aria-hidden />
            <span className="absolute -right-8 -bottom-12 w-56 h-56 rounded-full border-[16px] border-white/10" aria-hidden />
            <div className="relative">
              <h2 className="text-3xl sm:text-4xl font-black leading-tight">Tumhari shaadi ki choodiyan,<br />ek tap door.</h2>
              <p className="text-brand-100/80 text-sm mt-3 max-w-md mx-auto">Pehle order par <b className="text-gold-300">FIRST50</b> lagao — aur haan, size ya shade mein koi dikkat ho to WhatsApp par hum yahi hain.</p>
              <div className="flex flex-wrap justify-center gap-2.5 mt-6">
                <button onClick={onStart} className="group inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-gold-300 to-gold-500 text-brand-950 font-black shadow-pop hover:brightness-105 active:scale-[.97] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300">
                  Start Purchasing <ArrowRight size={19} className="transition-transform group-hover:translate-x-1" />
                </button>
                <a href={`https://wa.me/${KHANAK_WHATSAPP}?text=${encodeURIComponent('Namaste Khanak! Mujhe bangles ke baare mein kuch poochna hai.')}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl border border-white/40 text-white font-extrabold hover:bg-white/10 active:scale-[.97] transition">
                  <MessageCircle size={18} /> WhatsApp karo
                </a>
              </div>
            </div>
          </section>
        </Reveal>

        <footer className="text-center text-xs text-neutral-400 pb-4 pt-8 leading-relaxed">
          khanak. — Firozabad karkhana direct · Made in Bharat · Glass/lac breakage par 7-day replacement · Free size exchange (2-2 → 2-10)
          <span className="block mt-1.5">WhatsApp <a className="font-bold text-brand-700 underline underline-offset-2" href={`https://wa.me/${KHANAK_WHATSAPP}`} target="_blank" rel="noreferrer">+91 88599 85492</a> · <a className="font-bold text-brand-700 underline underline-offset-2" href={`mailto:${KHANAK_EMAIL}`}>{KHANAK_EMAIL}</a></span>
        </footer>
      </main>

      {/* ── Sticky CTA bar ────────────────────────────────────────── */}
      <div className="fixed bottom-0 inset-x-0 z-50 bg-brand-950/95 backdrop-blur border-t border-gold-400/30">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 pt-3 flex items-center gap-2.5" style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}>
          <p className="hidden md:block text-xs font-bold text-brand-100 shrink-0">Free delivery ₹499+ par · COD available<br /><span className="text-gold-300">FIRST50 · BRIDE10</span> lagao checkout par</p>
          <button onClick={onMatch} className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl border border-white/35 text-white font-extrabold text-sm hover:bg-white/10 active:scale-[.97] transition shrink-0" aria-label="Photo se shade match karo">
            <Camera size={17} /> <span className="hidden sm:inline">Photo Match</span><span className="sm:hidden">Match</span>
          </button>
          <button onClick={onStart} className="group flex-1 md:flex-none md:ml-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-gold-300 to-gold-500 text-brand-950 font-black shadow-pop hover:brightness-105 active:scale-[.97] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300" aria-label="Start purchasing">
            Start Purchasing <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
}
