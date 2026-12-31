'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BadgePercent, Camera, ChevronLeft, ChevronRight, Factory, Gift } from 'lucide-react';
import { t, type LangId } from '@/lib/i18n';

/** Blinkit/Flipkart-Mint style auto-sliding offer cards (the strip that
 *  lives under search): auto-advances, swipeable, dot + progress indicators,
 *  pauses on hover/touch. Tap a card to act on it. */
export interface OfferSlide { id: string; eyebrow: string; title: string; sub: string; cta: string; cls: string; icon: 'camera' | 'factory' | 'gift' | 'percent'; onClick: () => void; image?: string }

const ICONS = { camera: <Camera size={22} />, factory: <Factory size={22} />, gift: <Gift size={22} />, percent: <BadgePercent size={22} /> };

export default function OfferCarousel({ slides, lang, heading }: { slides: OfferSlide[]; lang: LangId; heading?: string }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const go = useCallback((n: number) => setIdx((i) => (i + n + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused) return;
    timer.current = setInterval(() => go(1), 3200);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [paused, go, idx]);

  const s = slides[idx];
  return (
    <section aria-label={heading || t(lang, 'offersForYou')}>
      <div className="flex items-center justify-between mb-2 px-0.5">
        <h3 className="text-sm font-extrabold text-neutral-800 flex items-center gap-1.5">
          <BadgePercent size={16} className="text-brand-600" />{heading || t(lang, 'offersForYou')}
        </h3>
        <div className="flex gap-1.5">
          <button onClick={() => go(-1)} aria-label="Previous offer" className="w-7 h-7 rounded-full bg-white border border-brand-100 grid place-items-center text-neutral-600 hover:text-brand-700 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"><ChevronLeft size={15} /></button>
          <button onClick={() => go(1)} aria-label="Next offer" className="w-7 h-7 rounded-full bg-white border border-brand-100 grid place-items-center text-neutral-600 hover:text-brand-700 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"><ChevronRight size={15} /></button>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-3xl shadow-card select-none"
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; setPaused(true); }}
        onTouchEnd={(e) => {
          setPaused(false);
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 42) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}>
        <button key={s.id} onClick={s.onClick} className={`relative w-full text-left bg-gradient-to-br ${s.cls} text-white p-4 sm:p-5 animate-slideOffers hover:brightness-[1.05] transition overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600`}>
          {s.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.image} alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover opacity-35" loading="lazy" />
          )}
          <span className="relative flex items-start gap-3">
            <span className="w-11 h-11 rounded-2xl bg-white/15 grid place-items-center shrink-0 animate-wiggle">{ICONS[s.icon]}</span>
            <span className="flex-1 min-w-0">
              <span className="block text-[10px] font-extrabold tracking-[.18em] uppercase opacity-80">{s.eyebrow}</span>
              <span className="block text-lg sm:text-[22px] font-black leading-tight mt-0.5">{s.title}</span>
              <span className="block text-xs sm:text-sm opacity-85 mt-1 leading-relaxed line-clamp-2">{s.sub}</span>
              <span className="inline-block mt-2.5 text-xs font-extrabold bg-white text-brand-900 rounded-full px-3 py-1.5 shadow">{s.cta}</span>
            </span>
          </span>
        </button>

        {/* progress segments */}
        <div className="absolute bottom-2.5 right-4 flex gap-1.5" aria-hidden>
          {slides.map((sl, i) => (
            <button key={sl.id} onClick={() => setIdx(i)} aria-label={`Offer ${i + 1}`} className={`h-1.5 rounded-full transition-all duration-500 ${i === idx ? 'w-6 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70'}`} />
          ))}
        </div>
        {/* auto-play progress bar */}
        <div className="absolute bottom-0 left-0 h-[3px] bg-white/25 w-full" aria-hidden>
          <div key={idx + String(paused)} className="h-full bg-gold-300" style={paused ? { width: '100%' } : { animation: 'offerProg 3.2s linear forwards', width: '0%' }} />
        </div>
        <style>{`@keyframes offerProg { from { width: 0% } to { width: 100% } }`}</style>
      </div>
    </section>
  );
}
