'use client';
import { useEffect, useState } from 'react';

/** 5-second logo-only splash.
 *  Phase 1 (0–1.6s): gold bangle rings DRAW themselves (SVG stroke).
 *  Phase 2 (0.9–2.4s): the "khanak." wordmark letters stagger in.
 *  Phase 3 (~2.6s): a shine sweep crosses the wordmark; tagline fades up.
 *  Phase 4 (0–4.6s): slim progress bar fills the whole duration.
 *  Tap anywhere to skip. */
export default function Splash({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const t1 = setTimeout(() => setLeaving(true), 4600);
    const t2 = setTimeout(onDone, 5020);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onDone]);

  const letters = 'khanak'.split('');
  return (
    <div onClick={() => { setLeaving(true); setTimeout(onDone, 300); }} role="status" aria-label="Khanak loading"
      className={`fixed inset-0 z-[100] bg-gradient-to-br from-brand-950 via-brand-900 to-brand-800 grid place-items-center overflow-hidden cursor-pointer transition-all duration-500 ${leaving ? 'opacity-0 scale-[.98] pointer-events-none' : 'opacity-100'}`}>
      <style>{`
        @keyframes ringDraw { from { stroke-dashoffset: 440; } to { stroke-dashoffset: 0; } }
        @keyframes ringDraw2 { from { stroke-dashoffset: 330; } to { stroke-dashoffset: 0; } }
        @keyframes letterIn { 0% { opacity: 0; transform: translateY(26px) scale(.8); filter: blur(6px); } 60% { opacity: 1; filter: blur(0); } 100% { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); } }
        @keyframes shineX { 0% { transform: translateX(-130%) skewX(-18deg); opacity: 0; } 15% { opacity: 1; } 100% { transform: translateX(240%) skewX(-18deg); opacity: 0; } }
        @keyframes dotBounce { 0%,100% { transform: translateY(0); } 40% { transform: translateY(-14px); } 70% { transform: translateY(2px); } }
        @keyframes fadeUpLate { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes barFill { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        @keyframes spinRing { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>

      <div className="text-center px-6 select-none">
        {/* Phase 1 — self-drawing bangle rings */}
        <div className="relative w-32 h-32 mx-auto mb-6">
          <svg viewBox="0 0 140 140" className="w-full h-full">
            <circle cx="70" cy="70" r="62" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="7" />
            <circle cx="70" cy="70" r="62" fill="none" stroke="#ddb458" strokeWidth="7" strokeLinecap="round"
              strokeDasharray="390" strokeDashoffset="390"
              style={{ animation: 'ringDraw 1.5s cubic-bezier(.65,0,.35,1) .1s forwards', transform: 'rotate(-90deg)', transformOrigin: 'center' }} />
            <circle cx="70" cy="70" r="46" fill="none" stroke="#f6c3cf" strokeWidth="5" strokeLinecap="round"
              strokeDasharray="290" strokeDashoffset="290"
              style={{ animation: 'ringDraw2 1.3s cubic-bezier(.65,0,.35,1) .55s forwards', transform: 'rotate(-90deg)', transformOrigin: 'center' }} />
            <g style={{ animation: 'spinRing 9s linear infinite', transformOrigin: 'center' }}>
              <circle cx="70" cy="70" r="54" fill="none" stroke="rgba(221,180,88,.55)" strokeWidth="2.5" strokeDasharray="2 10" strokeLinecap="round" />
            </g>
            <text x="70" y="82" textAnchor="middle" fontSize="30" fontWeight="900" fill="#fff" fontFamily="system-ui, sans-serif"
              style={{ opacity: 0, animation: 'fadeUpLate .6s ease 1.15s forwards' }}>K</text>
          </svg>
        </div>

        {/* Phase 2 — wordmark letters */}
        <div className="relative overflow-hidden inline-block" aria-label="khanak">
          <h1 className="text-6xl sm:text-7xl font-black tracking-tight text-white leading-none">
            {letters.map((ch, i) => (
              <span key={i} className="inline-block" style={{ opacity: 0, animation: `letterIn .65s cubic-bezier(.22,1,.36,1) ${900 + i * 140}ms forwards` }}>{ch}</span>
            ))}
            <span className="inline-block text-gold-400" style={{ opacity: 0, animation: 'dotBounce .9s ease 2.3s 2, letterIn .5s ease 2.2s forwards' }}>.</span>
          </h1>
          {/* Phase 3 — shine sweep */}
          <span className="absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent pointer-events-none"
            style={{ left: 0, animation: 'shineX 1.1s ease 2.7s 1 both' }} aria-hidden />
        </div>

        <p className="mt-3 text-brand-100 text-sm font-semibold tracking-wide" style={{ opacity: 0, animation: 'fadeUpLate .7s ease 2.9s forwards' }}>
          Kade · Kangan · Chudi — <span className="text-gold-300">Firozabad se seedha tumhare ghar tak</span>
        </p>

        {/* Phase 4 — 4.6s progress */}
        <div className="mt-7 mx-auto w-48 h-1.5 rounded-full bg-white/15 overflow-hidden" aria-hidden>
          <div className="h-full w-full origin-left rounded-full bg-gradient-to-r from-gold-300 to-gold-500"
            style={{ animation: 'barFill 4.6s linear .1s both' }} />
        </div>
        <p className="mt-3 text-[11px] text-brand-300 font-semibold tracking-[.25em] uppercase" style={{ opacity: 0, animation: 'fadeUpLate .6s ease 1.4s forwards' }}>
          Tap to skip
        </p>
      </div>
    </div>
  );
}
