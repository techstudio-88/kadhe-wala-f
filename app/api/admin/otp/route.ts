import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { denyUnless } from '@/lib/adminGuard';
import { getOtpPanel, sendOtp } from '@/lib/otpBook';
import { reminderStats } from '@/lib/reminderBook';

export const dynamic = 'force-dynamic';

/** Super-Admin view of the WhatsApp OTP gateway (OpenWA-OTP): config
 *  status, send/verify stats, recent activity, cart-reminder totals —
 *  plus a test-OTP sender so setup can be verified from the panel. */
export async function GET(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  return NextResponse.json({ panel: getOtpPanel(), reminders: reminderStats() });
}

const Body = z.object({ phone: z.string().min(10).max(15) });

export async function POST(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'Enter a valid 10-digit mobile number.' }, { status: 422 });
  const res = await sendOtp(parsed.data.phone);
  return NextResponse.json({
    ok: res.ok,
    via: res.via,
    ...(res.demoCode ? { demoCode: res.demoCode } : {}),
    error: res.error || null,
  }, { status: res.ok ? 200 : 429 });
}
