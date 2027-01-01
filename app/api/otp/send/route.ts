import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { sendOtp } from '@/lib/otpBook';

export const dynamic = 'force-dynamic';

const Body = z.object({ phone: z.string().min(10).max(15) });

/** Send a WhatsApp OTP. Uses the self-hosted OpenWA-OTP gateway when
 *  OPENWA_BASE_URL / OPENWA_APP_SLUG / OPENWA_API_KEY are configured;
 *  otherwise returns a demo code (development only). */
export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ ok: false, error: 'Enter a valid 10-digit mobile number.' }, { status: 422 });
  const res = await sendOtp(parsed.data.phone);
  if (!res.ok) return NextResponse.json({ ok: false, error: res.error || 'OTP could not be sent. Please try again shortly.' }, { status: 429 });
  return NextResponse.json({ ok: true, via: res.via, ...(res.demoCode ? { demoCode: res.demoCode } : {}) });
}
