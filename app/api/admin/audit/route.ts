import { NextRequest, NextResponse } from 'next/server';
import { denyUnless } from '@/lib/adminGuard';
import { auditEntries } from '@/lib/auditBook';

export const dynamic = 'force-dynamic';

/** Audit trail — Super Admin only. */
export async function GET(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  const entries = auditEntries();
  return NextResponse.json({ entries, count: entries.length });
}
