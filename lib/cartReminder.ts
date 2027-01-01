/** Client-side helper: silently enrols / cancels the automatic
 *  "your cart is waiting" WhatsApp reminder for a signed-in customer.
 *  Fire-and-forget — reminders must never block shopping. */
export async function syncCartReminder(p: {
  phone: string;
  name?: string;
  productName?: string;
  cartValue?: number;
  clear?: boolean;
}): Promise<void> {
  try {
    await fetch('/api/cart-reminders', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(p),
    });
  } catch { /* best-effort only */ }
}
