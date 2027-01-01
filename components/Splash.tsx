'use client';
import { useEffect, useRef, useState } from 'react';

/** App-opening splash, choreographed exactly like the reference video:
 *  solid brand screen → the two halves of the mark fly in from opposite
 *  corners, rotating and settling into the double-ring logo → the ring
 *  lockup shifts left as the "khanak" wordmark slides in beside it →
 *  a diagonal wipe exits into the app. ~3.4s total, tap to skip. */
export default function Splash({ onDone }: { onDone: () => void }) {
  const [exit, setExit] = useState<'none' | 'wipe' | 'fade'>('none');
  const doneRef = useRef(false);
  const finish = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  };

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      const t = setTimeout(finish, 450);
      return () => clearTimeout(t);
    }
    const t1 = setTimeout(() => setExit('wipe'), 2800);
    const t2 = setTimeout(finish, 3450);
    return () => { clearTimeout(t1); clearTimeout(t2); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const skip = () => {
    if (exit !== 'none') return;
    setExit('fade');
    setTimeout(finish, 260);
  };

  const letters = 'khanak'.split('');
  return (
    <div onClick={skip} role="status" aria-label="Khanak loading"
      className="fixed inset-0 z-[100] bg-brand-900 grid place-items-center overflow-hidden cursor-pointer"
      style={exit === 'wipe'
        ? { animation: 'splashWipe .65s cubic-bezier(.7,0,.25,1) both' }
        : exit === 'fade'
          ? { animation: 'splashFade .26s ease both' }
          : undefined}>
      <style>{`
        @keyframes splashWipe { from { clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%); } to { clip-path: polygon(0% 0%, 100% 0%, 100% -30%, -30% 65%); } }
        @keyframes splashFade { from { opacity: 1; } to { opacity: 0; } }
        @keyframes arcTR { 0% { opacity: 0; transform: translate(26px,-26px) rotate(-130deg) scale(.72); } 55% { opacity: 1; } 100% { opacity: 1; transform: translate(0,0) rotate(0deg) scale(1); } }
        @keyframes arcBL { 0% { opacity: 0; transform: translate(-26px,26px) rotate(130deg) scale(.72); } 55% { opacity: 1; } 100% { opacity: 1; transform: translate(0,0) rotate(0deg) scale(1); } }
        @keyframes ringIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes kDraw2 { from { stroke-dashoffset: 100; } to { stroke-dashoffset: 0; } }
        @keyframes dotPop2 { 0% { opacity: 0; transform: scale(.3); } 70% { transform: scale(1.35); } 100% { opacity: 1; transform: scale(1); } }
        @keyframes lockShift { from { transform: translateX(54px); } to { transform: translateX(0); } }
        @keyframes wordIn { from { opacity: 0; transform: translateX(-18px); filter: blur(4px); } to { opacity: 1; transform: translateX(0); filter: blur(0); } }
        @keyframes markGlow { from { filter: drop-shadow(0 0 3px rgba(221,180,88,.25)); } to { filter: drop-shadow(0 0 12px rgba(221,180,88,.65)); } }
        @keyframes skipHint { from { opacity: 0; } to { opacity: 1; } }
      `}</style>

      {/* faint centre glow so the mark feels lit, screen stays flat like the video */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[26rem] h-[26rem] rounded-full bg-brand-800/50 blur-3xl" aria-hidden />

      <div className="relative flex items-center gap-3.5 px-6 select-none">
        {/* mark — two ring halves fly in from opposite corners and settle */}
        <div className="relative w-[4.5rem] h-[4.5rem] shrink-0"
          style={{ animation: 'lockShift .7s cubic-bezier(.22,1,.36,1) 1.5s both, markGlow 1.3s ease-in-out 2.3s infinite alternate' }}>
          <svg viewBox="0 0 64 64" className="w-full h-full overflow-visible" aria-hidden>
            {/* top-right half of the gold ring flies in */}
            <g style={{ animation: 'arcTR .95s cubic-bezier(.22,1,.36,1) .55s both', transformOrigin: '32px 32px' }}>
              <circle cx="32" cy="32" r="28.5" fill="none" stroke="#ddb458" strokeWidth="3" strokeLinecap="round"
                pathLength={100} strokeDasharray="52 48" strokeDashoffset="4" transform="rotate(-38 32 32)" />
            </g>
            {/* bottom-left half flies in from the opposite corner */}
            <g style={{ animation: 'arcBL .95s cubic-bezier(.22,1,.36,1) .55s both', transformOrigin: '32px 32px' }}>
              <circle cx="32" cy="32" r="28.5" fill="none" stroke="#ddb458" strokeWidth="3" strokeLinecap="round"
                pathLength={100} strokeDasharray="52 48" strokeDashoffset="-48" transform="rotate(-38 32 32)" />
            </g>
            {/* inner ring fades as the halves meet */}
            <circle cx="32" cy="32" r="23.5" fill="none" stroke="rgba(255,255,255,.45)" strokeWidth="1.4"
              style={{ opacity: 0, animation: 'ringIn .6s ease 1.25s both' }} />
            {/* K strokes in once the ring has formed */}
            <path d="M25 17 V47" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" pathLength={100} strokeDasharray="100" strokeDashoffset="100" style={{ animation: 'kDraw2 .45s ease-out 1.05s both' }} />
            <path d="M41 17 L26.5 31.5" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" pathLength={100} strokeDasharray="100" strokeDashoffset="100" style={{ animation: 'kDraw2 .4s ease-out 1.35s both' }} />
            <path d="M29.5 34 L42 47" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" pathLength={100} strokeDasharray="100" strokeDashoffset="100" style={{ animation: 'kDraw2 .4s ease-out 1.55s both' }} />
            <circle cx="41" cy="17" r="3" fill="#ddb458" style={{ opacity: 0, transformOrigin: '41px 17px', animation: 'dotPop2 .35s cubic-bezier(.34,1.56,.64,1) 1.8s both' }} />
            <circle cx="42" cy="47" r="3" fill="#ddb458" style={{ opacity: 0, transformOrigin: '42px 47px', animation: 'dotPop2 .35s cubic-bezier(.34,1.56,.64,1) 1.92s both' }} />
            <circle cx="26.5" cy="31.5" r="2.6" fill="#ddb458" style={{ opacity: 0, transformOrigin: '26.5px 31.5px', animation: 'dotPop2 .35s cubic-bezier(.34,1.56,.64,1) 2.02s both' }} />
          </svg>
        </div>

        {/* wordmark slides in beside the mark — plain "khanak", no full stop */}
        <h1 className="text-5xl sm:text-6xl font-black tracking-tight text-white leading-none" aria-label="khanak">
          {letters.map((ch, i) => (
            <span key={i} aria-hidden className="inline-block" style={{ opacity: 0, animation: `wordIn .5s cubic-bezier(.22,1,.36,1) ${1650 + i * 75}ms both` }}>{ch}</span>
          ))}
        </h1>
      </div>

      <p className="absolute bottom-8 inset-x-0 text-center text-[11px] font-semibold tracking-[.25em] uppercase text-white/45"
        style={{ opacity: 0, animation: 'skipHint .6s ease 1.1s both' }} aria-hidden>
        Tap to skip
      </p>
    </div>
  );
}
