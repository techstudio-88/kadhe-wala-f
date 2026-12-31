'use client';
import { useState } from 'react';
import { Camera, Eye, EyeOff, Factory, Gift, Globe, Loader2, Lock, LogIn, Mail, Phone, User, UserPlus, X } from 'lucide-react';
import { loginUser, signupUser } from '@/lib/auth';
import { LANGS, langLabel, t, type LangId } from '@/lib/i18n';
import OfferCarousel, { type OfferSlide } from './OfferCarousel';

/** App-open login / signup screen (post-splash). Animated tab switch,
 *  sliding offer cards, language picker, demo-seeded account, guest path. */
export default function AuthScreen({ lang, setLang, onAuthed, onGuest, onOpenShade }: {
  lang: LangId; setLang: (l: LangId) => void;
  onAuthed: (u: { name: string; email: string; phone: string }) => void;
  onGuest: () => void; onOpenShade: () => void;
}) {
  const [tab, setTab] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [phone, setPhone] = useState('');
  const [password, setPassword] = useState(''); const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [langOpen, setLangOpen] = useState(false);
  const [shake, setShake] = useState(0);

  const fail = (m: string) => { setErr(m); setShake((s) => s + 1); };

  const submit = async () => {
    setErr(''); setBusy(true);
    const res = tab === 'login'
      ? await loginUser(email, password)
      : await signupUser(name, email, phone, password);
    setBusy(false);
    if (!res.ok || !res.user) return fail(res.msg);
    onAuthed(res.user);
  };

  const slides: OfferSlide[] = [
    { id: 'shade', eyebrow: 'Custom · 24–48H', title: t(lang, 'hero1t'), sub: t(lang, 'hero1s'), cta: t(lang, 'hero1c'), cls: 'from-violet-700 via-purple-600 to-fuchsia-500', icon: 'camera', onClick: onOpenShade },
    { id: 'karkhana', eyebrow: 'Firozabad Direct', title: t(lang, 'hero2t'), sub: t(lang, 'hero2s'), cta: t(lang, 'hero2c'), cls: 'from-teal-600 via-emerald-600 to-green-500', icon: 'factory', onClick: onGuest },
    { id: 'box', eyebrow: 'Bridal Keepsake', title: t(lang, 'hero3t'), sub: t(lang, 'hero3s'), cta: t(lang, 'hero3c'), cls: 'from-orange-600 via-amber-600 to-yellow-500', icon: 'gift', onClick: onGuest },
  ];

  const field = 'w-full border rounded-xl pl-10 pr-3 py-3 text-sm bg-white outline-none focus:ring-2 focus:ring-brand-600 placeholder:text-neutral-400';

  return (
    <div className="min-h-screen bg-gradient-to-b from-brand-950 via-brand-900 to-brand-800 relative overflow-hidden">
      <div className="absolute -left-16 top-24 w-56 h-56 rounded-full border-[16px] border-gold-400/15 animate-floaty" aria-hidden />
      <div className="absolute -right-10 bottom-32 w-40 h-40 rounded-full border-[12px] border-white/10 animate-floaty" style={{ animationDelay: '.8s' }} aria-hidden />
      <div className="absolute right-[22%] top-8 w-16 h-16 rounded-full border-8 border-brand-300/25 animate-spinSlow" aria-hidden />

      <div className="relative max-w-6xl mx-auto px-4 py-6 sm:py-10 grid lg:grid-cols-2 gap-6 items-center min-h-screen">
        <div className="text-white order-1">
          <div className="flex items-center gap-2.5 animate-rise">
            <span className="relative w-11 h-11 shrink-0">
              <span className="absolute inset-0 rounded-full border-[6px] border-gold-400 animate-[checkDraw_.6s_ease_both]" />
              <span className="absolute inset-[9px] rounded-full border-[3px] border-brand-200" />
            </span>
            <span>
              <span className="block text-3xl font-black leading-none">khanak<span className="text-gold-400">.</span></span>
              <span className="text-[11px] font-bold tracking-[.2em] uppercase text-brand-200">{t(lang, 'tagline')}</span>
            </span>
            <span className="ml-auto relative">
              <button onClick={() => setLangOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={langOpen} className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 rounded-full px-3 py-2 text-xs font-extrabold focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300">
                <Globe size={14} className="text-gold-300" /> {langLabel(lang)}
              </button>
              {langOpen && (
                <div className="absolute right-0 top-[calc(100%+8px)] w-48 bg-white text-neutral-800 rounded-2xl shadow-pop border border-brand-100 overflow-hidden z-20 max-h-72 overflow-y-auto animate-rise" role="listbox" aria-label={t(lang, 'language')}>
                  {LANGS.map((l) => (
                    <button key={l.id} role="option" aria-selected={lang === l.id} onClick={() => { setLang(l.id); setLangOpen(false); }}
                      className={`w-full flex justify-between px-3.5 py-2.5 text-sm font-semibold hover:bg-brand-50 text-left ${lang === l.id ? 'text-brand-800 bg-brand-50' : ''}`}>
                      <span>{l.native}</span><span className="text-neutral-400 text-xs">{l.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-black leading-tight mt-6 animate-rise" style={{ animationDelay: '120ms' }}>
            {t(lang, 'welcome')}{email ? `, ${email.split('@')[0]}` : ''}! <span className="text-gold-300">Kade, kangan aur chudi</span> — ab poore Bharat mein, ghar baithe.
          </h2>
          <p className="text-sm text-brand-100 mt-2 max-w-md animate-rise" style={{ animationDelay: '220ms' }}>
            Firozabad karkhana se seedha tumhare haath tak. Lehenga-match custom sets, engraved velvet boxes aur instant hub delivery.
          </p>

          <div className="mt-6 animate-rise" style={{ animationDelay: '320ms' }}>
            <OfferCarousel slides={slides} lang={lang} />
          </div>
        </div>

        <div key={shake} className="order-2 animate-rise" style={{ animationDelay: '180ms' }}>
          <div className={`bg-cream rounded-3xl shadow-pop p-5 sm:p-6 ${shake ? 'animate-wiggle' : ''}`} style={shake ? { animationIterationCount: 1 } : undefined}>
            <div className="grid grid-cols-2 bg-brand-50 border border-brand-100 rounded-2xl p-1" role="tablist" aria-label="Login or signup">
              <button role="tab" aria-selected={tab === 'login'} onClick={() => { setTab('login'); setErr(''); }} className={`py-2.5 rounded-xl text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all ${tab === 'login' ? 'bg-brand-700 text-white shadow' : 'text-brand-800 hover:bg-white'}`}><LogIn size={15} />{t(lang, 'loginBtn')}</button>
              <button role="tab" aria-selected={tab === 'signup'} onClick={() => { setTab('signup'); setErr(''); }} className={`py-2.5 rounded-xl text-sm font-extrabold flex items-center justify-center gap-1.5 transition-all ${tab === 'signup' ? 'bg-brand-700 text-white shadow' : 'text-brand-800 hover:bg-white'}`}><UserPlus size={15} />{t(lang, 'signupBtn')}</button>
            </div>

            <h3 className="text-xl font-black mt-4 animate-fadein" key={tab}>{tab === 'login' ? t(lang, 'loginTitle') : t(lang, 'signupTitle')}</h3>
            <p className="text-sm text-neutral-500 animate-fadein" key={tab + 's'}>{tab === 'login' ? t(lang, 'loginSub') : t(lang, 'signupSub')}</p>

            <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); submit(); }}>
              {tab === 'signup' && (
                <div className="relative animate-rise">
                  <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t(lang, 'fName')} aria-label={t(lang, 'fName')} autoComplete="name" className={field} />
                </div>
              )}
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t(lang, 'fEmail')} aria-label={t(lang, 'fEmail')} autoComplete="email" className={field} />
              </div>
              {tab === 'signup' && (
                <div className="relative animate-rise">
                  <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, '').slice(0, 11))} placeholder={t(lang, 'phoneOptional')} aria-label={t(lang, 'phoneOptional')} inputMode="tel" autoComplete="tel" className={field} />
                </div>
              )}
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t(lang, 'fPassword')} aria-label={t(lang, 'fPassword')} autoComplete={tab === 'login' ? 'current-password' : 'new-password'} className={field + ' pr-11'} />
                <button type="button" onClick={() => setShowPw((s) => !s)} aria-label={showPw ? 'Hide password' : 'Show password'} className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-neutral-400 hover:text-brand-700">{showPw ? <EyeOff size={17} /> : <Eye size={17} />}</button>
              </div>

              {err && (
                <p role="alert" className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5 flex items-center gap-2 animate-rise">
                  <X size={14} className="shrink-0" />{err}
                </p>
              )}

              <button type="submit" disabled={busy} className="w-full py-3.5 rounded-xl bg-gradient-to-r from-brand-700 to-brand-600 hover:from-brand-800 hover:to-brand-700 text-white font-extrabold shadow-card disabled:opacity-60 flex items-center justify-center gap-2 active:scale-[.98] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                {busy ? <><Loader2 size={18} className="animate-spin" />{tab === 'login' ? 'Logging in…' : 'Creating account…'}</> : tab === 'login' ? <><LogIn size={18} />{t(lang, 'loginBtn')}</> : <><UserPlus size={18} />{t(lang, 'signupBtn')}</>}
              </button>
            </form>

            <button onClick={onGuest} className="mt-3 w-full py-2.5 text-sm font-bold text-brand-700 hover:underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-lg">
              {t(lang, 'guest')} →
            </button>
            <p className="text-[11px] text-center text-neutral-400 mt-1">Demo store — accounts save on this device & sync to Supabase when keys are configured.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
