/** Demo account + local auth helpers.
 *  Passwords are only ever stored as SHA-256 hex digests (never plaintext).
 *  The seeded demo account's digest also exists in Supabase `khanak_users`
 *  (created via SQL digest()), and /api/auth mirrors signups/logins there
 *  when Supabase env keys are configured. This is a demo credential —
 *  rotate it in production. */
export const DEMO_EMAIL = 'techsudio7808@gmail.com';
export const DEMO_HASH = '580c51bd12ce6f4b94a0ed92dfd9b89f59750ef5f71bdfbf04bf23ef2d4c48f9';

export interface Account { name: string; email: string; phone: string; hash: string }
const LS_KEY = 'khanak-users-v1';

export async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function getLocalUsers(): Account[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(LS_KEY);
    const list: Account[] = raw ? JSON.parse(raw) : [];
    if (!list.some((u) => u.email === DEMO_EMAIL)) {
      list.push({ name: 'Tech Studio', email: DEMO_EMAIL, phone: '', hash: DEMO_HASH });
      localStorage.setItem(LS_KEY, JSON.stringify(list));
    }
    return list;
  } catch { return [{ name: 'Tech Studio', email: DEMO_EMAIL, phone: '', hash: DEMO_HASH }]; }
}

function saveLocalUser(u: Account) {
  const list = getLocalUsers().filter((x) => x.email !== u.email);
  list.push(u);
  try { localStorage.setItem(LS_KEY, JSON.stringify(list)); } catch { /* private mode */ }
}

async function apiAuth(payload: Record<string, unknown>): Promise<any | null> {
  try {
    const res = await fetch('/api/auth', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
    if (!res.ok) return null;
    return await res.json();
  } catch { return null; }
}

export async function loginUser(email: string, password: string): Promise<{ ok: boolean; msg: string; user?: Omit<Account, 'hash'> }> {
  const clean = email.trim().toLowerCase();
  const hash = await sha256Hex(password);
  const local = getLocalUsers().find((u) => u.email === clean);
  if (local && local.hash === hash) {
    void apiAuth({ mode: 'login', email: clean, passwordHash: hash });
    return { ok: true, msg: 'Login successful', user: { name: local.name, email: local.email, phone: local.phone } };
  }
  const remote = await apiAuth({ mode: 'login', email: clean, passwordHash: hash });
  if (remote?.ok && remote.user) return { ok: true, msg: 'Login successful', user: remote.user };
  if (local) return { ok: false, msg: 'Incorrect password. Please try again.' };
  return { ok: false, msg: 'No account found for this email. Please sign up first.' };
}

export async function signupUser(name: string, email: string, phone: string, password: string): Promise<{ ok: boolean; msg: string; user?: Omit<Account, 'hash'> }> {
  const clean = email.trim().toLowerCase();
  if (name.trim().length < 2) return { ok: false, msg: 'Please enter your full name.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return { ok: false, msg: 'Please enter a valid email address.' };
  if (password.length < 6) return { ok: false, msg: 'Password must be at least 6 characters.' };
  if (phone && !/^[6-9]\d{9}$/.test(phone.replace(/\s/g, ''))) return { ok: false, msg: 'Enter a valid 10-digit Indian mobile number, or leave it blank.' };
  if (getLocalUsers().some((u) => u.email === clean)) return { ok: false, msg: 'An account with this email already exists. Please login.' };
  const hash = await sha256Hex(password);
  const user = { name: name.trim(), email: clean, phone: phone.replace(/\s/g, ''), hash };
  saveLocalUser(user);
  void apiAuth({ mode: 'signup', name: user.name, email: clean, phone: user.phone, passwordHash: hash });
  return { ok: true, msg: 'Account created', user: { name: user.name, email: clean, phone: user.phone } };
}

/** Forgot-password reset for accounts stored on this device (the demo
 *  login store). Updates the local SHA-256 digest; the caller should then
 *  ask the visitor to log in with the new password. */
export async function resetPasswordLocal(email: string, newPassword: string): Promise<{ ok: boolean; msg: string }> {
  const clean = email.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(clean)) return { ok: false, msg: 'Enter the email used for your account.' };
  if (newPassword.length < 6) return { ok: false, msg: 'New password must be at least 6 characters.' };
  const existing = getLocalUsers().find((u) => u.email === clean);
  if (!existing) return { ok: false, msg: 'No account found for this email on this device. Please sign up first.' };
  saveLocalUser({ ...existing, hash: await sha256Hex(newPassword) });
  return { ok: true, msg: 'Password updated. Please log in with your new password.' };
}
