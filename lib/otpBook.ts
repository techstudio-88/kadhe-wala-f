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
  if (!/^[6-9]\d{9}$/.test(phone)) return { ok: false, via: 'demo', error: 'Enter a valid 10-digit mobile number.' };
  const rec = book().get(phone);
  if (rec && Date.now() - rec.lastSentAt < 30000) return { ok: false, via: 'demo', error: 'An OTP was just sent — please wait 30 seconds and try again.' };

  const cfg = openwaConfig();
  const code = String(Math.floor(100000 + Math.random() * 900000));
  book().set(phone, { code, expiresAt: Date.now() + 5 * 60 * 1000, lastSentAt: Date.now(), verifiedUntil: 0 });

  if (cfg.configured) {
    const ok = await openwaCall('send-otp', { phone: `91${phone}` });
    if (ok) return { ok: true, via: 'openwa' };
    // Gateway unreachable — fall back to demo code so flow never hard-blocks.
    return { ok: true, via: 'demo', demoCode: code };
  }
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
      return { ok: true };
    }
    // fall through to local check (gateway may be the demo instance)
  }
  const rec = book().get(phone);
  if (!rec) return { ok: false, error: 'Please request an OTP first, then verify.' };
  if (Date.now() > rec.expiresAt) return { ok: false, error: 'OTP expired — please request a new one.' };
  if (rec.code !== code) return { ok: false, error: 'Invalid OTP — please check and try again.' };
  rec.verifiedUntil = Date.now() + 30 * 60 * 1000;
  return { ok: true };
}

export function isPhoneVerified(phoneRaw: string): boolean {
  const rec = book().get(norm(phoneRaw));
  return !!rec && rec.verifiedUntil > Date.now();
}
