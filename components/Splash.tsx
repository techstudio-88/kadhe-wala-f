'use client';
import { useEffect, useState } from 'react';

/** Blinkit/Flipkart-Mint-style app-open splash: bangle rings assemble,
 *  the wordmark letters stagger in, then the splash slides away.
 *  Tap anywhere to skip. Duration ~2.4s. */
export default function Splash({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 2050);
    const t2 = setTimeout(onDone, 2450);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  const letters = 'khanak'.split('');
  return (
    <div onClick={() => { setLeaving(true); setTimeout(onDone, 250); }} role="status" aria-label="Khanak loading"
      className={`fixed inset-0 z-[100] bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 grid place-items-center overflow-hidden cursor-pointer transition-all duration-500 ${leaving ? 'opacity-0 -translate-y-8 pointer-events-none' : 'opacity-100'}`}>
      {/* ambient floating bangles */}
      <div className="absolute -left-10 top-16 w-44 h-44 rounded-full border-[14px] border-gold-400/20 animate-floaty" aria-hidden />
      <div className="absolute -right-8 bottom-24 w-32 h-32 rounded-full border-[10px] border-white/10 animate-floaty" style={{ animationDelay: '.6s' }} aria-hidden />
      <div className="absolute right-[18%] top-10 w-14 h-14 rounded-full border-8 border-brand-300/30 animate-spinSlow" aria-hidden />

      <div className="relative text-center px-6">
        {/* assembling rings */}
        <div className="relative w-28 h-28 mx-auto mb-5">
          <span className="absolute inset-0 rounded-full border-[7px] border-gold-400 animate-ringpulse" aria-hidden />
          <span className="absolute inset-0 rounded-full border-[7px] border-gold-400/70 animate-ringpulse" style={{ animationDelay: '.5s' }} aria-hidden />
          <span className="absolute inset-0 rounded-full border-[7px] border-gold-300 shadow-[0_0_40px_rgba(221,180,88,.5)] animate-[checkDraw_.7s_cubic-bezier(.34,1.56,.64,1)_both]" aria-hidden />
          <span className="absolute inset-[22px] rounded-full border-4 border-brand-200/80 animate-spinSlow" aria-hidden />
          <span className="absolute inset-[38px] rounded-full bg-brand-700 grid place-items-center text-gold-200 font-black text-lg animate-pop" aria-hidden>K</span>
        </div>

        <h1 className="text-5xl sm:text-6xl font-black tracking-tight text-white" aria-label="khanak">
          {letters.map((ch, i) => (
            <span key={i} className="inline-block animate-rise" style={{ animationDelay: `${120 + i * 110}ms` }}>{ch}</span>
          ))}
          <span className="inline-block text-gold-400 animate-bounceCart" style={{ animationDelay: '900ms' }}>.</span>
        </h1>
        <p className="mt-2 text-brand-100 text-sm font-semibold tracking-wide animate-rise" style={{ animationDelay: '950ms' }}>
          Kade · Kangan · Chudi — <span className="text-gold-300">15 minutes mein ghar tak</span>
        </p>
        <div className="mt-6 mx-auto w-44 h-1.5 rounded-full bg-white/15 overflow-hidden" aria-hidden>
          <div className="h-full w-full origin-left bg-gradient-to-r from-gold-300 to-gold-500 rounded-full transition-transform duration-[1900ms] ease-out" style={{ transform: 'scaleX(1)', transitionProperty: 'transform', transformOrigin: 'left' }} />
        </div>
        <p className="mt-3 text-[11px] text-brand-300 font-semibold tracking-[.25em] uppercase animate-fadein" style={{ animationDelay: '1200ms' }}>Firozabad Karkhana · Live</p>
      </div>
    </div>
  );
}
