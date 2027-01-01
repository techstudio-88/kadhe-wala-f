'use client';
import Link from 'next/link';
import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowRight, LifeBuoy, PackageCheck, RotateCcw, Send, CheckCircle2 } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import OrderTimeline from '@/components/OrderTimeline';
import ToastViewport from '@/components/ToastViewport';
import { useStore } from '@/store/cartStore';
import { themeCssVars } from '@/lib/themes';
import { inr } from '@/lib/format';

export default function MyOrdersPage() {
  const orders = useStore((s) => s.orders);
  const reorder = useStore((s) => s.reorder);
  const pushToast = useStore((s) => s.pushToast);
  const profile = useStore((s) => s.profile);
  const account = useStore((s) => s.user);
  const category = useStore((s) => s.category);
  const [now, setNow] = useState(Date.now());
  const [openId, setOpenId] = useState<string | null>(null);
  const [subject, setSubject] = useState(''); const [message, setMessage] = useState(''); const [ticketFor, setTicketFor] = useState('');
  const [sending, setSending] = useState(false);
  const [ticketDone, setTicketDone] = useState('');
  const [ticketStatus, setTicketStatus] = useState('');
  const [ticketResolution, setTicketResolution] = useState('');

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(t);
  }, []);

  const sendTicket = async () => {
    if (subject.trim().length < 2 || message.trim().length < 5) { pushToast('Please write both a subject and a message (a little detail helps).', 'err'); return; }
    setSending(true);
    try {
      const res = await fetch('/api/admin/support', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: profile.name, email: account?.email || '', subject: subject.trim(), message: message.trim(), orderId: ticketFor || undefined }),
      });
      const data = await res.json();
      pushToast(res.ok ? `Ticket ${data.id} created — support will reply soon.` : 'Ticket could not be created — please try again.', res.ok ? 'ok' : 'err');
      if (res.ok) { setSubject(''); setMessage(''); setTicketDone(data.id || 'created'); setTicketStatus(data.status || ''); setTicketResolution(data.resolution || ''); }
    } catch { pushToast('Network error — ticket was not saved.', 'err'); }
    setSending(false);
  };

  return (
    <div style={themeCssVars(category) as CSSProperties} className="min-h-screen bg-cream">
      <SiteHeader />
      <main className="max-w-5xl mx-auto px-3 sm:px-4 py-5 pb-32">
        <h1 className="text-2xl sm:text-3xl font-black animate-rise">My Orders</h1>
        <p className="text-sm text-neutral-500 mt-1">Live status, reorder and support — all in one place.</p>

        {orders.length === 0 ? (
          <div className="bg-white border border-dashed border-brand-200 rounded-3xl py-16 px-6 text-center mt-5 animate-rise">
            <PackageCheck size={48} className="mx-auto text-brand-200" />
            <h2 className="font-extrabold text-lg mt-3">No orders yet</h2>
            <p className="text-sm text-neutral-500 mt-1">Your first bridal set will be at your door in 2–4 days.</p>
            <Link href="/shop" className="inline-flex items-center gap-2 mt-4 px-5 py-3 rounded-xl bg-brand-700 text-white font-extrabold text-sm active:scale-95 transition">Go to shop <ArrowRight size={16} /></Link>
          </div>
        ) : (
          <div className="space-y-3 mt-5">
            {orders.map((o, ix) => {
              const open = openId === o.id;
              const wedding = o.items.some((i) => i.personalisation);
              return (
                <article key={o.id} className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card animate-rise" style={{ animationDelay: `${Math.min(ix, 6) * 70}ms` }}>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex-1 min-w-[160px]">
                      <p className="font-extrabold flex flex-wrap items-center gap-1.5">#{o.id}
                        {wedding && <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-gold-100 text-gold-700">Wedding order</span>}
                      </p>
                      <p className="text-xs text-neutral-500">{new Date(o.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })} · {o.items.reduce((a, i) => a + i.qty, 0)} items · {o.payment} · <b>{inr(o.total)}</b></p>
                    </div>
                    <Link href={`/order/${o.id}`} className="px-3.5 py-2 rounded-lg bg-brand-700 text-white text-xs font-extrabold hover:bg-brand-800 active:scale-95 transition">Live tracking</Link>
                    <button onClick={() => { reorder(o); pushToast('Matching sets cart mein add ho gaye — bridesmaids/family ke liye ready.'); }} className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg border-2 border-brand-600 text-brand-700 text-xs font-extrabold hover:bg-brand-50 active:scale-95 transition">
                      <RotateCcw size={13} /> Reorder matching sets
                    </button>
                    <button onClick={() => setOpenId(open ? null : o.id)} aria-expanded={open} className="px-3.5 py-2 rounded-lg bg-brand-50 text-brand-800 text-xs font-extrabold active:scale-95 transition">{open ? 'Hide timeline' : 'Timeline'}</button>
                  </div>
                  <div className="mt-3"><OrderTimeline order={o} now={now} compact={!open} /></div>
                  {open && (
                    <div className="mt-3 border-t border-brand-100 pt-1">
                      <OrderTimeline order={o} now={now} />
                      <ul className="mt-3 space-y-1 text-sm border-t border-brand-100 pt-3">
                        {o.items.map((i) => (
                          <li key={i.key} className="flex justify-between gap-2"><span className="min-w-0 truncate">{i.name} <span className="text-neutral-400">×{i.qty} · {i.size}</span></span><b className="shrink-0">{inr(i.price * i.qty)}</b></li>
                        ))}
                        {o.engravingFee > 0 && <li className="flex justify-between text-gold-700 font-semibold"><span>Velvet-box engraving</span><span>{inr(o.engravingFee)}</span></li>}
                      </ul>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <section className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card mt-6 animate-rise" aria-label="Support ticket">
          <h2 className="font-extrabold flex items-center gap-2"><LifeBuoy size={18} className="text-brand-600" /> Create a support ticket</h2>
          <p className="text-xs text-neutral-500 mt-1">Breakage, size exchange, late delivery — create a ticket and the support team will check and reply. Verified breakage claims get a free replacement shipped, and the broken piece stays with you.</p>
          {ticketDone ? (
            <div className="mt-4 bg-emerald-50 border border-emerald-200 rounded-2xl p-4 animate-rise" role="status">
              <p className="font-extrabold text-emerald-800 flex items-center gap-1.5"><CheckCircle2 size={18} /> Ticket {ticketDone} created{ticketStatus === 'AUTO_APPROVED' ? ' — breakage verified' : ''}</p>
              <p className="text-xs text-emerald-700 mt-1">{ticketResolution || 'Our support team will reply within 24 hours. Updates arrive by email and WhatsApp.'}</p>
              <div className="flex flex-wrap gap-2 mt-3">
                <button onClick={() => { setTicketDone(''); setTicketResolution(''); setTicketStatus(''); }} className="px-4 py-2.5 rounded-xl bg-white border-2 border-emerald-300 text-emerald-800 text-xs font-extrabold active:scale-95 transition">Create another ticket</button>
                <a href="/my-orders" className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold active:scale-95 transition">Reorder from My Orders</a>
                <Link href="/shop" className="px-4 py-2.5 rounded-xl bg-brand-700 hover:bg-brand-800 text-white text-xs font-extrabold active:scale-95 transition">Continue shopping</Link>
              </div>
            </div>
          ) : (<>
          <div className="grid sm:grid-cols-2 gap-2 mt-3">
            <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Subject — e.g. Glass bangle arrived broken" aria-label="Subject" className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
            <select value={ticketFor} onChange={(e) => setTicketFor(e.target.value)} aria-label="Related order" className="border rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-brand-600">
              <option value="">General query (no order)</option>
              {orders.map((o) => <option key={o.id} value={o.id}>Order #{o.id}</option>)}
            </select>
          </div>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} placeholder="Describe the issue in detail — for breakage, upload a photo (or WhatsApp it to us)." aria-label="Message" className="mt-2 w-full border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600 resize-none" />
          <button onClick={sendTicket} disabled={sending} className="mt-2.5 px-5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-extrabold flex items-center gap-2 hover:bg-brand-800 disabled:opacity-60 active:scale-95 transition">
            <Send size={15} /> {sending ? 'Sending…' : 'Send ticket'}
          </button>
          </>)}
        </section>
      </main>
      <ToastViewport />
    </div>
  );
}
