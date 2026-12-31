'use client';
import Link from 'next/link';
import { use, useEffect, useState, type CSSProperties } from 'react';
import { ArrowLeft, Download, Gift, MapPin, PackageSearch, RotateCcw } from 'lucide-react';
import { downloadInvoice } from '@/lib/invoice';
import SiteHeader from '@/components/SiteHeader';
import OrderTimeline from '@/components/OrderTimeline';
import QRCode from '@/components/QRCode';
import ToastViewport from '@/components/ToastViewport';
import { useStore, type Order } from '@/store/cartStore';
import { themeCssVars } from '@/lib/themes';
import { inr } from '@/lib/format';

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const orders = useStore((s) => s.orders);
  const reorder = useStore((s) => s.reorder);
  const pushToast = useStore((s) => s.pushToast);
  const category = useStore((s) => s.category);
  const [now, setNow] = useState(Date.now());
  const [remote, setRemote] = useState<Order | null>(null);
  const [origin, setOrigin] = useState('');

  useEffect(() => { setOrigin(window.location.origin); }, []);
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (orders.some((o) => o.id === id)) return;
    let alive = true;
    fetch('/api/orders').then((r) => r.json()).then((d) => {
      if (!alive) return;
      const found = (d.orders || []).find((o: any) => o.id === id);
      if (found) setRemote({ ...found, items: found.items || [], createdAt: found.createdAt || Date.now(), status: found.status || 'CONFIRMED' });
    }).catch(() => {});
    return () => { alive = false; };
  }, [id, orders]);

  const order = orders.find((o) => o.id === id) || remote;

  return (
    <div style={themeCssVars(category) as CSSProperties} className="min-h-screen bg-cream">
      <SiteHeader />
      <main className="max-w-4xl mx-auto px-3 sm:px-4 py-5 pb-24">
        <Link href="/my-orders" className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:underline"><ArrowLeft size={15} /> My Orders</Link>

        {!order ? (
          <div className="bg-white border border-dashed border-brand-200 rounded-3xl py-16 px-6 text-center mt-5 animate-rise">
            <PackageSearch size={48} className="mx-auto text-brand-200" />
            <h1 className="font-extrabold text-lg mt-3">Order #{id} is device par nahi mila</h1>
            <p className="text-sm text-neutral-500 mt-1 max-w-md mx-auto">Demo orders isi device ke localStorage mein save hote hain. Jis phone/browser se order kiya tha, wahin se ye link kholo — ya My Orders dekho.</p>
            <Link href="/my-orders" className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-brand-700 text-white font-bold text-sm">My Orders kholo</Link>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-start gap-3 mt-3 animate-rise">
              <div className="flex-1 min-w-[220px]">
                <h1 className="text-2xl sm:text-3xl font-black">Order #{order.id}</h1>
                <p className="text-sm text-neutral-500 mt-1">{order.etaLabel} · {order.payment} · {inr(order.total)} · {order.hub}</p>
                <p className="text-xs text-neutral-400 flex items-start gap-1 mt-1.5"><MapPin size={13} className="mt-0.5 shrink-0 text-brand-600" /> {order.address}, {order.city} — {order.pincode} · {order.phone}</p>
              </div>
              <button onClick={() => { reorder(order); pushToast('Matching sets cart mein add ho gaye.'); }} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-extrabold hover:bg-brand-800 active:scale-95 transition">
                <RotateCcw size={15} /> Reorder matching sets
              </button>
              <button onClick={() => downloadInvoice(order)} className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border-2 border-brand-600 text-brand-700 text-sm font-extrabold hover:bg-brand-50 active:scale-95 transition">
                <Download size={15} /> Invoice
              </button>
            </div>

            <div className="grid sm:grid-cols-[1.5fr_1fr] gap-4 mt-5 items-start">
              <section className="bg-white border border-brand-100 rounded-3xl p-4 sm:p-5 shadow-card animate-rise" aria-label="Live tracking">
                <h2 className="font-extrabold">Live tracking</h2>
                <p className="text-[11px] text-neutral-400">Demo timing accelerated hai — asli orders 2–4 din (custom 4–6 din) mein pahuchte hain. Admin status update karega to yahin dikhega.</p>
                <OrderTimeline order={order} now={now} />
              </section>

              <div className="space-y-3">
                <section className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card text-center animate-rise" style={{ animationDelay: '100ms' }} aria-label="Order QR code">
                  <QRCode value={`${origin || 'https://khanak'}${origin ? `/order/${order.id}` : ''} — Khanak Order ${order.id}`} size={140} label={`Scan karo — Order #${order.id} live tracking`} />
                </section>
                <section className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card animate-rise" style={{ animationDelay: '180ms' }} aria-label="Receipt">
                  <h2 className="font-extrabold text-sm">Receipt</h2>
                  <ul className="mt-2 space-y-1.5 text-sm">
                    {order.items.map((i) => (
                      <li key={i.key}>
                        <span className="flex justify-between gap-2"><span className="min-w-0 truncate">{i.name} <span className="text-neutral-400">×{i.qty} · {i.size}</span></span><b className="shrink-0">{inr(i.price * i.qty)}</b></span>
                        {i.personalisation && <span className="text-[11px] font-semibold text-gold-700 flex items-center gap-1"><Gift size={10} /> Box: “{i.personalisation.brideName}”{i.personalisation.weddingDate ? ` · ${new Date(i.personalisation.weddingDate + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}</span>}
                        {i.custom && <span className="text-[11px] text-neutral-400 block">{i.custom.shadeName} · {i.custom.style}{i.custom.finish ? ` · ${i.custom.finish}` : ''}</span>}
                      </li>
                    ))}
                  </ul>
                  <div className="text-xs space-y-1 text-neutral-600 border-t border-brand-100 mt-3 pt-2.5">
                    <p className="flex justify-between"><span>Subtotal</span><span>{inr(order.subtotal)}</span></p>
                    {order.discount > 0 && <p className="flex justify-between text-emerald-700"><span>Promo {order.promoCode}</span><span>−{inr(order.discount)}</span></p>}
                    {order.engravingFee > 0 && <p className="flex justify-between text-gold-700"><span>Engraving</span><span>{inr(order.engravingFee)}</span></p>}
                    <p className="flex justify-between"><span>Delivery + handling</span><span>{inr(order.deliveryFee + order.handlingFee)}</span></p>
                    <p className="flex justify-between font-black text-sm text-neutral-900 border-t pt-1.5"><span>Total ({order.payment})</span><span>{inr(order.total)}</span></p>
                  </div>
                </section>
              </div>
            </div>
          </>
        )}
      </main>
      <ToastViewport />
    </div>
  );
}
