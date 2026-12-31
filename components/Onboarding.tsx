'use client';
import { useState } from 'react';
import { ArrowRight, Camera, Check, Loader2, MapPin, Mic, ShieldCheck, Volume2 } from 'lucide-react';
import { LANGS, t, type LangId } from '@/lib/i18n';
import { nearestHub, primeMedia, requestCurrentPosition } from '@/lib/geo';
import { useStore } from '@/store/cartStore';

type PermStatus = 'idle' | 'busy' | 'granted' | 'denied';

/** First-run onboarding (shown once, before login):
 *  1) pick your language — the whole screen re-renders in it instantly
 *  2) prime device permissions (location / microphone / camera) with a
 *     plain reason for each; everything stays optional. */
export default function Onboarding({ onDone }: { onDone: () => void }) {
  const lang = useStore((s) => s.lang); const setLang = useStore((s) => s.setLang);
  const setLocation = useStore((s) => s.setLocation);
  const [loc, setLoc] = useState<PermStatus>('idle');
  const [mic, setMic] = useState<PermStatus>('idle');
  const [cam, setCam] = useState<PermStatus>('idle');
  const [locNote, setLocNote] = useState('');

  const allowLocation = async () => {
    setLoc('busy');
    try {
      const { lat, lng } = await requestCurrentPosition();
      const hub = nearestHub(lat, lng);
      setLocation({ pincode: hub.pincode, area: hub.area, city: hub.city, eta: hub.eta, hub: hub.hub });
      setLocNote(`${hub.city} (~${hub.distKm} km) · delivery ${hub.eta}`);
      setLoc('granted');
    } catch (e) { setLoc('denied'); setLocNote(e instanceof Error ? e.message : 'Location unavailable — pincode can be entered later.'); }
  };
  const allowMedia = async (kind: 'audio' | 'video', set: (s: PermStatus) => void) => {
    set('busy');
    try { await primeMedia(kind); set('granted'); } catch { set('denied'); }
  };

  const PermRow = ({ icon, title, desc, status, note, onAllow }: {
    icon: React.ReactNode; title: string; desc: string; status: PermStatus; note?: string; onAllow: () => void;
  }) => (
    <div className="flex items-center gap-3 bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl px-3.5 py-3 transition-colors">
      <span className={`w-10 h-10 rounded-xl grid place-items-center shrink-0 ${status === 'granted' ? 'bg-emerald-500 text-white' : 'bg-gold-400/20 text-gold-300'}`}>{icon}</span>
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-extrabold text-white">{title}</span>
        <span className="block text-xs text-brand-100/80 leading-snug">{status === 'granted' && note ? note : desc}</span>
      </span>
      {status === 'granted'
        ? <span className="flex items-center gap-1 text-xs font-extrabold text-emerald-300 shrink-0" role="status"><Check size={15} /> Allowed</span>
        : (
          <button onClick={onAllow} disabled={status === 'busy'} className="shrink-0 px-3.5 py-2 rounded-lg bg-white text-brand-900 text-xs font-extrabold hover:bg-gold-100 disabled:opacity-60 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300">
            {status === 'busy' ? <Loader2 size={14} className="animate-spin" /> : status === 'denied' ? 'Try again' : 'Allow'}
          </button>
        )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-950 via-brand-900 to-brand-800 relative overflow-hidden overflow-y-auto">
      <div className="absolute -right-14 top-20 w-52 h-52 rounded-full border-[14px] border-gold-400/15 animate-floaty" aria-hidden />
      <div className="absolute -left-10 bottom-24 w-36 h-36 rounded-full border-[10px] border-white/10 animate-floaty" style={{ animationDelay: '.7s' }} aria-hidden />

      <div className="relative max-w-xl mx-auto px-4 py-8 sm:py-12">
        <div className="text-center animate-rise">
          <span className="relative inline-grid place-items-center w-16 h-16 mb-3">
            <span className="absolute inset-0 rounded-full border-[5px] border-gold-400 animate-[checkDraw_.6s_ease_both]" />
            <span className="absolute inset-[13px] rounded-full border-[3px] border-brand-200" />
            <span className="font-black text-white text-xl">K</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-white">{t(lang, 'welcome')}! <span className="text-gold-300">Khanak</span> mein swagat hai</h1>
          <p className="text-sm text-brand-100/85 mt-1.5">Pehle apni bhasha chuno, phir kuch chhoti permissions — bas, shopping shuru.</p>
        </div>

        <section aria-label={t(lang, 'language')} className="mt-6 animate-rise" style={{ animationDelay: '120ms' }}>
          <h2 className="text-xs font-extrabold tracking-[.18em] uppercase text-gold-300 mb-2">1 · {t(lang, 'language')} / भाषा चुनें</h2>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2" role="radiogroup" aria-label={t(lang, 'language')}>
            {LANGS.map((l) => {
              const active = lang === l.id;
              return (
                <button key={l.id} role="radio" aria-checked={active} onClick={() => setLang(l.id)}
                  className={`relative rounded-2xl px-2 py-3 text-center border-2 transition-all duration-200 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 ${active ? 'bg-gold-400 border-gold-400 text-brand-950 shadow-pop scale-[1.03]' : 'bg-white/10 border-white/15 text-white hover:bg-white/20 hover:border-gold-300/50'}`}>
                  <span className="block font-extrabold text-[15px] leading-tight">{l.native}</span>
                  <span className={`block text-[10px] font-semibold ${active ? 'text-brand-800' : 'text-brand-200'}`}>{l.label}</span>
                  {active && <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-brand-700 text-white grid place-items-center animate-pop"><Check size={12} /></span>}
                </button>
              );
            })}
          </div>
        </section>

        <section className="mt-6 animate-rise" style={{ animationDelay: '240ms' }} aria-label="Permissions">
          <h2 className="text-xs font-extrabold tracking-[.18em] uppercase text-gold-300 mb-2">2 · Permissions <span className="normal-case tracking-normal text-brand-200 font-semibold">(optional — baad mein kabhi bhi de sakte ho)</span></h2>
          <div className="space-y-2">
            <PermRow icon={<MapPin size={18} />} title={t(lang, 'useMyLocation')}
              desc="Sabse nazdeek hub se delivery estimate aur sahi ETA milega." status={loc} note={locNote} onAllow={allowLocation} />
            <PermRow icon={<Mic size={18} />} title="Microphone — voice search"
              desc='Search bar mein bolkar bangles dhundho ("red chudi").' status={mic}
              onAllow={() => allowMedia('audio', setMic)} />
            <PermRow icon={<Camera size={18} />} title="Camera — lehenga photo match"
              desc="Outfit ki photo se exact-shade bangles banao." status={cam}
              onAllow={() => allowMedia('video', setCam)} />
          </div>
          {loc === 'denied' && <p className="text-[11px] text-brand-200 mt-2 flex items-center gap-1.5"><Volume2 size={12} /> Koi baat nahi — app khulne ke baad location picker se pincode daal sakte ho.</p>}
        </section>

        <div className="mt-7 animate-rise" style={{ animationDelay: '360ms' }}>
          <button onClick={onDone} className="w-full py-4 rounded-2xl bg-gradient-to-r from-gold-400 to-gold-500 hover:brightness-110 text-brand-950 font-black text-base shadow-pop flex items-center justify-center gap-2 active:scale-[.98] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-200">
            Continue <ArrowRight size={18} />
          </button>
          <button onClick={onDone} className="w-full mt-2 py-2 text-sm font-bold text-brand-100/80 hover:text-white underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 rounded-lg">
            {t(lang, 'guest')}
          </button>
          <p className="text-[11px] text-center text-brand-200/70 mt-2 flex items-center justify-center gap-1.5">
            <ShieldCheck size={12} /> Permissions sirf tab kaam aayengi jab tum woh feature use karoge.
          </p>
        </div>
      </div>
    </div>
  );
}
