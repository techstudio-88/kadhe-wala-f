'use client';
import { useState, type ReactNode } from 'react';
import { ArrowLeft, Camera, Eye, EyeOff, Ghost, Globe, KeyRound, Loader2, Lock, LogIn, Mail, MessageCircle, Phone, ShieldCheck, User, UserPlus, X } from 'lucide-react';
import { loginUser, resetPasswordLocal, signupUser } from '@/lib/auth';
import { LANGS, langLabel, t, type LangId } from '@/lib/i18n';
import { KHANAK_EMAIL, KHANAK_WHATSAPP } from '@/components/WhatsAppFloat';
import LogoMark from '@/components/LogoMark';

/** App opening — login / signup, choreographed exactly like the reference
 *  video: flowing wave header, big welcome headline, then a white sheet
 *  sliding up over it with underline fields, a pill CTA, "or continue
 *  with" social row and the switch link at the bottom. Sign-up gets its
 *  own screen ("Create Something New") with a Back header and an
 *  overlapping card. All flows intact: email login/signup, Google,
 *  WhatsApp OTP (always optional), guest browse, shade-match. */

function WaveHeader({ children }: { children: ReactNode }) {
  return (
    <div className="relative shrink-0 overflow-hidden bg-brand-950">
      <svg viewBox="0 0 400 280" preserveAspectRatio="none" className="absolute inset-0 w-full h-full" aria-hidden>
        <g style={{ animation: 'waveDrift 14s ease-in-out infinite alternate' }}>
          <path d="M0 78 C110 30 210 132 400 66 L400 280 L0 280 Z" fill="#470f22" />
          <path d="M0 112 C130 62 230 168 400 100 L400 280 L0 280 Z" fill="#7e1a3a" opacity=".92" />
          <path d="M0 144 C150 94 250 202 400 132 L400 280 L0 280 Z" fill="#bc3358" opacity=".85" />
          <path d="M0 176 C170 126 270 230 400 164 L400 280 L0 280 Z" fill="#d95d7e" opacity=".65" />
          <path d="M0 96 C120 52 220 140 400 80 L400 102 C220 162 120 74 0 118 Z" fill="#ddb458" opacity=".20" />
          <path d="M0 196 C180 148 280 246 400 184 L400 280 L0 280 Z" fill="#2e0815" opacity=".55" />
        </g>
      </svg>
      <div className="relative z-10">{children}</div>
    </div>
  );
}

const uInput = 'w-full bg-transparent border-b-2 border-neutral-200 focus:border-brand-600 outline-none pl-9 pr-10 py-3 text-[15px] text-neutral-900 placeholder:text-neutral-400 transition-colors';

function UField({ icon, right, delay, children }: { icon: ReactNode; right?: ReactNode; delay?: number; children: ReactNode }) {
  return (
    <div className="relative animate-rise" style={{ animationDelay: `${delay ?? 0}ms` }}>
      <span className="absolute left-0.5 top-1/2 -translate-y-1/2 text-brand-600" aria-hidden>{icon}</span>
      {children}
      {right}
    </div>
  );
}

const eyeBtn = (show: boolean, toggle: () => void, labelShow: string, labelHide: string) => (
  <button type="button" onClick={toggle} aria-label={show ? labelHide : labelShow} className="absolute right-0.5 top-1/2 -translate-y-1/2 p-1.5 text-neutral-400 hover:text-brand-700">
    {show ? <EyeOff size={18} /> : <Eye size={18} />}
  </button>
);

export default function AuthScreen({ lang, setLang, onAuthed, onGuest, onOpenShade }: {
  lang: LangId; setLang: (l: LangId) => void;
  onAuthed: (u: { name: string; email: string; phone: string }) => void;
  onGuest: () => void; onOpenShade: () => void;
}) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [phone, setPhone] = useState('');
  const [password, setPassword] = useState(''); const [confirmPw, setConfirmPw] = useState('');
  const [showPw, setShowPw] = useState(false); const [showConfirm, setShowConfirm] = useState(false);
  const [err, setErr] = useState(''); const [okMsg, setOkMsg] = useState(''); const [busy, setBusy] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [shake, setShake] = useState(0);
  const [otpOpen, setOtpOpen] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [newPw, setNewPw] = useState(''); const [newPw2, setNewPw2] = useState('');

  const fail = (m: string) => { setErr(m); setOkMsg(''); setShake((s) => s + 1); };

  const switchMode = (m: 'login' | 'signup') => { setMode(m); setErr(''); setOkMsg(''); setForgot(false); setOtpOpen(false); };

  const submit = async () => {
    setErr(''); setOkMsg('');
    if (mode === 'signup' && password !== confirmPw) return fail('Passwords do not match. Please check and try again.');
    setBusy(true);
    const res = mode === 'login'
      ? await loginUser(email, password)
      : await signupUser(name, email, phone, password);
    setBusy(false);
    if (!res.ok || !res.user) return fail(res.msg);
    onAuthed(res.user);
  };

  const doReset = async () => {
    setErr(''); setOkMsg('');
    if (newPw !== newPw2) return fail('New passwords do not match.');
    const res = await resetPasswordLocal(email, newPw);
    if (!res.ok) return fail(res.msg);
    setForgot(false); setNewPw(''); setNewPw2(''); setPassword('');
    setOkMsg(res.msg);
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

  const langPill = (
    <span className="relative shrink-0">
      <button onClick={() => setLangOpen((o) => !o)} aria-haspopup="listbox" aria-expanded={langOpen}
        className="flex items-center gap-1.5 bg-white/10 border border-white/35 backdrop-blur rounded-full px-3 py-1.5 text-xs font-extrabold text-white hover:bg-white/20 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
        <Globe size={14} /> {langLabel(lang)}
      </button>
      {langOpen && (
        <span className="absolute right-0 top-[calc(100%+8px)] w-48 bg-white text-neutral-800 rounded-2xl shadow-pop border border-brand-100 overflow-hidden z-30 max-h-72 overflow-y-auto block animate-rise" role="listbox" aria-label={t(lang, 'language')}>
          {LANGS.map((l) => (
            <button key={l.id} role="option" aria-selected={lang === l.id} onClick={() => { setLang(l.id); setLangOpen(false); }}
              className={`w-full flex justify-between px-3.5 py-2.5 text-sm font-semibold hover:bg-brand-50 text-left ${lang === l.id ? 'text-brand-800 bg-brand-50' : ''}`}>
              <span>{l.native}</span><span className="text-neutral-400 text-xs">{l.label}</span>
            </button>
          ))}
        </span>
      )}
    </span>
  );

  const socialRow = (
    <>
      <div className="flex items-center gap-3 my-4" aria-hidden>
        <span className="flex-1 h-px bg-neutral-200" />
        <span className="text-[11px] font-semibold text-neutral-400">or continue with</span>
        <span className="flex-1 h-px bg-neutral-200" />
      </div>
      <div className="flex justify-center gap-4">
        <button type="button" onClick={googleLogin} disabled={busy} aria-label="Continue with Google" title="Google"
          className="w-12 h-12 rounded-full bg-white border border-neutral-200 shadow-sm grid place-items-center hover:border-brand-300 hover:-translate-y-0.5 active:scale-95 transition disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
          <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden><path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.1-5.6l6.2 5.2C41 35.4 44 30.2 44 24c0-1.3-.1-2.6-.4-3.9z" /></svg>
        </button>
        <button type="button" onClick={() => { setOtpOpen((o) => !o); setOtpMsg(''); }} aria-label="Log in with WhatsApp OTP" aria-expanded={otpOpen} title="WhatsApp OTP"
          className={`w-12 h-12 rounded-full border shadow-sm grid place-items-center hover:-translate-y-0.5 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#128C7E] ${otpOpen ? 'bg-[#128C7E] text-white border-[#128C7E]' : 'bg-[#25D366]/10 text-[#128C7E] border-[#25D366]/40'}`}>
          <MessageCircle size={20} />
        </button>
        <button type="button" onClick={onOpenShade} aria-label="Match from a lehenga photo" title="Shade-match from a photo"
          className="w-12 h-12 rounded-full bg-brand-50 border border-brand-200 text-brand-700 shadow-sm grid place-items-center hover:border-brand-400 hover:-translate-y-0.5 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
          <Camera size={20} />
        </button>
        <button type="button" onClick={onGuest} aria-label="Continue as guest" title="Continue as guest"
          className="w-12 h-12 rounded-full bg-white border border-neutral-200 text-neutral-600 shadow-sm grid place-items-center hover:border-brand-300 hover:-translate-y-0.5 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
          <Ghost size={20} />
        </button>
      </div>
    </>
  );

  const otpPanel = otpOpen && (
    <div className="mt-4 border-2 border-dashed border-[#25D366]/50 rounded-2xl p-4 bg-[#25D366]/5 animate-rise">
      <p className="flex items-center gap-1.5 text-sm font-extrabold text-neutral-800"><Phone size={15} className="text-[#128C7E]" /> Login with mobile OTP <span className="text-[10px] font-extrabold bg-gold-100 text-gold-800 px-1.5 py-0.5 rounded">OPTIONAL</span></p>
      <p className="text-xs text-neutral-500 mt-1">Get a one-time code on WhatsApp and sign in with your mobile number. You can skip this — verification is never compulsory.</p>
      {otpStage === 'enter' ? (
        <div className="flex gap-2 mt-3">
          <input type="tel" name="otpPhone" autoComplete="tel" inputMode="numeric" value={otpPhone} onChange={(e) => setOtpPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="10-digit mobile number" aria-label="Mobile number for OTP" className="flex-1 min-w-0 border rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-[#128C7E]" />
          <button type="button" onClick={sendOtp} disabled={otpBusy} className="px-4 py-2.5 rounded-xl bg-[#128C7E] text-white text-sm font-extrabold hover:brightness-110 disabled:opacity-60 shrink-0">{otpBusy ? 'Sending…' : 'Send OTP'}</button>
        </div>
      ) : (
        <div className="flex gap-2 mt-3">
          <input type="text" inputMode="numeric" autoComplete="one-time-code" value={otpCode} onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="6-digit OTP" aria-label="OTP code" className="flex-1 min-w-0 border rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-[#128C7E] tracking-widest" />
          <button type="button" onClick={verifyOtpLogin} disabled={otpBusy} className="px-4 py-2.5 rounded-xl bg-[#128C7E] text-white text-sm font-extrabold hover:brightness-110 disabled:opacity-60 shrink-0">{otpBusy ? 'Verifying…' : 'Verify & login'}</button>
          <button type="button" onClick={() => { setOtpStage('enter'); setOtpMsg(''); }} className="px-2 text-xs font-bold text-neutral-500 shrink-0">Change</button>
        </div>
      )}
      {otpMsg && <p className="text-xs font-bold text-[#0d5c52] bg-[#25D366]/10 border border-[#25D366]/30 rounded-lg px-3 py-2 mt-2" role="status">{otpMsg}</p>}
    </div>
  );

  const feedback = (
    <>
      {err && (
        <p role="alert" className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5 flex items-center gap-2 animate-rise">
          <X size={14} className="shrink-0" />{err}
        </p>
      )}
      {okMsg && (
        <p role="status" className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 rounded-xl px-3 py-2.5 flex items-center gap-2 animate-rise">
          <ShieldCheck size={14} className="shrink-0" />{okMsg}
        </p>
      )}
    </>
  );

  const contacts = (
    <p className="text-[11px] text-center text-neutral-400 mt-5 leading-relaxed">
      Questions? <a className="text-brand-700 font-bold underline underline-offset-2" href={`https://wa.me/${KHANAK_WHATSAPP}`} target="_blank" rel="noreferrer">WhatsApp +91 88599 85492</a> · <a className="text-brand-700 font-bold underline underline-offset-2" href={`mailto:${KHANAK_EMAIL}`}>{KHANAK_EMAIL}</a>
    </p>
  );

  return (
    <div className="min-h-dvh bg-cream sm:grid sm:place-items-center sm:py-8">
      <style>{`
        @keyframes waveDrift { from { transform: translateX(-6px); } to { transform: translateX(6px); } }
        @keyframes sheetUp { from { opacity: 0; transform: translateY(56px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes modeFromRight { from { opacity: 0; transform: translateX(36px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes modeFromLeft { from { opacity: 0; transform: translateX(-36px); } to { opacity: 1; transform: translateX(0); } }
      `}</style>
      <div className="w-full max-w-md mx-auto bg-white sm:rounded-[2rem] sm:shadow-pop sm:border border-brand-100 overflow-hidden flex flex-col min-h-dvh sm:min-h-0 sm:max-h-[94dvh] sm:overflow-y-auto relative">
        {mode === 'login' ? (
          <div key="login" className="flex flex-col flex-1" style={{ animation: 'modeFromLeft .45s cubic-bezier(.22,1,.36,1) both' }}>
            <WaveHeader>
              <div className="px-6 pt-6 pb-24">
                <div className="flex items-center gap-2.5">
                  <LogoMark size={34} tone="light" className="shrink-0" />
                  <span className="text-white text-xl font-black tracking-tight leading-none">khanak</span>
                  <span className="ml-auto">{langPill}</span>
                </div>
                <h1 className="text-white text-[2rem] leading-tight font-black mt-10 animate-rise" style={{ animationDelay: '150ms' }}>{t(lang, 'loginTitle')}</h1>
                <p className="text-white/70 text-sm mt-1.5 animate-rise" style={{ animationDelay: '240ms' }}>{t(lang, 'loginSub')}</p>
              </div>
            </WaveHeader>

            <div key={shake} className={`relative z-20 flex-1 bg-white rounded-t-[2rem] -mt-14 px-6 pt-7 pb-6 mx-0 flex flex-col ${shake ? 'animate-wiggle' : ''}`}
              style={shake ? { animationIterationCount: 1, animationName: 'sheetUp, wiggle', animationDuration: '.55s, .5s', animationTimingFunction: 'cubic-bezier(.22,1,.36,1), ease', animationFillMode: 'both' } : { animation: 'sheetUp .6s cubic-bezier(.22,1,.36,1) both' }}>
              <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="space-y-4">
                <UField icon={<Mail size={18} />} delay={260}>
                  <input type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t(lang, 'fEmail')} aria-label={t(lang, 'fEmail')} autoComplete="email" className={uInput} />
                </UField>
                <UField icon={<Lock size={18} />} delay={340} right={eyeBtn(showPw, () => setShowPw((s) => !s), 'Show password', 'Hide password')}>
                  <input name="password" type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t(lang, 'fPassword')} aria-label={t(lang, 'fPassword')} autoComplete="current-password" className={uInput} />
                </UField>

                <div className="flex justify-end animate-rise" style={{ animationDelay: '410ms' }}>
                  <button type="button" onClick={() => { setForgot((f) => !f); setErr(''); }} className="text-xs font-bold text-neutral-500 hover:text-brand-700 underline-offset-2 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded">
                    Forgot password?
                  </button>
                </div>

                {forgot && (
                  <div className="space-y-4 border-2 border-dashed border-brand-200 rounded-2xl p-4 bg-brand-50/60 animate-rise">
                    <p className="flex items-center gap-1.5 text-sm font-extrabold text-neutral-800"><KeyRound size={15} className="text-brand-600" /> Set a new password</p>
                    <p className="text-xs text-neutral-500">Works for accounts created on this device. Enter your account email above, then choose a new password.</p>
                    <UField icon={<Lock size={16} />}>
                      <input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} placeholder="New password" aria-label="New password" autoComplete="new-password" className={uInput} />
                    </UField>
                    <UField icon={<ShieldCheck size={16} />}>
                      <input type="password" value={newPw2} onChange={(e) => setNewPw2(e.target.value)} placeholder="Confirm new password" aria-label="Confirm new password" autoComplete="new-password" className={uInput} />
                    </UField>
                    <button type="button" onClick={doReset} className="w-full py-2.5 rounded-full border-2 border-brand-600 text-brand-700 text-sm font-extrabold hover:bg-brand-50 active:scale-[.98] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                      Reset password
                    </button>
                  </div>
                )}

                {feedback}

                <button type="submit" disabled={busy} className="w-full py-4 rounded-full bg-gradient-to-r from-brand-700 to-brand-600 hover:from-brand-800 hover:to-brand-500 text-white text-[15px] font-extrabold shadow-card disabled:opacity-60 flex items-center justify-center gap-2 active:scale-[.98] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 animate-rise" style={{ animationDelay: '470ms' }}>
                  {busy ? <><Loader2 size={18} className="animate-spin" />Logging in…</> : <><LogIn size={18} />{t(lang, 'loginBtn')}</>}
                </button>
              </form>

              <div className="animate-rise" style={{ animationDelay: '540ms' }}>
                {socialRow}
                {otpPanel}
              </div>

              <div className="mt-auto pt-6 text-center animate-rise" style={{ animationDelay: '610ms' }}>
                <p className="text-sm text-neutral-500">
                  New here?{' '}
                  <button type="button" onClick={() => switchMode('signup')} className="font-extrabold text-brand-700 hover:underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded">
                    {t(lang, 'signupBtn')}
                  </button>
                </p>
                {contacts}
              </div>
            </div>
          </div>
        ) : (
          <div key="signup" className="flex flex-col flex-1" style={{ animation: 'modeFromRight .45s cubic-bezier(.22,1,.36,1) both' }}>
            <WaveHeader>
              <div className="px-6 pt-6 pb-24">
                <div className="flex items-center gap-2.5">
                  <button type="button" onClick={() => switchMode('login')} aria-label="Back to login"
                    className="inline-flex items-center gap-1.5 text-white text-sm font-extrabold bg-white/10 border border-white/35 backdrop-blur rounded-full px-3.5 py-1.5 hover:bg-white/20 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                    <ArrowLeft size={15} /> Back
                  </button>
                  <span className="ml-auto">{langPill}</span>
                </div>
                <h1 className="text-white text-[2.6rem] leading-[1.08] font-black mt-10 animate-rise" style={{ animationDelay: '150ms' }}>{t(lang, 'signupTitle')}</h1>
                <p className="text-white/70 text-sm mt-2 animate-rise" style={{ animationDelay: '240ms' }}>{t(lang, 'signupSub')}</p>
              </div>
            </WaveHeader>

            <div key={shake} className={`relative z-20 flex-1 bg-white rounded-t-[2rem] -mt-14 px-6 pt-7 pb-6 flex flex-col ${shake ? 'animate-wiggle' : ''}`}
              style={shake ? { animationIterationCount: 1, animationName: 'sheetUp, wiggle', animationDuration: '.55s, .5s', animationTimingFunction: 'cubic-bezier(.22,1,.36,1), ease', animationFillMode: 'both' } : { animation: 'sheetUp .6s cubic-bezier(.22,1,.36,1) both' }}>
              <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="space-y-4">
                <UField icon={<User size={18} />} delay={260}>
                  <input name="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t(lang, 'fName')} aria-label={t(lang, 'fName')} autoComplete="name" className={uInput} />
                </UField>
                <UField icon={<Mail size={18} />} delay={330}>
                  <input type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t(lang, 'fEmail')} aria-label={t(lang, 'fEmail')} autoComplete="email" className={uInput} />
                </UField>
                <UField icon={<Phone size={18} />} delay={400}>
                  <input type="tel" name="phone" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').replace(/^91(?=\d{10,12}$)/, '').replace(/^0/, '').slice(0, 10))} placeholder={t(lang, 'phoneOptional')} aria-label={t(lang, 'phoneOptional')} inputMode="numeric" autoComplete="tel-national" className={uInput} />
                </UField>
                <UField icon={<Lock size={18} />} delay={470} right={eyeBtn(showPw, () => setShowPw((s) => !s), 'Show password', 'Hide password')}>
                  <input name="password" type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t(lang, 'fPassword')} aria-label={t(lang, 'fPassword')} autoComplete="new-password" className={uInput} />
                </UField>
                <UField icon={<ShieldCheck size={18} />} delay={540} right={eyeBtn(showConfirm, () => setShowConfirm((s) => !s), 'Show confirm password', 'Hide confirm password')}>
                  <input name="confirmPassword" type={showConfirm ? 'text' : 'password'} value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} placeholder="Confirm password" aria-label="Confirm password" autoComplete="new-password" className={uInput} />
                </UField>

                {feedback}

                <button type="submit" disabled={busy} className="w-full py-4 rounded-full bg-gradient-to-r from-brand-700 to-brand-600 hover:from-brand-800 hover:to-brand-500 text-white text-[15px] font-extrabold shadow-card disabled:opacity-60 flex items-center justify-center gap-2 active:scale-[.98] transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 animate-rise" style={{ animationDelay: '600ms' }}>
                  {busy ? <><Loader2 size={18} className="animate-spin" />Creating account…</> : <><UserPlus size={18} />{t(lang, 'signupBtn')}</>}
                </button>
              </form>

              <div className="animate-rise" style={{ animationDelay: '660ms' }}>
                {socialRow}
                {otpPanel}
              </div>

              <div className="mt-auto pt-6 text-center animate-rise" style={{ animationDelay: '720ms' }}>
                <p className="text-sm text-neutral-500">
                  Already have an account?{' '}
                  <button type="button" onClick={() => switchMode('login')} className="font-extrabold text-brand-700 hover:underline underline-offset-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded">
                    {t(lang, 'loginBtn')}
                  </button>
                </p>
                {contacts}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
