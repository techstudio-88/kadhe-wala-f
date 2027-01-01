import { KHANAK_EMAIL } from '@/components/WhatsAppFloat';

// Designed transactional email. Sent via SMTP when configured
// (SMTP_HOST/PORT/USER/PASS/FROM); otherwise logged and reported as
// not sent — order/seller flows never break because of mail.

export interface MailResult { sent: boolean; reason?: string }

let transporterPromise: Promise<any> | null = null;

async function getTransporter() {
  if (!transporterPromise) {
    transporterPromise = (async () => {
      const nodemailer = (await import('nodemailer')).default;
      return nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT || 587),
        secure: process.env.SMTP_SECURE === 'true',
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS || '' } : undefined,
      });
    })();
  }
  return transporterPromise;
}

export async function sendMail(opts: { to: string; subject: string; html: string }): Promise<MailResult> {
  if (!opts.to || !opts.to.includes('@')) return { sent: false, reason: 'no valid recipient' };
  if (!process.env.SMTP_HOST && !process.env.SMTP_USER) {
    console.log(`[mail:demo] to=${opts.to} subject="${opts.subject}" (SMTP not configured — set SMTP_HOST/SMTP_USER/SMTP_PASS)`);
    return { sent: false, reason: 'smtp-not-configured' };
  }
  try {
    const transporter = await getTransporter();
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `Khanak <${process.env.SMTP_USER || KHANAK_EMAIL}>`,
      to: opts.to,
      subject: opts.subject,
      html: opts.html,
    });
    return { sent: true };
  } catch (e: any) {
    console.error('[mail] send failed', e?.message || e);
    return { sent: false, reason: 'send-failed' };
  }
}

// ── Designed templates ────────────────────────────────────────────────
function wrap(title: string, subtitle: string, bodyHtml: string, ctaText?: string, ctaUrl?: string): string {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#f7ead9;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7ead9;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 10px 30px rgba(74,14,36,.12);">
        <tr><td style="background:linear-gradient(135deg,#4a0e24,#7e1a3a);padding:26px 28px;color:#ffffff;">
          <div style="font-size:26px;font-weight:900;letter-spacing:-.5px;">khanak<span style="color:#ddb458;">.</span></div>
          <div style="font-size:12px;color:#f6c3cf;margin-top:4px;">Firozabad karkhana direct · Made in Bharat</div>
        </td></tr>
        <tr><td style="padding:28px;">
          <h1 style="margin:0 0 6px;font-size:22px;color:#2e0815;">${title}</h1>
          <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#5b4a52;">${subtitle}</p>
          ${bodyHtml}
          ${ctaText && ctaUrl ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px 0 4px;"><tr><td style="background:#7e1a3a;border-radius:12px;"><a href="${ctaUrl}" style="display:inline-block;padding:13px 24px;color:#ffffff;font-weight:bold;font-size:14px;text-decoration:none;">${ctaText}</a></td></tr></table>` : ''}
        </td></tr>
        <tr><td style="background:#fffaf0;padding:16px 28px;font-size:12px;color:#8a7280;line-height:1.6;border-top:1px solid #f3e2ec;">
          Sawal ho to WhatsApp <b>+91 88599 85492</b> ya email <b>${KHANAK_EMAIL}</b> par likho.<br/>
          Khanak · Firozabad, Uttar Pradesh · Glass/lac breakage par 7-day replacement · Free size exchange (2-2 → 2-10)
        </td></tr>
      </table>
    </td></tr>
  </table></body></html>`;
}

function rowsHtml(pairs: [string, string][]): string {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;">` +
    pairs.map(([k, v]) => `<tr><td style="padding:8px 10px;background:#fffaf0;border:1px solid #f3e2ec;color:#7a5c6a;width:38%;">${k}</td><td style="padding:8px 10px;border:1px solid #f3e2ec;color:#2e0815;font-weight:bold;">${v}</td></tr>`).join('') +
    `</table>`;
}

const inr = (n: number) => `₹${Number(n || 0).toLocaleString('en-IN')}`;

export function orderPlacedEmail(o: any): { subject: string; html: string } {
  const items = (o.items || []).map((i: any) => `${i.name} ×${i.qty} (${i.size || ''})`).join('<br/>');
  return {
    subject: `Order confirmed — ${o.id} · Khanak`,
    html: wrap(
      'Order mil gaya 🎉',
      `Namaste ${o.name || 'dost'}, tumhara order <b>${o.id}</b> confirm ho gaya hai. Hum Firozabad karkhane se pack karke jald bhej denge — live tracking tumhare account mein dikhega.`,
      rowsHtml([
        ['Order ID', String(o.id)],
        ['Items', items || '—'],
        ['Amount', inr(o.total || 0)],
        ['Payment', o.payment === 'COD' ? 'Cash on Delivery' : (o.payment || '—')],
        ['Delivery', o.etaLabel || '2–4 din mein'],
      ]),
      'Track my order',
      'https://khanak.in/my-orders',
    ),
  };
}

export function orderStatusEmail(o: any, status: string): { subject: string; html: string } {
  const lines: Record<string, [string, string]> = {
    PACKED: ['Order pack ho gaya 📦', 'Tumhara set karkhane/hub par pack ho gaya hai aur dispatch ke liye ready hai.'],
    SHIPPED: ['Order bhej diya gaya 🚚', 'Parcel raste mein hai. Live tracking tumhare account mein update hota rahega.'],
    OUT_FOR_DELIVERY: ['Delivery aaj hai 🛵', 'Tumhara order out for delivery hai — aaj shaam tak pahuch jayega.'],
    DELIVERED: ['Delivery ho gayi ✓', 'Ummeed hai choodiyan pasand aayi hongi. Size ya shade mein dikkat ho to free exchange/replacement ke liye WhatsApp karo.'],
    CANCELLED: ['Order cancel ho gaya', 'Ye order cancel kar diya gaya hai. Agar galti se cancel hua hai to WhatsApp par batao — hum dobara bana denge.'],
  };
  const [title, sub] = lines[status] || [`Order update: ${status}`, `Your order ${o.id} status is now ${status}.`];
  return {
    subject: `${title} · ${o.id} · Khanak`,
    html: wrap(title, sub, rowsHtml([['Order ID', String(o.id)], ['Status', status], ['Amount', inr(o.total || 0)]]), 'Track my order', 'https://khanak.in/my-orders'),
  };
}

export function sellerWelcomeEmail(app: any, lang: 'en' | 'hi'): { subject: string; html: string } {
  const en = lang !== 'hi';
  return {
    subject: en ? `Welcome to Khanak, ${app.businessName} — application received (${app.id})` : `Khanak par swagat hai, ${app.businessName} — application mil gayi (${app.id})`,
    html: wrap(
      en ? 'Application received ✓' : 'Application mil gayi ✓',
      en
        ? `Hello ${app.ownerName}, your seller application for <b>${app.businessName}</b> (${app.businessType}, ${app.city}) has started processing. Our verification team will call/WhatsApp you within <b>24–48 hours</b>.`
        : `Namaste ${app.ownerName}, <b>${app.businessName}</b> (${app.businessType}, ${app.city}) ke liye tumhari seller application par process shuru ho gaya hai. Hamari verification team <b>24–48 ghante</b> mein call/WhatsApp karegi.`,
      rowsHtml([
        ['Application ID', String(app.id)],
        ['Business', `${app.businessName} · ${app.businessType}`],
        ['City', String(app.city || '—')],
        ['Status', 'Verification pending'],
      ]),
      en ? 'Check application status' : 'Application status dekho',
      `${process.env.NEXT_PUBLIC_APP_URL || 'https://khanak.in'}/sell?status=${app.id}`,
    ),
  };
}

export function sellerApprovedEmail(app: any, lang: 'en' | 'hi'): { subject: string; html: string } {
  const en = lang !== 'hi';
  return {
    subject: en ? `You're approved on Khanak, ${app.businessName} 🎉` : `Khanak par approve ho gaye, ${app.businessName} 🎉`,
    html: wrap(
      en ? 'Seller account approved 🎉' : 'Seller account approve ho gaya 🎉',
      en
        ? `Congratulations ${app.ownerName}! <b>${app.businessName}</b> is now an approved Khanak seller. Your seller dashboard details will reach you on WhatsApp within 24–48 hours. Till then, keep your best stock ready — buyers are waiting.`
        : `Badhaai ho ${app.ownerName}! <b>${app.businessName}</b> ab Khanak ka approved seller hai. Seller dashboard ki details 24–48 ghante mein tumhare WhatsApp par aa jayengi. Tab tak apna best stock ready rakho — grahak intezaar kar rahe hain.`,
      rowsHtml([
        ['Seller ID', String(app.id)],
        ['Business', `${app.businessName} · ${app.businessType}`],
        ['Status', 'APPROVED'],
        ['Next step', 'Dashboard details on WhatsApp (24–48h)'],
      ]),
      en ? 'Chat on WhatsApp' : 'WhatsApp par baat karo',
      `https://wa.me/918859985492?text=${encodeURIComponent(`Namaste Khanak! Main ${app.businessName} (${app.id}) — mera seller dashboard activate kar do.`)}`,
    ),
  };
}
