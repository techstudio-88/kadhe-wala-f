'use client';

export const KHANAK_WHATSAPP = '918859985492';
export const KHANAK_EMAIL = 'techstudio7808@gmail.com';

/** Floating WhatsApp button removed (it overlapped the cart pill).
 *  The KHANAK_WHATSAPP / KHANAK_EMAIL constants remain the single source
 *  for contact links across the app; pages render their own contextual
 *  WhatsApp CTAs (notify-me, support, seller) where they belong. */
export default function WhatsAppFloat(_props?: { text?: string }) {
  return null;
}
