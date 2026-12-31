import { NextRequest, NextResponse } from 'next/server';
import { adminRole, pinError } from '@/lib/adminGuard';

export const dynamic = 'force-dynamic';

/** Resolves the caller's admin role from their PIN so the panel can show
 *  only the sections that role is allowed to use. */
export async function GET(req: NextRequest) {
  const role = adminRole(req);
  if (!role) return pinError();
  return NextResponse.json({ role });
}
