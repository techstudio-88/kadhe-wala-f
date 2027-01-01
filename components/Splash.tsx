'use client';
import { useEffect, useState } from 'react';

/** Cinematic logo splash (~4.8s, tap to skip) — shown only on first visit.
 *  Gold sparks rush in from both sides, the double bangle ring draws itself,
 *  the designer "K" strokes in with a gold glow, then the wordmark settles
 *  underneath with a shine sweep. */
const SPARKS = [
  { side: 'l', top: 22, delay: 0, dur: 1.1 }, { side: 'r', top: 30, delay: 0.15, dur: 1.0 },
  { side: 'l', top: 38, delay: 0.3, dur: 1.2 }, { side: 'r', top: 44, delay: 0.05, dur: 0.9 },
  { side: 'l', top: 52, delay: 0.45, dur: 1.0 }, { side: 'r', top: 58, delay: 0.25, dur: 1.15 },
  { side: 'l', top: 64, delay: 0.1, dur: 0.95 }, { side: 'r', top: 70, delay: 0.4, dur: 1.05 },
  { side: 'l', top: 78, delay: 0.55, dur: 1.1 }, { side: 'r', top: 18, delay: 0.5, dur: 1.0 },
  { side: 'l', top: 16, delay: 0.65, dur: 0.9 }, { side: 'r', top: 82, delay: 0.2, dur: 1.2 },
];

export default function Splash({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 4400);
    const t2 = setTimeout(onDone, 4800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  const letters = 'khanak'.split('');
  return (
    <div onClick={() => { setLeaving(true); setTimeout(onDone, 300); }} role="status" aria-label="Khanak loading"
      className={`fixed inset-0 z-[100] bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 grid place-items-center overflow-hidden cursor-pointer transition-all duration-500 ${leaving ? 'opacity-0 scale-[.98] pointer-events-none' : 'opacity-100'}`}>
      <style>{`
        @keyframes ringDrawC { from { stroke-dashoffset: 440; } to { stroke-dashoffset: 0; } }
        @keyframes kDraw { from { stroke-dashoffset: 100; opacity: 1; } to { stroke-dashoffset: 0; opacity: 1; } }
        @keyframes kGlow { 0%,100% { filter: drop-shadow(0 0 2px rgba(221,180,88,.0)); } 50% { filter: drop-shadow(0 0 14px rgba(221,180,88,.85)); } }
        @keyframes sparkL { 0% { transform: translateX(-42vw) scale(1.4); opacity: 0; } 18% { opacity: 1; } 78% { opacity: 1; } 100% { transform: translateX(0) scale(.2); opacity: 0; } }
        @keyframes sparkR { 0% { transform: translateX(42vw) scale(1.4); opacity: 0; } 18% { opacity: 1; } 78% { opacity: 1; } 100% { transform: translateX(0) scale(.2); opacity: 0; } }
        @keyframes burstC { 0% { transform: scale(.4); opacity: 0; } 12% { opacity: .9; } 100% { transform: scale(2.6); opacity: 0; } }
        @keyframes letterInC { 0% { opacity: 0; transform: translateY(26px) scale(.8); filter: blur(6px); } 60% { opacity: 1; filter: blur(0); } 100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); } }
        @keyframes shineXC { 0% { transform: translateX(-130%) skewX(-18deg); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateX(240%) skewX(-18deg); opacity: 0; } }
        @keyframes fadeUpC { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes barFillC { from { transform: scaleX(0); } to { transform: scaleX(1); } }
      `}</style>

      {/* starfield dust */}
      <div className="absolute inset-0 opacity-40" aria-hidden>
        {[...Array(18)].map((_, i) => (
          <span key={i} className="absolute rounded-full bg-gold-300/50" style={{ width: 2, height: 2, left: `${(i * 53) % 100}%`, top: `${(i * 37) % 100}%` }} />
        ))}
      </div>

      {/* sparks rushing in from both sides */}
      {SPARKS.map((s, i) => (
        <span key={i} aria-hidden
          className="absolute w-2 h-2 rounded-full bg-gold-300 shadow-[0_0_10px_2px_rgba(221,180,88,.8)]"
          style={{ top: `${s.top}%`, left: s.side === 'l' ? '-1%' : 'auto', right: s.side === 'r' ? '-1%' : 'auto', animation: `${s.side === 'l' ? 'sparkL' : 'sparkR'} ${s.dur}s cubic-bezier(.6,.05,.3,1) ${s.delay}s both` }} />
      ))}

      <div className="relative text-center px-6 select-none">
        {/* convergence flash */}
        <span className="absolute left-1/2 top-2 w-40 h-40 -translate-x-1/2 rounded-full bg-gold-400/25 blur-md pointer-events-none" style={{ animation: 'burstC 1s ease-out .95s both' }} aria-hidden />

        {/* logo forms: rings draw, then the K strokes in */}
        <div className="relative w-36 h-36 mx-auto mb-5" style={{ animation: 'kGlow 2.4s ease-in-out 1.4s infinite' }}>
          <svg viewBox="0 0 64 64" className="w-full h-full">
            <circle cx="32" cy="32" r="28.5" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="3" />
            <circle cx="32" cy="32" r="28.5" fill="none" stroke="#ddb458" strokeWidth="3" strokeLinecap="round"
              strokeDasharray="180" strokeDashoffset="180"
              style={{ animation: 'ringDrawC 1.1s cubic-bezier(.65,0,.35,1) .8s forwards', transform: 'rotate(-90deg)', transformOrigin: 'center' }} />
            <circle cx="32" cy="32" r="23.5" fill="none" stroke="rgba(255,255,255,.4)" strokeWidth="1.4"
              strokeDasharray="148" strokeDashoffset="148"
              style={{ animation: 'ringDrawC 1s cubic-bezier(.65,0,.35,1) 1.05s forwards', transform: 'rotate(-90deg)', transformOrigin: 'center' }} />
            <path d="M25 17 V47" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" pathLength={100} strokeDasharray="100" strokeDashoffset="100" style={{ animation: 'kDraw .5s ease-out 1.5s forwards' }} />
            <path d="M41 17 L26.5 31.5" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" pathLength={100} strokeDasharray="100" strokeDashoffset="100" style={{ animation: 'kDraw .45s ease-out 1.85s forwards' }} />
            <path d="M29.5 34 L42 47" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" pathLength={100} strokeDasharray="100" strokeDashoffset="100" style={{ animation: 'kDraw .45s ease-out 2.1s forwards' }} />
            <circle cx="41" cy="17" r="3" fill="#ddb458" style={{ opacity: 0, animation: 'fadeUpC .3s ease 2.25s forwards' }} />
            <circle cx="42" cy="47" r="3" fill="#ddb458" style={{ opacity: 0, animation: 'fadeUpC .3s ease 2.45s forwards' }} />
            <circle cx="26.5" cy="31.5" r="2.6" fill="#ddb458" style={{ opacity: 0, animation: 'fadeUpC .3s ease 2.6s forwards' }} />
          </svg>
        </div>

        {/* wordmark — no full stop */}
        <div className="relative overflow-hidden inline-block" aria-label="khanak">
          <h1 className="text-6xl sm:text-7xl font-black tracking-tight text-white leading-none">
            {letters.map((ch, i) => (
              <span key={i} className="inline-block" style={{ opacity: 0, animation: `letterInC .6s cubic-bezier(.22,1,.36,1) ${2400 + i * 130}ms forwards` }}>{ch}</span>
            ))}
          </h1>
          <span className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent pointer-events-none"
            style={{ left: 0, animation: 'shineXC 1.1s ease 3.3s 1 both' }} aria-hidden />
        </div>

        <p className="mt-3 text-brand-100 text-sm font-semibold tracking-wide" style={{ opacity: 0, animation: 'fadeUpC .7s ease 3.5s forwards' }}>
          Kade · Kangan · Chudi — <span className="text-gold-300">Straight from Firozabad to your home</span>
        </p>

        <div className="mt-7 mx-auto w-48 h-1.5 rounded-full bg-white/15 overflow-hidden" aria-hidden>
          <div className="h-full w-full origin-left rounded-full bg-gradient-to-r from-gold-300 to-gold-500"
            style={{ animation: 'barFillC 4.4s linear .15s both' }} />
        </div>
        <p className="mt-3 text-[11px] text-brand-300 font-semibold tracking-[.25em] uppercase" style={{ opacity: 0, animation: 'fadeUpC .6s ease 1.8s forwards' }}>
          Tap to skip
        </p>
      </div>
    </div>
  );
}
