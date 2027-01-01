import { NextRequest, NextResponse } from 'next/server';
import { sendWhatsAppText } from '@/lib/otpBook';
import { dueReminders, markReminderSent, reminderMessage } from '@/lib/reminderBook';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

/** Daily cron (Vercel Cron, see vercel.json) — sends due "cart is waiting"
 *  WhatsApp reminders from the business number via the OpenWA gateway.
 *  Guarded by CRON_SECRET (Vercel sends it as a Bearer token automatically
 *  when the env var exists). Until the gateway is configured, due reminders
 *  stay queued (reported, not marked sent). */
async function handler(req: NextRequest) {
  const secret = process.env.CRON_SECRET || '';
  if (!secret) {
    return NextResponse.json({ ok: false, error: 'CRON_SECRET is not configured — set it in Vercel env to enable automatic reminders.' }, { status: 503 });
  }
  const auth = req.headers.get('authorization') || '';
  if (auth !== `Bearer ${secret}` && req.headers.get('x-cron-secret') !== secret) {
    return NextResponse.json({ ok: false, error: 'Unauthorized.' }, { status: 401 });
  }
  const due = await dueReminders();
  let sent = 0;
  let queued = 0;
  for (const r of due) {
    const res = await sendWhatsAppText(r.phone, reminderMessage(r));
    if (res.ok && res.via === 'openwa') {
      await markReminderSent(r.phone);
      sent++;
    } else {
      queued++;
    }
  }
  return NextResponse.json({ ok: true, due: due.length, sent, queued, at: new Date().toISOString() });
}

export const GET = handler;
export const POST = handler;
