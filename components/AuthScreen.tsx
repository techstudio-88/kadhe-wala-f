'use client';
import { useState } from 'react';
import { Camera, Eye, EyeOff, Factory, Globe, Loader2, Lock, LogIn, Mail, Phone, ShieldCheck, Truck, User, UserPlus, X } from 'lucide-react';
import { loginUser, signupUser } from '@/lib/auth';
import { LANGS, langLabel, t, type LangId } from '@/lib/i18n';
import { KHANAK_EMAIL, KHANAK_WHATSAPP } from '@/components/WhatsAppFloat';
import LogoMark from '@/components/LogoMark';

/** App-open login / signup screen (first visit only — skipped once the
 *  visitor has signed in or continued as guest). Clean white layout with
 *  a brand panel, language picker and demo-seeded account. */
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

  const googleLogin = async () => {
    setErr(''); setBusy(true);
    try {
      const res = await fetch('/api/auth/google?mode=json', { headers: { accept: 'application/json' } });
      const data = await res.json().catch(() => null);
      if (data?.url) { window.location.href = data.url; return; }
      setErr(data?.error || 'Google login is not configured yet — please log in with email.'); setBusy(false);
    } catch { setErr('Google login could not start — please try email login.'); setBusy(false); }
  };

  const [otpPhone, setOtpPhone] = useState(''); const [otpCode, setOtpCode] = useState('');
  const [otpStage, setOtpStage] = useState<'enter' | 'code'>('enter');
  const [otpBusy, setOtpBusy] = useState(false); const [otpMsg, setOtpMsg] = useState('');

  const sendOtp = async () => {
    const ph = otpPhone.replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '').replace(/^0/, '');
    if (!/^[6-9]\d{9}$/.test(ph)) return setOtpMsg('Enter a valid 10-digit mobile number.');
    setOtpPhone(ph); setOtpBusy(true); setOtpMsg('');
    try {
      const r = await fetch('/api/otp/send', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: ph }) });
      const d = await r.json().catch(() => ({}));
      setOtpBusy(false);
      if (!r.ok) return setOtpMsg(d.error || 'OTP could not be sent. Please try again.');
      setOtpStage('code');
      setOtpMsg(d.demoCode ? `Demo mode: your OTP is ${d.demoCode}.` : `OTP sent on WhatsApp to +91 ${ph}.`);
    } catch { setOtpBusy(false); setOtpMsg('Network error — please try again.'); }
  };

  const verifyOtpLogin = async () => {
    if (!/^\d{6}$/.test(otpCode)) return setOtpMsg('Enter the 6-digit OTP from WhatsApp.');
    setOtpBusy(true); setOtpMsg('');
    try {
      const r = await fetch('/api/otp/verify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: otpPhone, code: otpCode }) });
      const d = await r.json().catch(() => ({}));
      setOtpBusy(false);
      if (!r.ok) return setOtpMsg(d.error || 'Invalid OTP.');
      onAuthed({ name: '', email: '', phone: otpPhone });
    } catch { setOtpBusy(false); setOtpMsg('Network error — please try again.'); }
  };

  const field = 'w-full border rounded-xl pl-10 pr-3 py-3 text-base sm:text-sm bg-white outline-none focus:ring-2 focus:ring-brand-600 placeholder:text-neutral-400';

  const trustPoints = [
    { icon: <Factory size={17} />, text: 'Direct from Firozabad karkhanas — no middlemen, no dealer margins' },
    { icon: <Truck size={17} />, text: 'Delivery across India in 2–4 days · COD available' },
    { icon: <ShieldCheck size={17} />, text: '7-day free replacement on glass/lac breakage' },
  ];

  return (
    <div className="min-h-screen bg-white relative overflow-hidden">
      <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-brand-50" aria-hidden />
      <div className="absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-amber-50" aria-hidden />

      <div className="relative max-w-6xl mx-auto px-4 py-6 sm:py-10 grid lg:grid-cols-2 gap-8 lg:gap-12 items-center min-h-screen">
        <div className="order-1">
          <div className="flex items-center gap-2.5 animate-rise">
            <LogoMark size={46} tone="brand" className="shrink-0" />
            <span>
              <span className="block text-3xl font-black leading-none text-neutral-900">khanak</span>
              <span className="text-[11px] font-bold tracking-[.2em] uppercase text-brand-600">{t(lang, 'tagline')}</span>
            </span>
            <span className="ml-auto relative">
              <button onClick={() => setLangOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={langOpen} className="flex items-center gap-1.5 bg-white border border-brand-200 shadow-sm hover:border-brand-400 rounded-full px-3 py-2 text-xs font-extrabold text-neutral-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                <Globe size={14} className="text-brand-600" /> {langLabel(lang)}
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

          <h2 className="text-2xl sm:text-4xl font-black leading-tight mt-7 text-neutral-900 animate-rise" style={{ animationDelay: '120ms' }}>
            {t(lang, 'welcome')}{email ? `, ${email.split('@')[0]}` : ''}! <span className="text-brand-700">Kade, kangan and chudi</span> — now delivered across India, right to your home.
          </h2>
          <p className="text-sm text-neutral-500 leading-relaxed mt-3 max-w-md animate-rise" style={{ animationDelay: '200ms' }}>
            Straight from Firozabad karkhanas to your hands. Lehenga-match custom sets, engraved velvet boxes and fast hub delivery.
          </p>

          <ul className="mt-6 space-y-2.5 animate-rise" style={{ animationDelay: '280ms' }}>
            {trustPoints.map((tp) => (
              <li key={tp.text} className="flex items-center gap-3 text-sm font-bold text-neutral-700">
                <span className="w-9 h-9 rounded-xl bg-brand-50 text-brand-700 grid place-items-center shrink-0">{tp.icon}</span>{tp.text}
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-2 animate-rise" style={{ animationDelay: '340ms' }}>
            <button onClick={onOpenShade} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-brand-600 text-brand-700 text-sm font-extrabold hover:bg-brand-50 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
              <Camera size={15} /> Match from a lehenga photo
            </button>
            <span className="text-xs text-neutral-400 font-semibold">
              Questions? <a className="text-brand-700 font-bold underline underline-offset-2" href={`https://wa.me/${KHANAK_WHATSAPP}`} target="_blank" rel="noreferrer">WhatsApp</a> · <a className="text-brand-700 font-bold underline underline-offset-2" href={`mailto:${KHANAK_EMAIL}`}>{KHANAK_EMAIL}</a>
            </span>
          </div>
        </div>

        <div key={shake} className="order-2 animate-rise" style={{ animationDelay: '180ms' }}>
          <div className={`bg-white border border-brand-100 rounded-3xl shadow-pop p-5 sm:p-6 ${shake ? 'animate-wiggle' : ''}`} style={shake ? { animationIterationCount: 1 } : undefined}>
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
                  <input name="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t(lang, 'fName')} aria-label={t(lang, 'fName')} autoComplete="name" className={field} />
                </div>
              )}
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t(lang, 'fEmail')} aria-label={t(lang, 'fEmail')} autoComplete="email" className={field} />
              </div>
              {tab === 'signup' && (
                <div className="relative animate-rise">
                  <Phone size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                  <input type="tel" name="phone" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').replace(/^91(?=\d{10,12}$)/, '').replace(/^0/, '').slice(0, 10))} placeholder={t(lang, 'phoneOptional')} aria-label={t(lang, 'phoneOptional')} inputMode="numeric" autoComplete="tel-national" className={field} />
                </div>
              )}
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
                <input name="password" type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t(lang, 'fPassword')} aria-label={t(lang, 'fPassword')} autoComplete={tab === 'login' ? 'current-password' : 'new-password'} className={field + ' pr-11'} />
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

            <div className="flex items-center gap-3 my-3" aria-hidden><span className="flex-1 h-px bg-neutral-200" /><span className="text-[11px] font-bold text-neutral-400">OR</span><span className="flex-1 h-px bg-neutral-200" /></div>
            <button type="button" onClick={googleLogin} disabled={busy} className="w-full py-3 rounded-xl bg-white border-2 border-neutral-200 hover:border-brand-300 font-extrabold text-sm flex items-center justify-center gap-2.5 active:scale-[.98] transition disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
              <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.1-5.6l6.2 5.2C41 35.4 44 30.2 44 24c0-1.3-.1-2.6-.4-3.9z"/></svg>
              Continue with Google
            </button>
            <p className="text-[11px] text-center text-neutral-400 mt-1.5">You can also log in instantly with email above — it takes just 10 seconds.</p>

            <div className="mt-4 border-2 border-dashed border-brand-200 rounded-2xl p-4 bg-brand-50/50">
              <p className="flex items-center gap-1.5 text-sm font-extrabold text-neutral-800"><Phone size={15} className="text-brand-600" /> Login with mobile OTP <span className="text-[10px] font-extrabold bg-gold-100 text-gold-800 px-1.5 py-0.5 rounded">OPTIONAL</span></p>
              <p className="text-xs text-neutral-500 mt-1">Get a one-time code on WhatsApp and sign in with your mobile number. You can skip this — verification is never compulsory.</p>
              {otpStage === 'enter' ? (
                <div className="flex gap-2 mt-3">
                  <input type="tel" name="otpPhone" autoComplete="tel" inputMode="numeric" value={otpPhone} onChange={(e) => setOtpPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile number" aria-label="Mobile number for OTP" className="flex-1 min-w-0 border rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-brand-600" />
                  <button type="button" onClick={sendOtp} disabled={otpBusy} className="px-4 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-extrabold hover:bg-brand-800 disabled:opacity-60 shrink-0">{otpBusy ? 'Sending…' : 'Send OTP'}</button>
                </div>
              ) : (
                <div className="flex gap-2 mt-3">
                  <input type="text" inputMode="numeric" autoComplete="one-time-code" value={otpCode} onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="6-digit OTP" aria-label="OTP code" className="flex-1 min-w-0 border rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-brand-600 tracking-widest" />
                  <button type="button" onClick={verifyOtpLogin} disabled={otpBusy} className="px-4 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-extrabold hover:bg-brand-800 disabled:opacity-60 shrink-0">{otpBusy ? 'Verifying…' : 'Verify & login'}</button>
                  <button type="button" onClick={() => { setOtpStage('enter'); setOtpMsg(''); }} className="px-2 text-xs font-bold text-neutral-500 shrink-0">Change</button>
                </div>
              )}
              {otpMsg && <p className="text-xs font-bold text-brand-700 bg-brand-50 border border-brand-100 rounded-lg px-3 py-2 mt-2" role="status">{otpMsg}</p>}
              <button type="button" onClick={onGuest} className="mt-2 text-xs font-bold text-neutral-500 underline underline-offset-2">Skip verification — continue without mobile →</button>
            </div>

            <button onClick={onGuest} className="mt-3 w-full py-2.5 text-sm font-bold text-brand-700 hover:underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-lg">
              {t(lang, 'guest')} →
            </button>
            <p className="text-[11px] text-center text-neutral-400 mt-1">After your first visit, login will not appear again — your account stays saved on this device.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
