import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/** Google sign-in entry.
 *  With GOOGLE_CLIENT_ID set (Vercel env), redirects to Google's consent
 *  screen; /api/auth/google/callback completes the exchange.
 *  Without it, returns a clear 503 so the UI can explain + fall back to
 *  email login instead of dead-ending. */
export async function GET(req: NextRequest) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  // ?mode=json lets the login screen start the flow without a CORS-failing
  // cross-origin fetch redirect chase: JSON in, then a full navigation out.
  const wantsJson = req.nextUrl.searchParams.get('mode') === 'json' || req.headers.get('accept')?.includes('application/json');
  if (!clientId) {
    const payload = { ok: false, configured: false, error: 'Google login abhi configure nahi hai. Vercel env mein GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET set karo — ya neeche email se login karo.' };
    return wantsJson
      ? NextResponse.json(payload, { status: 503 })
      : NextResponse.redirect(new URL('/?google=not-configured', req.url));
  }
  const redirectUri = `${new URL(req.url).origin}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: clientId, redirect_uri: redirectUri, response_type: 'code',
    scope: 'openid email profile', access_type: 'online', prompt: 'select_account',
  });
  const url = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  return wantsJson ? NextResponse.json({ ok: true, configured: true, url }) : NextResponse.redirect(url);
}
