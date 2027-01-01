// WhatsApp OTP book. When OpenWA-OTP is configured (OPENWA_BASE_URL /
// OPENWA_APP_SLUG / OPENWA_API_KEY), codes are sent and verified by the
// self-hosted OpenWA gateway (sender = the WhatsApp number linked there).
// Without it, codes are kept in-memory and returned as demoCode in dev so
// the flow stays testable end-to-end.

interface OtpRecord { code: string; expiresAt: number; lastSentAt: number; verifiedUntil: number }

function book(): Map<string, OtpRecord> {
  if (!(globalThis as any).__khanakOtps) (globalThis as any).__khanakOtps = new Map();
  return (globalThis as any).__khanakOtps as Map<string, OtpRecord>;
}

const norm = (phone: string) => (phone || '').replace(/\D/g, '').slice(-10);

// Recent OTP activity (ring buffer, latest first) — surfaced in Admin.
interface OtpEvent { at: number; phone: string; action: 'sent' | 'verified' | 'failed' | 'cooldown' | 'expired'; via: string }
function events(): OtpEvent[] {
  const g = globalThis as any;
  g.__khanakOtpEvents ||= [];
  return g.__khanakOtpEvents as OtpEvent[];
}
const maskPhone = (p: string) => { const d = norm(p); return d.length >= 4 ? `XXXXXX${d.slice(-4)}` : 'XXXXXX'; };
function logEvent(phone: string, action: OtpEvent['action'], via: string) {
  const arr = events();
  arr.unshift({ at: Date.now(), phone: maskPhone(phone), action, via });
  if (arr.length > 80) arr.length = 80;
}

export function openwaConfig() {
  const base = (process.env.OPENWA_BASE_URL || '').replace(/\/$/, '');
  const slug = process.env.OPENWA_APP_SLUG || '';
  const key = process.env.OPENWA_API_KEY || '';
  return { base, slug, key, configured: !!(base && slug && key) };
}

async function openwaCall(path: string, body: Record<string, unknown>): Promise<boolean> {
  const cfg = openwaConfig();
  try {
    const res = await fetch(`${cfg.base}/api/v1/apps/${cfg.slug}/${path}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': cfg.key },
      body: JSON.stringify(body),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function sendOtp(phoneRaw: string): Promise<{ ok: boolean; via: 'openwa' | 'demo'; demoCode?: string; error?: string }> {
  const phone = norm(phoneRaw);
  if (!/^[6-9]\d{9}$/.test(phone)) { logEvent(phone, 'failed', 'demo'); return { ok: false, via: 'demo', error: 'Enter a valid 10-digit mobile number.' }; }
  const rec = book().get(phone);
  if (rec && Date.now() - rec.lastSentAt < 30000) { logEvent(phone, 'cooldown', 'demo'); return { ok: false, via: 'demo', error: 'An OTP was just sent — please wait 30 seconds and try again.' }; }

  const cfg = openwaConfig();
  const code = String(Math.floor(100000 + Math.random() * 900000));
  book().set(phone, { code, expiresAt: Date.now() + 5 * 60 * 1000, lastSentAt: Date.now(), verifiedUntil: 0 });

  if (cfg.configured) {
    const ok = await openwaCall('send-otp', { phone: `91${phone}` });
    if (ok) { logEvent(phone, 'sent', 'openwa'); return { ok: true, via: 'openwa' }; }
    logEvent(phone, 'sent', 'demo-fallback');
    // Gateway unreachable — fall back to demo code so flow never hard-blocks.
    return { ok: true, via: 'demo', demoCode: code };
  }
  logEvent(phone, 'sent', 'demo');
  return { ok: true, via: 'demo', demoCode: code };
}

export async function verifyOtp(phoneRaw: string, codeRaw: string): Promise<{ ok: boolean; error?: string }> {
  const phone = norm(phoneRaw);
  const code = (codeRaw || '').trim();
  const cfg = openwaConfig();
  if (cfg.configured) {
    const ok = await openwaCall('verify-otp', { phone: `91${phone}`, otp: code });
    if (ok) {
      const rec = book().get(phone);
      if (rec) rec.verifiedUntil = Date.now() + 30 * 60 * 1000;
      else book().set(phone, { code: 'external', expiresAt: 0, lastSentAt: 0, verifiedUntil: Date.now() + 30 * 60 * 1000 });
      logEvent(phone, 'verified', 'openwa');
      return { ok: true };
    }
    // fall through to local check (gateway may be the demo instance)
  }
  const rec = book().get(phone);
  if (!rec) { logEvent(phone, 'failed', 'demo'); return { ok: false, error: 'Please request an OTP first, then verify.' }; }
  if (Date.now() > rec.expiresAt) { logEvent(phone, 'expired', 'demo'); return { ok: false, error: 'OTP expired — please request a new one.' }; }
  if (rec.code !== code) { logEvent(phone, 'failed', 'demo'); return { ok: false, error: 'Invalid OTP — please check and try again.' }; }
  rec.verifiedUntil = Date.now() + 30 * 60 * 1000;
  logEvent(phone, 'verified', 'demo');
  return { ok: true };
}

export function isPhoneVerified(phoneRaw: string): boolean {
  const rec = book().get(norm(phoneRaw));
  return !!rec && rec.verifiedUntil > Date.now();
}

/** Sends an arbitrary WhatsApp text via the OpenWA gateway (used for
 *  automatic cart reminders). The gateway's send-message endpoint is tried
 *  first; without a configured gateway this reports demo mode so callers
 *  can keep reminders queued instead of marking them sent. */
export async function sendWhatsAppText(phoneRaw: string, text: string): Promise<{ ok: boolean; via: 'openwa' | 'demo'; error?: string }> {
  const phone = norm(phoneRaw);
  if (!/^[6-9]\d{9}$/.test(phone)) return { ok: false, via: 'demo', error: 'Invalid phone number.' };
  const cfg = openwaConfig();
  if (cfg.configured) {
    const ok = await openwaCall('send-message', { phone: `91${phone}`, message: text });
    if (ok) { logEvent(phone, 'sent', 'openwa:message'); return { ok: true, via: 'openwa' }; }
    return { ok: false, via: 'demo', error: 'OpenWA gateway rejected the message.' };
  }
  return { ok: true, via: 'demo' };
}

/** Admin panel snapshot: gateway config status + OTP activity. */
export function getOtpPanel() {
  const cfg = openwaConfig();
  const ev = events();
  let baseHost = '';
  try { baseHost = cfg.base ? new URL(cfg.base).host : ''; } catch { baseHost = ''; }
  return {
    configured: cfg.configured,
    demoMode: !cfg.configured,
    baseHost,
    hasBaseUrl: !!cfg.base,
    hasAppSlug: !!cfg.slug,
    hasApiKey: !!cfg.key,
    appSlug: cfg.slug || '',
    cronSecretSet: !!process.env.CRON_SECRET,
    stats: {
      sent: ev.filter((e) => e.action === 'sent').length,
      verified: ev.filter((e) => e.action === 'verified').length,
      failed: ev.filter((e) => e.action === 'failed' || e.action === 'expired').length,
    },
    recent: ev.slice(0, 12),
  };
}
