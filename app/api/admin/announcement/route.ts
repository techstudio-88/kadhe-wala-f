import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { adminRole, denyUnless } from '@/lib/adminGuard';
import { setAnnouncementText } from '@/lib/announcement';
import { logAudit } from '@/lib/auditBook';

export const dynamic = 'force-dynamic';

const Body = z.object({ text: z.string().max(200) });

/** Publish or clear the store-wide announcement — Super Admin only. */
export async function POST(req: NextRequest) {
  const deny = denyUnless(req, ['super']);
  if (deny) return deny;
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: 'Invalid announcement', details: parsed.error.flatten() }, { status: 422 });
  const text = setAnnouncementText(parsed.data.text.trim());
  logAudit(adminRole(req) || 'super', text ? 'Announcement published' : 'Announcement cleared', 'store', text);
  return NextResponse.json({ ok: true, text });
}
