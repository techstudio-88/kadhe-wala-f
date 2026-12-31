import type { Order } from '@/store/cartStore';
import { inr } from '@/lib/format';

/** Builds a printable, self-contained tax-invoice HTML document for an
 *  order and downloads it — works fully offline, no server round-trip. */

const esc = (s: string) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function invoiceHtml(order: Order): string {
  const rows = order.items.map((i) => `
    <tr>
      <td>${esc(i.name)}<div class="sub">Size ${esc(i.size)}${i.custom ? ` · ${esc(i.custom.shadeName)} · ${esc(i.custom.style)}${i.custom.finish ? ` · ${esc(i.custom.finish)}` : ''}` : ''}${i.personalisation ? ` · Velvet box engraving: “${esc(i.personalisation.brideName)}”` : ''}</div></td>
      <td class="r">${inr(i.price)}</td><td class="r">${i.qty}</td><td class="r">${inr(i.price * i.qty)}</td>
    </tr>`).join('');
  const feeRows = [
    order.discount > 0 ? `<tr><td colspan="3" class="r muted">Discount${order.promoCode ? ` (${esc(order.promoCode)})` : ''}</td><td class="r">−${inr(order.discount)}</td></tr>` : '',
    order.engravingFee > 0 ? `<tr><td colspan="3" class="r muted">Velvet-box engraving</td><td class="r">${inr(order.engravingFee)}</td></tr>` : '',
    `<tr><td colspan="3" class="r muted">Delivery</td><td class="r">${order.deliveryFee === 0 ? 'FREE' : inr(order.deliveryFee)}</td></tr>`,
    `<tr><td colspan="3" class="r muted">Handling</td><td class="r">${order.handlingFee === 0 ? 'FREE' : inr(order.handlingFee)}</td></tr>`,
  ].join('');
  const date = new Date(order.createdAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Khanak Invoice ${esc(order.id)}</title>
<style>
  body{font-family:Georgia,'Times New Roman',serif;color:#262019;margin:0;background:#f6efe2}
  .page{max-width:760px;margin:24px auto;background:#fffdf8;border:1px solid #e8dcc3;border-radius:14px;padding:36px 40px;box-shadow:0 10px 40px rgba(60,10,30,.12)}
  .head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px double #7e1a3a;padding-bottom:16px}
  .brand{font-size:32px;font-weight:900;color:#5c0f28;letter-spacing:-.5px} .brand span{color:#c9a227}
  .tag{font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#8a6d1d}
  .meta{text-align:right;font-size:12px;color:#6b5d4f} .meta b{color:#262019}
  h2{font-size:13px;letter-spacing:2px;text-transform:uppercase;color:#7e1a3a;margin:22px 0 8px}
  .addr{font-size:13px;line-height:1.55;background:#faf3e3;border:1px solid #efe3c8;border-radius:10px;padding:12px 14px}
  table{width:100%;border-collapse:collapse;font-size:13px;margin-top:6px}
  th{text-align:left;font-size:11px;letter-spacing:1px;text-transform:uppercase;color:#8a6d1d;border-bottom:2px solid #7e1a3a;padding:8px 6px}
  td{padding:9px 6px;border-bottom:1px solid #f0e6d2;vertical-align:top}
  .r{text-align:right} .sub{font-size:11px;color:#8a7a63;margin-top:2px} .muted{color:#6b5d4f}
  .total td{border-top:2px solid #7e1a3a;border-bottom:none;font-size:16px;font-weight:900;color:#5c0f28;padding-top:12px}
  .note{font-size:12px;line-height:1.6;color:#6b5d4f;background:#faf3e3;border:1px dashed #c9a227;border-radius:10px;padding:12px 14px;margin-top:22px}
  .foot{margin-top:26px;text-align:center;font-size:11px;color:#9a8a74;border-top:1px solid #efe3c8;padding-top:14px}
  @media print{body{background:#fff}.page{box-shadow:none;border:none;margin:0}}
</style></head><body>
<div class="page">
  <div class="head">
    <div><div class="brand">khanak<span>.</span></div><div class="tag">Kade · Kangan · Chudi · Firozabad</div>
    <div class="sub" style="margin-top:6px">Firozabad, Uttar Pradesh — Bharat</div></div>
    <div class="meta"><b>TAX INVOICE</b><br>Invoice / Order No: <b>${esc(order.id)}</b><br>Date: ${date}<br>Payment: ${esc(order.payment)}</div>
  </div>
  <h2>Billed to</h2>
  <div class="addr"><b>${esc(order.name)}</b><br>${esc(order.address)}, ${esc(order.city)} — ${esc(order.pincode)}<br>Mobile: ${esc(order.phone)} · Hub: ${esc(order.hub)}</div>
  <h2>Items</h2>
  <table><thead><tr><th>Item</th><th class="r">Rate</th><th class="r">Qty</th><th class="r">Amount</th></tr></thead>
  <tbody>${rows}
  <tr><td colspan="3" class="r muted">Subtotal</td><td class="r">${inr(order.subtotal)}</td></tr>${feeRows}
  <tr class="total"><td colspan="3" class="r">Grand Total (${esc(order.payment)})</td><td class="r">${inr(order.total)}</td></tr>
  </tbody></table>
  <div class="note"><b>Breakage guarantee:</b> glass/lac bangles broken within 7 days of delivery are replaced free — send a photo on WhatsApp.<br>
  <b>Free size exchange</b> (2-2 to 2-10) within 7 days. Thank you for shopping with Khanak — crafted by Firozabad artisans.</div>
  <div class="foot">This is a computer-generated invoice from the Khanak store. For a GST invoice copy, please contact support through the app.</div>
</div></body></html>`;
}

export function downloadInvoice(order: Order): void {
  const blob = new Blob([invoiceHtml(order)], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Khanak-Invoice-${order.id}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1200);
}
