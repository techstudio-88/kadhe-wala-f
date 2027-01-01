'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BadgePercent, Camera, ChevronLeft, ChevronRight, Factory, Gift } from 'lucide-react';
import { t, type LangId } from '@/lib/i18n';

/** Auto-sliding "Offers for you" carousel: full-bleed photos with a readable
 *  gradient panel, solid icon badge, CTA pill, swipe + arrows + progress. */
export interface OfferSlide { id: string; eyebrow: string; title: string; sub: string; cta: string; cls: string; icon: 'camera' | 'factory' | 'gift' | 'percent'; onClick: () => void; image?: string }

const ICONS = { camera: <Camera size={19} />, factory: <Factory size={19} />, gift: <Gift size={19} />, percent: <BadgePercent size={19} /> };

export default function OfferCarousel({ slides, lang, heading }: { slides: OfferSlide[]; lang: LangId; heading?: string }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((n: number) => setIdx((i) => (i + n + slides.length) % slides.length), [slides.length]);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => go(1), 3400);
    return () => clearInterval(t);
  }, [paused, go, idx]);

  if (!slides || slides.length === 0) return null;
  const s = slides[idx % slides.length];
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
        <button key={s.id} onClick={s.onClick} className="relative w-full text-left text-white animate-slideOffers hover:brightness-[1.04] transition overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600" aria-label={`${s.title} — ${s.cta}`}>
          <span className={`absolute inset-0 bg-gradient-to-br ${s.cls}`} aria-hidden />
          {s.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={s.image} alt="" aria-hidden className="absolute inset-y-0 right-0 w-[62%] sm:w-[52%] h-full object-cover [mask-image:linear-gradient(to_right,transparent_0%,black_42%)]" loading="lazy" />
          )}
          <span className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" aria-hidden />
          <span className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white text-brand-800 grid place-items-center shadow-pop shrink-0" aria-hidden>{ICONS[s.icon]}</span>
          <span className="relative flex flex-col justify-center h-[7.5rem] sm:h-44 p-3.5 sm:p-5 max-w-[82%] sm:max-w-[66%]">
            <span className="block text-[10px] font-extrabold tracking-[.18em] uppercase text-gold-300">{s.eyebrow}</span>
            <span className="block text-lg sm:text-2xl font-black leading-tight mt-0.5 sm:mt-1">{s.title}</span>
            <span className="block text-[11px] sm:text-sm text-white/85 mt-0.5 sm:mt-1 leading-snug sm:leading-relaxed line-clamp-2">{s.sub}</span>
            <span className="inline-flex self-start items-center mt-2 sm:mt-3 text-[11px] sm:text-xs font-extrabold bg-white text-brand-900 rounded-full px-3 sm:px-3.5 py-1 sm:py-1.5 shadow">{s.cta}</span>
          </span>
        </button>

        <div className="absolute bottom-2.5 right-4 flex gap-1.5" aria-hidden>
          {slides.map((sl, i) => (
            <button key={sl.id} onClick={() => setIdx(i)} aria-label={`Offer ${i + 1}`} className={`h-1.5 rounded-full transition-all duration-500 ${i === idx ? 'w-6 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/70'}`} />
          ))}
        </div>
        <div className="absolute bottom-0 left-0 h-[3px] bg-white/20 w-full" aria-hidden>
          <div key={idx + String(paused)} className="h-full bg-gold-300" style={paused ? { width: '100%' } : { animation: 'offerProg 3.4s linear forwards', width: '0%' }} />
        </div>
        <style>{`@keyframes offerProg { from { width: 0% } to { width: 100% } }`}</style>
      </div>
    </section>
  );
}
