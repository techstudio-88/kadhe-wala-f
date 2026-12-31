import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseServer } from '@/lib/supabase';
import { DEMO_EMAIL, DEMO_HASH } from '@/lib/auth';
import { findCustomerStatus } from '@/lib/customerBook';

export const dynamic = 'force-dynamic';

const Body = z.object({
  mode: z.enum(['login', 'signup']),
  email: z.string().email(),
  passwordHash: z.string().regex(/^[a-f0-9]{64}$/),
  name: z.string().optional(),
  phone: z.string().optional(),
});

/** Mirrors app accounts into Supabase `khanak_users` when configured.
 *  Without Supabase keys this still validates the seeded demo account so
 *  server-side logins behave identically in the zero-config demo. */
export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 422 });
  const { mode, email, passwordHash, name, phone } = parsed.data;
  const clean = email.toLowerCase();
  // Account control gate: BANNED = no login at all. HOLD = login allowed,
  // tag rides along so checkout refuses ordering (see /api/customer-status).
  const gateStatus = (phoneHint = '') =>
    mode === 'login' ? findCustomerStatus({ email: clean, phone: phoneHint || phone || '' }) : 'NORMAL';
  const bannedResponse = () =>
    NextResponse.json({ ok: false, banned: true, msg: 'Ye account band hai. Agar galti lagi hai to Khanak support ko WhatsApp karo — appeal par review hoga.' }, { status: 403 });
  const supabase = getSupabaseServer();

  if (supabase) {
    try {
      if (mode === 'signup') {
        const { error } = await supabase.from('khanak_users').upsert(
          { email: clean, name: name || '', phone: phone || '', password_hash: passwordHash },
          { onConflict: 'email' },
        ).select().single();
        if (error) return NextResponse.json({ ok: false, msg: 'Could not save account. Please try again.' }, { status: 409 });
        return NextResponse.json({ ok: true, persisted: 'supabase', user: { name: name || '', email: clean, phone: phone || '' } });
      }
      const { data } = await supabase.from('khanak_users').select('name,email,phone,password_hash').eq('email', clean).maybeSingle();
      if (data && data.password_hash === passwordHash) {
        if (gateStatus(data.phone || '') === 'BANNED') return bannedResponse();
        return NextResponse.json({ ok: true, persisted: 'supabase', customerStatus: gateStatus(data.phone || ''), user: { name: data.name || '', email: data.email, phone: data.phone || '' } });
      }
      if (data) return NextResponse.json({ ok: false, msg: 'Incorrect password.' }, { status: 401 });
    } catch { /* fall through to demo check */ }
  }

  if (mode === 'login' && clean === DEMO_EMAIL && passwordHash === DEMO_HASH) {
    if (gateStatus('') === 'BANNED') return bannedResponse();
    return NextResponse.json({ ok: true, persisted: 'demo-seed', customerStatus: gateStatus(''), user: { name: 'Tech Studio', email: DEMO_EMAIL, phone: '' } });
  }
  if (mode === 'signup') return NextResponse.json({ ok: true, persisted: 'local', user: { name: name || '', email: clean, phone: phone || '' } });
  return NextResponse.json({ ok: false, msg: 'Invalid credentials.' }, { status: 401 });
}
