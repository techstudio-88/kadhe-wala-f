import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyOtp } from '@/lib/otpBook';

export const dynamic = 'force-dynamic';

const Body = z.object({ phone: z.string().min(10).max(15), otp: z.string().min(4).max(8).optional(), code: z.string().min(4).max(8).optional() });

/** Verify a WhatsApp OTP code. On success the number stays marked
 *  verified for 30 minutes (seller onboarding gate + customer badge). */
export async function POST(req: NextRequest) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success || !(parsed.data.otp || parsed.data.code)) return NextResponse.json({ ok: false, error: 'Enter both your phone number and the OTP.' }, { status: 422 });
  const res = await verifyOtp(parsed.data.phone, parsed.data.otp || parsed.data.code || '');
  if (!res.ok) return NextResponse.json({ ok: false, error: res.error || 'Invalid OTP.' }, { status: 400 });
  return NextResponse.json({ ok: true });
}
