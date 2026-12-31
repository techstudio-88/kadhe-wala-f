import { NextResponse } from 'next/server';
import { getAnnouncement } from '@/lib/announcement';

export const dynamic = 'force-dynamic';

/** Public read of the admin-set store announcement (home marquee). */
export async function GET() {
  return NextResponse.json({ text: getAnnouncement() });
}
