'use client';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, LifeBuoy, Lock, LogOut, Package, RefreshCcw, Sparkles, Truck } from 'lucide-react';
import ToastViewport from '@/components/ToastViewport';
import { useStore } from '@/store/cartStore';
import { inr } from '@/lib/format';

type OrderRow = { id: string; name?: string; customerName?: string; phone?: string; total: number; items: any[]; status?: string; createdAt: number; payment?: string; city?: string };
type MatchRow = { id: string; customerName?: string; shadeName: string; shadeCss?: string; style: string; finish?: string; size?: string; status: string; createdAt: number };
type TicketRow = { id: string; name?: string; subject: string; message: string; orderId?: string; status: string; createdAt: number };

const ORDER_STATUSES = ['CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

export default function AdminPage() {
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState<'orders' | 'matches' | 'support'>('orders');
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const pushToast = useStore((s) => s.pushToast);
  const localOrders = useStore((s) => s.orders);
  const updateOrderStatus = useStore((s) => s.updateOrderStatus);

  useEffect(() => { const saved = sessionStorage.getItem('khanak-admin-pin'); if (saved) { setPin(saved); setUnlocked(true); } }, []);

  const api = useCallback(async (path: string, init?: RequestInit) => {
    const res = await fetch(path, { ...init, headers: { 'content-type': 'application/json', 'x-admin-pin': pin, ...(init?.headers || {}) } });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) { setErr('Galat PIN — admin access bandh hai. Demo PIN page par hint mein diya hai.'); setUnlocked(false); sessionStorage.removeItem('khanak-admin-pin'); throw new Error('unauthorized'); }
    if (!res.ok) throw new Error(data?.error || 'Request failed');
    return data;
  }, [pin]);

  const loadAll = useCallback(async () => {
    setLoading(true); setErr('');
    try {
      const [o, m, t] = await Promise.all([
        api('/api/admin/orders').catch(() => ({ orders: [] })),
        api('/api/admin/match-requests').catch(() => ({ requests: [] })),
        api('/api/admin/support').catch(() => ({ tickets: [] })),
      ]);
      const remote: OrderRow[] = o.orders || [];
      const byId = new Map<string, OrderRow>();
      remote.forEach((x: any) => byId.set(x.id, { ...x, name: x.name || x.customerName, createdAt: x.createdAt || Date.now() }));
      localOrders.forEach((x) => byId.set(x.id, { id: x.id, name: x.name, phone: x.phone, total: x.total, items: x.items, status: x.status, createdAt: x.createdAt, payment: x.payment, city: x.city }));
      setOrders([...byId.values()].sort((a, b) => b.createdAt - a.createdAt));
      setMatches(m.requests || []);
      setTickets(t.tickets || []);
    } finally { setLoading(false); }
  }, [api, localOrders]);

  useEffect(() => { if (unlocked) loadAll(); }, [unlocked]); // eslint-disable-line

  const unlock = () => {
    sessionStorage.setItem('khanak-admin-pin', pin);
    setUnlocked(true);
    pushToast('Admin panel khul gaya.', 'info');
  };
  const lock = () => { sessionStorage.removeItem('khanak-admin-pin'); setUnlocked(false); setPin(''); };

  const setOrderStatus = async (id: string, status: string) => {
    try {
      await api(`/api/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      setOrders((os) => os.map((o) => o.id === id ? { ...o, status } : o));
      updateOrderStatus(id, status);
      pushToast(`Order #${id} → ${status}`, 'ok');
    } catch { pushToast('Status update nahi hua — dobara try karo.', 'err'); }
  };
  const setMatchStatus = async (id: string, status: string) => {
    try {
      await api('/api/admin/match-requests', { method: 'PATCH', body: JSON.stringify({ id, status }) });
      setMatches((ms) => ms.map((m) => m.id === id ? { ...m, status } : m));
      pushToast(`Match request ${id} → ${status}`, 'ok');
    } catch { pushToast('Update nahi hua.', 'err'); }
  };
  const setTicketStatus = async (id: string, status: string) => {
    try {
      await api('/api/admin/support', { method: 'PATCH', body: JSON.stringify({ id, status }) });
      setTickets((ts) => ts.map((x) => x.id === id ? { ...x, status } : x));
      pushToast(`Ticket ${id} → ${status}`, 'ok');
    } catch { pushToast('Update nahi hua.', 'err'); }
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-brand-950 via-brand-900 to-brand-800 grid place-items-center px-4">
        <div className="bg-cream rounded-3xl shadow-pop p-6 w-full max-w-sm animate-rise">
          <span className="w-14 h-14 rounded-2xl bg-brand-700 text-gold-300 grid place-items-center mx-auto"><Lock size={26} /></span>
          <h1 className="text-xl font-black text-center mt-3">Khanak Admin</h1>
          <p className="text-sm text-neutral-500 text-center mt-1">Orders, AI match requests aur support tickets — ek panel mein.</p>
          <label className="block text-xs font-extrabold text-neutral-600 mt-4" htmlFor="pin">ADMIN PIN</label>
          <input id="pin" type="password" value={pin} onChange={(e) => setPin(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && pin) unlock(); }} placeholder="PIN daalo" className="mt-1 w-full border rounded-xl px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
          {err && <p className="text-xs font-bold text-red-600 mt-2" role="alert">{err}</p>}
          <button onClick={unlock} disabled={!pin} className="mt-3 w-full py-3 rounded-xl bg-brand-700 text-white font-extrabold disabled:opacity-50 hover:bg-brand-800 active:scale-[.98] transition">Panel kholo</button>
          <p className="text-[11px] text-neutral-400 text-center mt-2">Demo PIN: <b>khanak123</b> · Production mein Vercel env mein <b>ADMIN_PIN</b> set karna.</p>
          <Link href="/" className="block text-center text-sm font-bold text-brand-700 underline mt-3">← Store par wapas</Link>
        </div>
        <ToastViewport />
      </div>
    );
  }

  const selCls = 'border rounded-lg px-2 py-1.5 text-xs font-extrabold bg-white outline-none focus:ring-2 focus:ring-brand-600';

  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-40 bg-gradient-to-r from-brand-950 via-brand-900 to-brand-800 shadow-lg text-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 flex items-center gap-3">
          <Link href="/" className="font-black text-xl">khanak<span className="text-gold-400">.</span> <span className="text-[11px] font-extrabold tracking-[.2em] text-gold-300 uppercase ml-1">Admin</span></Link>
          <span className="flex-1" />
          <button onClick={loadAll} disabled={loading} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-extrabold active:scale-95 transition"><RefreshCcw size={13} className={loading ? 'animate-spin' : ''} /> Refresh</button>
          <button onClick={lock} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-100 text-xs font-extrabold active:scale-95 transition"><LogOut size={13} /> Lock</button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-5 pb-24">
        <div className="grid grid-cols-3 gap-2.5" aria-label="Summary">
          {[
            { icon: <Package size={17} />, label: 'Orders', value: orders.length },
            { icon: <Sparkles size={17} />, label: 'Match requests', value: matches.filter((m) => m.status === 'PENDING').length + ' pending' },
            { icon: <LifeBuoy size={17} />, label: 'Support open', value: tickets.filter((x) => x.status === 'OPEN').length },
          ].map((c) => (
            <div key={c.label} className="bg-white border border-brand-100 rounded-2xl p-3.5 shadow-card flex items-center gap-3 animate-rise">
              <span className="w-10 h-10 rounded-full bg-brand-50 text-brand-700 grid place-items-center shrink-0">{c.icon}</span>
              <span><span className="block font-black text-lg leading-none">{c.value}</span><span className="text-[11px] font-bold text-neutral-400">{c.label}</span></span>
            </div>
          ))}
        </div>

        <div className="flex gap-2 mt-4 overflow-x-auto no-scrollbar" role="tablist" aria-label="Admin sections">
          {([['orders', 'Orders', <Package key="i" size={15} />], ['matches', 'AI Match Requests', <Sparkles key="i" size={15} />], ['support', 'Support Tickets', <LifeBuoy key="i" size={15} />]] as const).map(([id, label, icon]) => (
            <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
              className={`flex items-center gap-1.5 shrink-0 px-4 py-2.5 rounded-full border-2 text-sm font-extrabold transition active:scale-95 ${tab === id ? 'bg-brand-700 text-white border-brand-700 shadow-card' : 'bg-white border-brand-100 text-neutral-700 hover:border-brand-300'}`}>{icon}{label}</button>
          ))}
        </div>

        {err && <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5 mt-3" role="alert">{err}</p>}
        {loading && <p className="text-sm font-semibold text-brand-700 mt-4">Karkhana records load ho rahe hain…</p>}

        {tab === 'orders' && (
          <section className="mt-4 space-y-2.5" aria-label="Orders">
            {orders.length === 0 && !loading && <Empty text="Abhi koi order nahi mila. Pehla order store se aate hi yahan dikhega." />}
            {orders.map((o) => (
              <article key={o.id} className="bg-white border border-brand-100 rounded-2xl p-3.5 shadow-card animate-rise">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex-1 min-w-[180px]">
                    <p className="font-extrabold text-sm">#{o.id} <span className="text-neutral-400 font-semibold">· {o.name || 'Customer'}</span></p>
                    <p className="text-xs text-neutral-500">{new Date(o.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })} · {o.items?.length || 0} items · {inr(Number(o.total || 0))}{o.payment ? ` · ${o.payment}` : ''}{o.city ? ` · ${o.city}` : ''}</p>
                    <p className="text-[11px] text-neutral-400 truncate max-w-md">{(o.items || []).map((i: any) => `${i.name} ×${i.qty}`).join(', ')}</p>
                  </div>
                  <label className="text-[10px] font-extrabold text-neutral-400">STATUS
                    <select value={o.status || 'CONFIRMED'} onChange={(e) => setOrderStatus(o.id, e.target.value)} aria-label={`Status for order ${o.id}`} className={`${selCls} block mt-0.5`}>
                      {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </label>
                  <button onClick={() => setOrderStatus(o.id, 'SHIPPED')} className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700 active:scale-95 transition"><Truck size={14} /> Dispatch</button>
                  <Link href={`/order/${o.id}`} className="px-3.5 py-2.5 rounded-xl border-2 border-brand-600 text-brand-700 text-xs font-extrabold hover:bg-brand-50 active:scale-95 transition">Detail</Link>
                </div>
              </article>
            ))}
          </section>
        )}

        {tab === 'matches' && (
          <section className="mt-4 space-y-2.5" aria-label="AI match requests">
            {matches.length === 0 && !loading && <Empty text="Koi shade-match request nahi hai. Customer /ai-match se request karega to yahan review ke liye aayega." />}
            {matches.map((m) => (
              <article key={m.id} className="bg-white border border-brand-100 rounded-2xl p-3.5 shadow-card flex flex-wrap items-center gap-3 animate-rise">
                <span className="w-12 h-12 rounded-full border-[3px] border-white shadow shrink-0" style={{ background: m.shadeCss || '#7e1a3a' }} aria-hidden />
                <div className="flex-1 min-w-[180px]">
                  <p className="font-extrabold text-sm">{m.shadeName} <span className="text-neutral-400 font-semibold">· {m.style}{m.finish ? ` · ${m.finish}` : ''}{m.size ? ` · ${m.size}` : ''}</span></p>
                  <p className="text-xs text-neutral-500">#{m.id} · {m.customerName || 'Guest'} · {new Date(m.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p>
                </div>
                <span className={`text-[10px] font-extrabold px-2 py-1 rounded-md ${m.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : m.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-gold-100 text-gold-700'}`}>{m.status}</span>
                <label className="text-[10px] font-extrabold text-neutral-400">REVIEW
                  <select value={m.status} onChange={(e) => setMatchStatus(m.id, e.target.value)} aria-label={`Review status for ${m.id}`} className={`${selCls} block mt-0.5`}>
                    {['PENDING', 'IN_PROGRESS', 'APPROVED', 'REJECTED'].map((s) => <option key={s}>{s}</option>)}
                  </select>
                </label>
              </article>
            ))}
          </section>
        )}

        {tab === 'support' && (
          <section className="mt-4 space-y-2.5" aria-label="Support tickets">
            {tickets.length === 0 && !loading && <Empty text="Koi support ticket nahi hai. Customer /my-orders se ticket banayega to yahan aayega." />}
            {tickets.map((x) => (
              <article key={x.id} className="bg-white border border-brand-100 rounded-2xl p-3.5 shadow-card animate-rise">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex-1 min-w-[200px]">
                    <p className="font-extrabold text-sm">{x.subject} <span className="text-neutral-400 font-semibold">· #{x.id}</span></p>
                    <p className="text-xs text-neutral-500">{x.name || 'Customer'}{x.orderId ? ` · Order #${x.orderId}` : ''} · {new Date(x.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</p>
                    <p className="text-sm text-neutral-600 mt-1 leading-relaxed">{x.message}</p>
                  </div>
                  <label className="text-[10px] font-extrabold text-neutral-400">STATUS
                    <select value={x.status} onChange={(e) => setTicketStatus(x.id, e.target.value)} aria-label={`Status for ticket ${x.id}`} className={`${selCls} block mt-0.5`}>
                      {['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'].map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </label>
                </div>
              </article>
            ))}
          </section>
        )}

        <p className="text-[11px] text-neutral-400 mt-5 flex items-center gap-1.5"><ClipboardList size={12} /> Records Supabase se aate hain jab env keys set hon; warna is server ki in-memory book + is device ke orders merge hote hain. PIN: ADMIN_PIN env set karo (demo: <b>khanak123</b>).</p>
      </main>
      <ToastViewport />
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="bg-white border border-dashed border-brand-200 rounded-3xl py-12 px-6 text-center text-sm text-neutral-500 animate-rise">{text}</div>;
}
