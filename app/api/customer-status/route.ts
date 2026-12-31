import { NextRequest, NextResponse } from 'next/server';
import { findCustomerStatus } from '@/lib/customerBook';

export const dynamic = 'force-dynamic';

/** Public status probe used at checkout (and right after login) so a
 *  HELD/BANNED customer is stopped with a clear reason instead of a
 *  silently-failing order. POST {phone?, email?} or GET ?phone=&email=. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const status = findCustomerStatus({ phone: body.phone || '', email: body.email || '' });
  return NextResponse.json({ status });
}

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const status = findCustomerStatus({ phone: sp.get('phone') || '', email: sp.get('email') || '' });
  return NextResponse.json({ status });
}
