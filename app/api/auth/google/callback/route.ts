import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'crypto';
import { getSupabaseServer } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

/** Completes Google OAuth: swaps code -> tokens -> profile, upserts the
 *  user into Supabase `khanak_users`, then returns to the app signed-in
 *  (email carried in the URL; client stores the session). */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const fail = (msg: string) => NextResponse.redirect(new URL(`/?google=error&msg=${encodeURIComponent(msg)}`, req.url));
  if (!code || !clientId || !clientSecret) return fail('Google login is not configured or was cancelled.');

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ code, client_id: clientId, client_secret: clientSecret, redirect_uri: `${url.origin}/api/auth/google/callback`, grant_type: 'authorization_code' }),
    });
    const tokens = await tokenRes.json();
    if (!tokens.access_token) return fail('Could not complete Google sign-in. Please try email login.');
    const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { authorization: `Bearer ${tokens.access_token}` } });
    const profile = await profileRes.json();
    if (!profile.email) return fail('Google profile did not include an email.');

    const supabase = getSupabaseServer();
    if (supabase) {
      const passwordHash = createHash('sha256').update(`google:${profile.sub}:${clientSecret}`).digest('hex');
      await supabase.from('khanak_users').upsert(
        { email: profile.email.toLowerCase(), name: profile.name || '', phone: '', password_hash: passwordHash },
        { onConflict: 'email' },
      );
    }
    const back = new URL('/', req.url);
    back.searchParams.set('google', 'ok');
    back.searchParams.set('email', profile.email);
    back.searchParams.set('name', profile.name || '');
    return NextResponse.redirect(back);
  } catch {
    return fail('Google sign-in failed. Please try email login.');
  }
}
