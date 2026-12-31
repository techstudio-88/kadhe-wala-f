'use client';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Ban, Eye, EyeOff, LifeBuoy, Lock, LogOut, Package, Pause, Play, RefreshCcw, ShieldAlert, ShieldCheck, Sparkles, Star, TrendingUp, Truck, UserCheck, Users, X } from 'lucide-react';
import ToastViewport from '@/components/ToastViewport';
import OrderTimeline from '@/components/OrderTimeline';
import BangleArt from '@/components/BangleArt';
import { PRODUCTS } from '@/data/catalog';
import { useStore, type CustomerStatus, type ProductFlag } from '@/store/cartStore';
import { inr } from '@/lib/format';

type OrderRow = { id: string; name?: string; customerName?: string; phone?: string; address?: string; pincode?: string; city?: string; hub?: string; total: number; items: any[]; status?: string; createdAt: number; payment?: string; engravingFee?: number; etaLabel?: string };
type MatchRow = { id: string; customerName?: string; shadeName: string; shadeCss?: string; style: string; finish?: string; size?: string; status: string; createdAt: number };
type TicketRow = { id: string; name?: string; subject: string; message: string; orderId?: string; status: string; createdAt: number };
type CustomerRow = { phone: string; email: string; name: string; status: CustomerStatus; ordersCount: number; totalSpent: number; firstAt: number; lastAt: number };

const ORDER_STATUSES = ['CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];
type TabId = 'overview' | 'orders' | 'customers' | 'products' | 'matches' | 'support';

const fmtK = (v: number) => v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : v >= 1000 ? `₹${(v / 1000).toFixed(1)}k` : inr(v);
const dayStart = (ts: number) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
const normPhone = (p: string) => (p || '').replace(/\D/g, '').slice(-10);

export default function AdminPage() {
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [tab, setTab] = useState<TabId>('overview');
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [matches, setMatches] = useState<MatchRow[]>([]);
  const [tickets, setTickets] = useState<TicketRow[]>([]);
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [flags, setFlags] = useState<Record<string, ProductFlag>>({});
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [prePhone, setPrePhone] = useState(''); const [preName, setPreName] = useState('');

  const pushToast = useStore((s) => s.pushToast);
  const localOrders = useStore((s) => s.orders);
  const updateOrderStatus = useStore((s) => s.updateOrderStatus);
  const profile = useStore((s) => s.profile);
  const accountUser = useStore((s) => s.user);
  const setCustomerStatus = useStore((s) => s.setCustomerStatus);
  const hydrateProductFlags = useStore((s) => s.hydrateProductFlags);

  useEffect(() => { const saved = sessionStorage.getItem('khanak-admin-pin'); if (saved) { setPin(saved); setUnlocked(true); } }, []);

  const api = useCallback(async (path: string, init?: RequestInit) => {
    const res = await fetch(path, { ...init, headers: { 'content-type': 'application/json', 'x-admin-pin': pin, ...(init?.headers || {}) } });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) { setErr('Galat PIN — admin access bandh hai. Demo PIN neeche hint mein diya hai.'); setUnlocked(false); sessionStorage.removeItem('khanak-admin-pin'); throw new Error('unauthorized'); }
    if (!res.ok) throw new Error(data?.error || 'Request failed');
    return data;
  }, [pin]);

  const loadAll = useCallback(async () => {
    setLoading(true); setErr('');
    try {
      const [o, m, t, c, p] = await Promise.all([
        api('/api/admin/orders').catch(() => ({ orders: [] })),
        api('/api/admin/match-requests').catch(() => ({ requests: [] })),
        api('/api/admin/support').catch(() => ({ tickets: [] })),
        api('/api/admin/customers').catch(() => ({ customers: [] })),
        api('/api/admin/products').catch(() => ({ flags: {} })),
      ]);
      const remote: OrderRow[] = o.orders || [];
      const byId = new Map<string, OrderRow>();
      remote.forEach((x: any) => byId.set(x.id, { ...x, name: x.name || x.customerName, createdAt: x.createdAt || Date.now() }));
      localOrders.forEach((x) => byId.set(x.id, { id: x.id, name: x.name, phone: x.phone, address: x.address, pincode: x.pincode, city: x.city, hub: x.hub, total: x.total, items: x.items, status: x.status, createdAt: x.createdAt, payment: x.payment, engravingFee: x.engravingFee, etaLabel: x.etaLabel }));
      const merged = [...byId.values()].sort((a, b) => b.createdAt - a.createdAt);
      setOrders(merged);
      setMatches(m.requests || []);
      setTickets(t.tickets || []);
      if (p.flags) { setFlags(p.flags); hydrateProductFlags(p.flags); }

      // Customers: aggregate from merged orders, overlay server control book.
      const cmap = new Map<string, CustomerRow>();
      for (const ord of merged) {
        const phone = normPhone(ord.phone || '');
        if (!phone) continue;
        const cur = cmap.get(phone) || { phone, email: '', name: ord.name || '', status: 'NORMAL' as CustomerStatus, ordersCount: 0, totalSpent: 0, firstAt: ord.createdAt, lastAt: ord.createdAt };
        cur.ordersCount += 1;
        if (ord.status !== 'CANCELLED') cur.totalSpent += Number(ord.total || 0);
        cur.firstAt = Math.min(cur.firstAt, ord.createdAt);
        cur.lastAt = Math.max(cur.lastAt, ord.createdAt);
        if (ord.name) cur.name = ord.name;
        cmap.set(phone, cur);
      }
      (c.customers || []).forEach((rc: any) => {
        const phone = normPhone(rc.phone || '') || rc.email;
        if (!phone) return;
        const cur = cmap.get(phone);
        if (cur) {
          cur.status = rc.status;
          if (rc.email) cur.email = rc.email;
          if (rc.name && !cur.name) cur.name = rc.name;
        } else {
          cmap.set(phone, { phone: rc.phone, email: rc.email || '', name: rc.name || '', status: rc.status, ordersCount: rc.ordersCount || 0, totalSpent: rc.totalSpent || 0, firstAt: rc.firstAt || rc.updatedAt || Date.now(), lastAt: rc.lastAt || rc.updatedAt || Date.now() });
        }
      });
      setCustomers([...cmap.values()].sort((a, b) => b.totalSpent - a.totalSpent));
    } finally { setLoading(false); }
  }, [api, localOrders, hydrateProductFlags]);

  useEffect(() => { if (unlocked) loadAll(); }, [unlocked]); // eslint-disable-line

  const unlock = () => { sessionStorage.setItem('khanak-admin-pin', pin); setUnlocked(true); pushToast('Admin panel khul gaya.', 'info'); };
  const lock = () => { sessionStorage.removeItem('khanak-admin-pin'); setUnlocked(false); setPin(''); };

  /* ── summaries ─────────────────────────────────────────────────── */
  const live = useMemo(() => orders.filter((o) => o.status !== 'CANCELLED'), [orders]);
  const totalRevenue = useMemo(() => live.reduce((a, o) => a + Number(o.total || 0), 0), [live]);
  const todayRevenue = useMemo(() => { const t0 = dayStart(Date.now()); return live.filter((o) => o.createdAt >= t0).reduce((a, o) => a + Number(o.total || 0), 0); }, [live]);
  const pendingDispatch = useMemo(() => orders.filter((o) => o.status === 'CONFIRMED' || o.status === 'PACKED' || !o.status).length, [orders]);
  const avgOrder = live.length ? Math.round(totalRevenue / live.length) : 0;
  const itemsSold = useMemo(() => live.reduce((a, o) => a + (o.items || []).reduce((x: number, i: any) => x + Number(i.qty || 0), 0), 0), [live]);

  const weekBars = useMemo(() => {
    const today = dayStart(Date.now());
    const bars = [];
    for (let d = 6; d >= 0; d--) {
      const start = today - d * 86400000;
      const rev = live.filter((o) => o.createdAt >= start && o.createdAt < start + 86400000).reduce((a, o) => a + Number(o.total || 0), 0);
      bars.push({ label: new Date(start).toLocaleDateString('en-IN', { weekday: 'short' }), rev });
    }
    return bars;
  }, [live]);
  const weekMax = Math.max(1, ...weekBars.map((b) => b.rev));

  const topProducts = useMemo(() => {
    const map = new Map<string, { name: string; qty: number; rev: number }>();
    live.forEach((o) => (o.items || []).forEach((i: any) => {
      const key = i.productId || i.name;
      const cur = map.get(key) || { name: i.name, qty: 0, rev: 0 };
      cur.qty += Number(i.qty || 0);
      cur.rev += Number(i.price || 0) * Number(i.qty || 0);
      map.set(key, cur);
    }));
    return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, 5);
  }, [live]);

  const highValue = useMemo(() => orders.filter((o) => Number(o.total || 0) >= 50000 && o.status !== 'CANCELLED'), [orders]);

  /* ── actions ───────────────────────────────────────────────────── */
  const setOrderStatus = async (id: string, status: string) => {
    try {
      await api(`/api/admin/orders/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
      setOrders((os) => os.map((o) => o.id === id ? { ...o, status } : o));
      updateOrderStatus(id, status);
      pushToast(status === 'CANCELLED' ? `Order #${id} REFUSE ho gaya — customer ko inform karo.` : `Order #${id} → ${status}`, status === 'CANCELLED' ? 'err' : 'ok');
    } catch { pushToast('Status update nahi hua — dobara try karo.', 'err'); }
  };

  const refuseOrder = (o: OrderRow) => {
    if (!window.confirm(`Order #${o.id} (${inr(Number(o.total || 0))}) REFUSE kar dein? Ye permanent cancel hoga.`)) return;
    setOrderStatus(o.id, 'CANCELLED');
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

  const setCustomer = async (c: { phone: string; email?: string; name?: string }, status: CustomerStatus, askConfirm = true) => {
    if (askConfirm && status === 'BANNED' && !window.confirm(`${c.name || c.phone} ko BAN kar dein? Ye customer login hi nahi kar payega.`)) return;
    if (askConfirm && status === 'HOLD' && !window.confirm(`${c.name || c.phone} ko HOLD par daal dein? Browse chalega, order nahi hoga.`)) return;
    try {
      const data = await api('/api/admin/customers', { method: 'PATCH', body: JSON.stringify({ phone: c.phone, email: c.email || '', name: c.name || '', status }) });
      const rec = data.customer;
      setCustomers((cs) => {
        const key = normPhone(rec.phone || '') || rec.email;
        const ix = cs.findIndex((x) => normPhone(x.phone) === key || (rec.email && x.email === rec.email));
        if (ix >= 0) { const copy = [...cs]; copy[ix] = { ...copy[ix], status: rec.status, email: rec.email || copy[ix].email, name: rec.name || copy[ix].name }; return copy; }
        return [{ phone: rec.phone, email: rec.email, name: rec.name || 'Customer', status: rec.status, ordersCount: 0, totalSpent: 0, firstAt: rec.updatedAt, lastAt: rec.updatedAt }, ...cs];
      });
      const isSelf = (rec.phone && normPhone(rec.phone) === normPhone(profile.phone)) || (rec.email && accountUser?.email === rec.email);
      if (isSelf) setCustomerStatus(rec.status);
      pushToast(status === 'BANNED' ? `${rec.name || rec.phone} BAN ho gaya — login band.` : status === 'HOLD' ? `${rec.name || rec.phone} HOLD par hai — order blocked.` : `${rec.name || rec.phone} NORMAL ho gaya — sab allowed.`, status === 'NORMAL' ? 'ok' : 'err');
    } catch { pushToast('Customer update nahi hua.', 'err'); }
  };

  const patchFlag = async (id: string, patch: ProductFlag, quiet = false) => {
    try {
      const data = await api('/api/admin/products', { method: 'PATCH', body: JSON.stringify({ id, ...patch }) });
      if (data.flags) { setFlags(data.flags); hydrateProductFlags(data.flags); }
      if (!quiet) pushToast('Product control live ho gaya — shop par reflect hoga.', 'ok');
      return true;
    } catch { pushToast('Product update nahi hua.', 'err'); return false; }
  };

  const saveProduct = (e: FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const price = parseInt(String(fd.get('price') || ''), 10);
    const stock = parseInt(String(fd.get('stock') || ''), 10);
    if (Number.isNaN(price) || price < 0 || Number.isNaN(stock) || stock < 0) { pushToast('Price/stock sahi number mein daalo.', 'err'); return; }
    patchFlag(id, { price, stock });
  };

  const preBan = (status: CustomerStatus) => {
    const phone = normPhone(prePhone);
    if (!/^[6-9]\d{9}$/.test(phone)) { pushToast('Sahi 10-digit mobile number daalo.', 'err'); return; }
    setCustomer({ phone, name: preName.trim() }, status).then(() => { setPrePhone(''); setPreName(''); });
  };

  /* ── PIN wall ──────────────────────────────────────────────────── */
  if (!unlocked) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-brand-950 via-brand-900 to-brand-800 grid place-items-center px-4">
        <div className="bg-cream rounded-3xl shadow-pop p-6 w-full max-w-sm animate-rise">
          <span className="w-14 h-14 rounded-2xl bg-brand-700 text-gold-300 grid place-items-center mx-auto"><Lock size={26} /></span>
          <h1 className="text-xl font-black text-center mt-3">Khanak Admin</h1>
          <p className="text-sm text-neutral-500 text-center mt-1">Orders, customers, products, matches aur support — poora control ek panel mein.</p>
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
  const tabs: { id: TabId; label: string; icon: ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <TrendingUp size={15} /> },
    { id: 'orders', label: 'Orders', icon: <Package size={15} />, badge: pendingDispatch || undefined },
    { id: 'customers', label: 'Customers', icon: <Users size={15} />, badge: customers.filter((c) => c.status !== 'NORMAL').length || undefined },
    { id: 'products', label: 'Products', icon: <Sparkles size={15} /> },
    { id: 'matches', label: 'AI Matches', icon: <Sparkles size={15} />, badge: matches.filter((m) => m.status === 'PENDING').length || undefined },
    { id: 'support', label: 'Support', icon: <LifeBuoy size={15} />, badge: tickets.filter((x) => x.status === 'OPEN').length || undefined },
  ];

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
        {err && <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5 mb-3" role="alert">{err}</p>}
        {loading && <p className="text-sm font-semibold text-brand-700 mb-3">Karkhana records load ho rahe hain…</p>}

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1" role="tablist" aria-label="Admin sections">
          {tabs.map((x) => (
            <button key={x.id} role="tab" aria-selected={tab === x.id} onClick={() => setTab(x.id)}
              className={`relative flex items-center gap-1.5 shrink-0 px-4 py-2.5 rounded-full border-2 text-sm font-extrabold transition active:scale-95 ${tab === x.id ? 'bg-brand-700 text-white border-brand-700 shadow-card' : 'bg-white border-brand-100 text-neutral-700 hover:border-brand-300'}`}>
              {x.icon}{x.label}
              {x.badge ? <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${tab === x.id ? 'bg-gold-400 text-brand-950' : 'bg-brand-600 text-white'}`}>{x.badge}</span> : null}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW ─────────────────────────────────────────────── */}
        {tab === 'overview' && (
          <section className="mt-4" aria-label="Overview">
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
              {[
                { label: 'Aaj ki kamai', value: inr(todayRevenue), sub: `${orders.filter((o) => o.createdAt >= dayStart(Date.now()) && o.status !== 'CANCELLED').length} orders aaj` },
                { label: 'Kul kamai (cancelled chhod ke)', value: inr(totalRevenue), sub: `${live.length} live orders` },
                { label: 'Dispatch pending', value: String(pendingDispatch), sub: 'CONFIRMED + PACKED — pakdo jaldi' },
                { label: 'Avg order value', value: inr(avgOrder), sub: `${itemsSold} items bikey total` },
                { label: 'Customers', value: String(customers.length), sub: `${customers.filter((c) => c.status === 'HOLD').length} hold · ${customers.filter((c) => c.status === 'BANNED').length} ban` },
                { label: 'Cancel / refuse hue', value: String(orders.filter((o) => o.status === 'CANCELLED').length), sub: `Match pending: ${matches.filter((m) => m.status === 'PENDING').length} · Tickets open: ${tickets.filter((t) => t.status === 'OPEN').length}` },
              ].map((c, i) => (
                <div key={c.label} className="bg-white border border-brand-100 rounded-2xl p-4 shadow-card animate-rise" style={{ animationDelay: `${i * 60}ms` }}>
                  <p className="text-[11px] font-extrabold text-neutral-400 uppercase tracking-wide">{c.label}</p>
                  <p className="text-2xl font-black mt-1">{c.value}</p>
                  <p className="text-[11px] font-semibold text-neutral-400 mt-0.5">{c.sub}</p>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-[1.4fr_1fr] gap-2.5 mt-2.5">
              <div className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card animate-rise" aria-label="Last 7 days revenue">
                <h3 className="font-extrabold text-sm flex items-center gap-1.5"><TrendingUp size={15} className="text-brand-600" /> Pichhle 7 din ki kamai</h3>
                <div className="flex items-end gap-2 h-36 mt-4 px-1">
                  {weekBars.map((b, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[10px] font-extrabold text-neutral-400">{b.rev > 0 ? fmtK(b.rev) : ''}</span>
                      <div className="w-full max-w-10 rounded-t-lg bg-gradient-to-t from-brand-800 to-gold-400 transition-all duration-700" style={{ height: `${Math.max(3, (b.rev / weekMax) * 100)}%` }} title={inr(b.rev)} />
                      <span className={`text-[10px] font-bold ${i === 6 ? 'text-brand-700' : 'text-neutral-400'}`}>{b.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card animate-rise" style={{ animationDelay: '90ms' }} aria-label="Top products">
                <h3 className="font-extrabold text-sm flex items-center gap-1.5"><Package size={15} className="text-brand-600" /> Sabse zyada bikne wale items</h3>
                {topProducts.length === 0 ? <p className="text-xs text-neutral-400 mt-3">Abhi sales data nahi hai — pehla order aate hi yahan top items dikhenge.</p> : (
                  <ul className="mt-3 space-y-2.5">
                    {topProducts.map((p, i) => (
                      <li key={p.name}>
                        <p className="flex justify-between text-xs font-bold gap-2"><span className="min-w-0 truncate">{i + 1}. {p.name}</span><span className="shrink-0 text-brand-700">{p.qty} pcs · {fmtK(p.rev)}</span></p>
                        <div className="h-1.5 bg-brand-50 rounded-full mt-1 overflow-hidden"><div className="h-full bg-gradient-to-r from-gold-400 to-brand-600 rounded-full transition-all duration-700" style={{ width: `${(p.qty / Math.max(1, topProducts[0].qty)) * 100}%` }} /></div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-2.5 mt-2.5">
              <div className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card animate-rise" style={{ animationDelay: '140ms' }} aria-label="High value orders">
                <h3 className="font-extrabold text-sm flex items-center gap-1.5"><ShieldAlert size={15} className="text-amber-600" /> High-value watchlist (₹50,000+)</h3>
                <p className="text-[11px] text-neutral-400 mt-0.5">Bade orders galti/fraud bhi ho sakte hain — dispatch se pehle customer ko call karke confirm karo. Thik nahi lage to REFUSE kar sakte ho.</p>
                {highValue.length === 0 ? <p className="text-xs text-neutral-400 mt-3">Koi high-value order nahi hai — sab normal range mein chal raha hai.</p> : (
                  <ul className="mt-3 space-y-2">
                    {highValue.map((o) => (
                      <li key={o.id} className="flex flex-wrap items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                        <span className="flex-1 min-w-[150px] text-xs font-bold">#{o.id} · {o.name || 'Customer'} <span className="text-neutral-500 font-semibold">· {o.phone || ''}</span></span>
                        <span className={`text-[10px] font-black px-2 py-1 rounded-md ${Number(o.total) >= 200000 ? 'bg-red-600 text-white' : 'bg-amber-500 text-white'}`}>{inr(Number(o.total || 0))}</span>
                        <button onClick={() => { setTab('orders'); setExpanded(o.id); }} className="text-[11px] font-extrabold text-brand-700 underline underline-offset-2">Detail dekho</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card animate-rise" style={{ animationDelay: '200ms' }} aria-label="Recent orders">
                <h3 className="font-extrabold text-sm flex items-center gap-1.5"><Package size={15} className="text-brand-600" /> Haal ke orders</h3>
                {orders.length === 0 ? <p className="text-xs text-neutral-400 mt-3">Abhi koi order nahi mila.</p> : (
                  <ul className="mt-3 space-y-2">
                    {orders.slice(0, 5).map((o) => (
                      <li key={o.id} className="flex items-center gap-2 text-xs">
                        <span className="flex-1 min-w-0 truncate font-bold">#{o.id} <span className="text-neutral-400 font-semibold">· {o.name || 'Customer'} · {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</span></span>
                        <span className={`text-[10px] font-black px-2 py-1 rounded-md ${o.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : o.status === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800' : 'bg-brand-50 text-brand-700'}`}>{o.status || 'CONFIRMED'}</span>
                        <b className="shrink-0">{inr(Number(o.total || 0))}</b>
                      </li>
                    ))}
                  </ul>
                )}
                <button onClick={() => setTab('orders')} className="mt-3 text-xs font-extrabold text-brand-700 underline underline-offset-2">Saare orders kholo →</button>
              </div>
            </div>
          </section>
        )}

        {/* ── ORDERS ───────────────────────────────────────────────── */}
        {tab === 'orders' && (
          <section className="mt-4 space-y-2.5" aria-label="Orders">
            {orders.length === 0 && !loading && <Empty text="Abhi koi order nahi mila. Pehla order store se aate hi yahan dikhega." />}
            {orders.map((o) => {
              const total = Number(o.total || 0);
              const open = expanded === o.id;
              return (
                <article key={o.id} className={`bg-white border rounded-2xl p-3.5 shadow-card animate-rise ${total >= 200000 ? 'border-red-300' : total >= 50000 ? 'border-amber-300' : 'border-brand-100'}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex-1 min-w-[180px]">
                      <p className="font-extrabold text-sm flex flex-wrap items-center gap-1.5">
                        #{o.id} <span className="text-neutral-400 font-semibold">· {o.name || 'Customer'}</span>
                        {total >= 200000 && <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-red-600 text-white">₹2LAKH+ — PEHLE CONFIRM KARO</span>}
                        {total >= 50000 && total < 200000 && <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300">High value — verify karo</span>}
                      </p>
                      <p className="text-xs text-neutral-500">{new Date(o.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })} · {o.items?.length || 0} items · {inr(total)}{o.payment ? ` · ${o.payment}` : ''}{o.city ? ` · ${o.city}` : ''}</p>
                      <p className="text-[11px] text-neutral-400 truncate max-w-md">{(o.items || []).map((i: any) => `${i.name} ×${i.qty}`).join(', ')}</p>
                    </div>
                    <label className="text-[10px] font-extrabold text-neutral-400">STATUS
                      <select value={o.status || 'CONFIRMED'} onChange={(e) => setOrderStatus(o.id, e.target.value)} aria-label={`Status for order ${o.id}`} className={`${selCls} block mt-0.5`}>
                        {ORDER_STATUSES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </label>
                    <button onClick={() => setOrderStatus(o.id, 'SHIPPED')} className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700 active:scale-95 transition"><Truck size={14} /> Dispatch</button>
                    {o.status !== 'CANCELLED' && (
                      <button onClick={() => refuseOrder(o)} className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border-2 border-red-500 text-red-600 text-xs font-extrabold hover:bg-red-50 active:scale-95 transition"><X size={14} /> Refuse</button>
                    )}
                    <button onClick={() => setExpanded(open ? null : o.id)} aria-expanded={open} className="px-3.5 py-2.5 rounded-xl bg-brand-50 text-brand-800 text-xs font-extrabold active:scale-95 transition">{open ? 'Band karo' : 'Poori detail'}</button>
                  </div>

                  {open && (
                    <div className="mt-3 border-t border-brand-100 pt-3 animate-rise">
                      <div className="grid sm:grid-cols-2 gap-3 text-xs">
                        <div className="bg-cream border border-brand-100 rounded-xl p-3">
                          <p className="font-extrabold text-neutral-500 uppercase tracking-wide text-[10px]">Customer & delivery</p>
                          <p className="font-bold text-sm mt-1">{o.name || 'Customer'}{o.phone ? <> · <a href={`tel:${o.phone}`} className="text-brand-700 underline underline-offset-2">{o.phone}</a></> : ''}</p>
                          <p className="text-neutral-500 leading-relaxed mt-0.5">{o.address || 'Address nahi mila'}, {o.city || ''} — {o.pincode || ''}</p>
                          <p className="text-neutral-400 mt-0.5">Hub: {o.hub || 'Firozabad'} · Payment: {o.payment || '—'} · {o.etaLabel || ''}</p>
                        </div>
                        <div className="bg-cream border border-brand-100 rounded-xl p-3">
                          <p className="font-extrabold text-neutral-500 uppercase tracking-wide text-[10px]">Items — kya banana/pack karna hai</p>
                          <ul className="mt-1.5 space-y-1">
                            {(o.items || []).map((i: any, ix: number) => (
                              <li key={ix} className="flex justify-between gap-2">
                                <span className="min-w-0"><b className="truncate block">{i.name} ×{i.qty}</b><span className="text-neutral-400">Size {i.size}{i.custom ? ` · ${i.custom.shadeName}${i.custom.style ? ` · ${i.custom.style}` : ''}${i.custom.finish ? ` · ${i.custom.finish}` : ''}` : ''}{i.personalisation ? ` · Engraving: “${i.personalisation.brideName}”` : ''}</span></span>
                                <b className="shrink-0">{inr(Number(i.price || 0) * Number(i.qty || 0))}</b>
                              </li>
                            ))}
                            {Number(o.engravingFee || 0) > 0 && <li className="flex justify-between text-gold-700 font-semibold"><span>Velvet-box engraving</span><span>{inr(Number(o.engravingFee))}</span></li>}
                            <li className="flex justify-between font-black border-t border-brand-100 pt-1"><span>Total ({o.payment || '—'})</span><span>{inr(total)}</span></li>
                          </ul>
                        </div>
                      </div>
                      <div className="mt-3 bg-cream border border-brand-100 rounded-xl p-3">
                        <p className="font-extrabold text-neutral-500 uppercase tracking-wide text-[10px] mb-1">Customer ko ye timeline dikhta hai — status yahan se badlo, wahan live update hoga</p>
                        <OrderTimeline order={o as any} now={Date.now()} compact />
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}

        {/* ── CUSTOMERS ────────────────────────────────────────────── */}
        {tab === 'customers' && (
          <section className="mt-4" aria-label="Customers">
            <div className="grid sm:grid-cols-3 gap-2.5 mb-3">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-xs leading-relaxed"><b className="flex items-center gap-1.5"><UserCheck size={14} /> NORMAL</b><span className="text-neutral-600">Sab allowed hai — login, browsing, order, sab kuch normal chalega.</span></div>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-xs leading-relaxed"><b className="flex items-center gap-1.5"><Pause size={14} /> HOLD par daalo</b><span className="text-neutral-600">Login aur browsing chalega, <b>lekin order place nahi hoga</b> — checkout par saaf message dikhega. Payment-jhagda/suspect order wale customers ke liye.</span></div>
              <div className="bg-red-50 border border-red-200 rounded-2xl p-3.5 text-xs leading-relaxed"><b className="flex items-center gap-1.5"><Ban size={14} /> BAN karo</b><span className="text-neutral-600"><b>Login hi band</b> — ye customer kabhi andar aa hi nahi sakta. Sirf tab jab bilkul zaruri ho. Wapas NORMAL kar sakte ho anytime.</span></div>
            </div>

            <div className="bg-white border border-dashed border-brand-300 rounded-2xl p-3.5 mb-3 flex flex-wrap items-center gap-2">
              <p className="text-xs font-extrabold text-brand-800 w-full sm:w-auto">Kisi ko pehle se rokna hai? Number daalo:</p>
              <input value={prePhone} onChange={(e) => setPrePhone(e.target.value)} inputMode="tel" placeholder="10-digit mobile" aria-label="Customer mobile number" className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600 flex-1 min-w-[150px]" />
              <input value={preName} onChange={(e) => setPreName(e.target.value)} placeholder="Naam (optional)" aria-label="Customer name (optional)" className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600 flex-1 min-w-[130px]" />
              <button onClick={() => preBan('HOLD')} className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-500 text-white text-xs font-extrabold hover:bg-amber-600 active:scale-95 transition"><Pause size={13} /> Hold karo</button>
              <button onClick={() => preBan('BANNED')} className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-red-600 text-white text-xs font-extrabold hover:bg-red-700 active:scale-95 transition"><Ban size={13} /> Ban karo</button>
            </div>

            {customers.length === 0 && !loading && <Empty text="Abhi koi customer list nahi hai. Pehla order aate hi customer yahan aayega — ya upar number daal kar pehle se hold/ban kar sakte ho." />}
            <div className="space-y-2.5">
              {customers.map((c) => (
                <article key={c.phone || c.email} className={`bg-white border rounded-2xl p-3.5 shadow-card flex flex-wrap items-center gap-3 animate-rise ${c.status === 'BANNED' ? 'border-red-300 opacity-80' : c.status === 'HOLD' ? 'border-amber-300' : 'border-brand-100'}`}>
                  <span className={`w-11 h-11 rounded-full grid place-items-center font-black text-lg shrink-0 ${c.status === 'BANNED' ? 'bg-red-100 text-red-600' : c.status === 'HOLD' ? 'bg-amber-100 text-amber-700' : 'bg-brand-50 text-brand-700'}`} aria-hidden>{(c.name || '?')[0]?.toUpperCase()}</span>
                  <div className="flex-1 min-w-[170px]">
                    <p className="font-extrabold text-sm flex flex-wrap items-center gap-1.5">{c.name || 'Customer'}
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${c.status === 'BANNED' ? 'bg-red-600 text-white' : c.status === 'HOLD' ? 'bg-amber-500 text-white' : 'bg-emerald-100 text-emerald-800'}`}>{c.status === 'NORMAL' ? 'NORMAL' : c.status === 'HOLD' ? 'HOLD — ORDER BLOCKED' : 'BANNED — LOGIN BAND'}</span>
                    </p>
                    <p className="text-xs text-neutral-500">{c.email || 'email nahi'} · {c.phone || 'phone nahi'} · {c.ordersCount} orders · kul {inr(c.totalSpent)} kharcha · pehla order {new Date(c.firstAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <span className="flex flex-wrap gap-1.5">
                    {c.status === 'NORMAL' && <>
                      <button onClick={() => setCustomer(c, 'HOLD')} className="flex items-center gap-1 px-3 py-2 rounded-lg bg-amber-500 text-white text-[11px] font-extrabold hover:bg-amber-600 active:scale-95 transition"><Pause size={12} /> Hold karo</button>
                      <button onClick={() => setCustomer(c, 'BANNED')} className="flex items-center gap-1 px-3 py-2 rounded-lg bg-red-600 text-white text-[11px] font-extrabold hover:bg-red-700 active:scale-95 transition"><Ban size={12} /> Ban karo</button>
                    </>}
                    {c.status === 'HOLD' && <>
                      <button onClick={() => setCustomer(c, 'NORMAL', false)} className="flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-600 text-white text-[11px] font-extrabold hover:bg-emerald-700 active:scale-95 transition"><Play size={12} /> Hold hatao</button>
                      <button onClick={() => setCustomer(c, 'BANNED')} className="flex items-center gap-1 px-3 py-2 rounded-lg bg-red-600 text-white text-[11px] font-extrabold hover:bg-red-700 active:scale-95 transition"><Ban size={12} /> Ban karo</button>
                    </>}
                    {c.status === 'BANNED' && (
                      <button onClick={() => setCustomer(c, 'NORMAL')} className="flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-600 text-white text-[11px] font-extrabold hover:bg-emerald-700 active:scale-95 transition"><UserCheck size={12} /> Unban karo (NORMAL)</button>
                    )}
                  </span>
                </article>
              ))}
            </div>
            <p className="text-[11px] text-neutral-400 mt-4">Status turant lagu hota hai: HOLD wala checkout par rukega, BANNED login par hi ruk jayega. Ye demo mode mein is server ki book mein save hota hai; Supabase set hote hi wahi live data source banega.</p>
          </section>
        )}

        {/* ── PRODUCTS ─────────────────────────────────────────────── */}
        {tab === 'products' && (
          <section className="mt-4" aria-label="Products">
            <p className="text-xs text-neutral-500 mb-3 leading-relaxed">Yahan se decide karo <b>kaunsa item upar</b> dikhega (star pin), kaunsa <b>band</b> hoga shop mein (band = customer ko dikhega hi nahi), aur price/stock. Changes turant sab visitors ke shop par lagu hote hain. <b>{PRODUCTS.filter((p) => flags[p.id]?.active !== false).length} live</b> · <b>{PRODUCTS.filter((p) => flags[p.id]?.active === false).length} band</b> · <b>{PRODUCTS.filter((p) => flags[p.id]?.featured).length} pinned upar</b>.</p>
            <div className="space-y-2">
              {PRODUCTS.map((p) => {
                const f = flags[p.id] || {};
                const stopped = f.active === false;
                return (
                  <article key={p.id} className={`bg-white border rounded-2xl p-3 shadow-card flex flex-wrap items-center gap-3 animate-rise ${stopped ? 'border-red-200 opacity-75' : 'border-brand-100'}`}>
                    <span className="relative w-14 h-14 rounded-xl overflow-hidden shrink-0 bg-cream border border-brand-100 block">
                      <BangleArt colors={p.colors} art={p.art} className="absolute inset-0 w-full h-full p-1" />
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                    </span>
                    <div className="flex-1 min-w-[160px]">
                      <p className="font-extrabold text-sm leading-tight flex flex-wrap items-center gap-1.5">{p.name}
                        {stopped && <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-red-600 text-white">BAND — SHOP MEIN NAHI DIKHEGA</span>}
                        {f.featured && !stopped && <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-gold-400 text-brand-950">UPAR PINNED</span>}
                      </p>
                      <p className="text-[11px] text-neutral-400">{p.category} · {p.pack} · base {inr(p.price)}</p>
                    </div>
                    <form onSubmit={(e) => saveProduct(e, p.id)} className="flex items-end gap-1.5">
                      <label className="text-[10px] font-extrabold text-neutral-400">PRICE ₹
                        <input name="price" type="number" min={0} defaultValue={f.price ?? p.price} key={`p-${f.price ?? p.price}`} aria-label={`Price for ${p.name}`} className="block mt-0.5 w-24 border rounded-lg px-2 py-2 text-xs font-extrabold outline-none focus:ring-2 focus:ring-brand-600" />
                      </label>
                      <label className="text-[10px] font-extrabold text-neutral-400">STOCK
                        <input name="stock" type="number" min={0} defaultValue={f.stock ?? p.stock} key={`s-${f.stock ?? p.stock}`} aria-label={`Stock for ${p.name}`} className="block mt-0.5 w-20 border rounded-lg px-2 py-2 text-xs font-extrabold outline-none focus:ring-2 focus:ring-brand-600" />
                      </label>
                      <button type="submit" className="px-3 py-2 rounded-lg bg-brand-700 text-white text-[11px] font-extrabold hover:bg-brand-800 active:scale-95 transition">Save</button>
                    </form>
                    <span className="flex gap-1.5">
                      <button onClick={() => patchFlag(p.id, { featured: !f.featured })} aria-pressed={!!f.featured} aria-label={`Pin ${p.name} on top`} className={`flex items-center gap-1 px-3 py-2 rounded-lg text-[11px] font-extrabold active:scale-95 transition ${f.featured ? 'bg-gold-400 text-brand-950' : 'border-2 border-gold-300 text-gold-700 hover:bg-gold-50'}`}>
                        <Star size={13} className={f.featured ? 'fill-brand-950' : ''} /> {f.featured ? 'Upar hai' : 'Upar pin karo'}
                      </button>
                      <button onClick={() => patchFlag(p.id, { active: stopped ? true : false })} aria-pressed={!stopped} aria-label={`${p.name} ${stopped ? 'live karo' : 'band karo'}`} className={`flex items-center gap-1 px-3 py-2 rounded-lg text-[11px] font-extrabold active:scale-95 transition ${stopped ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-red-50 border-2 border-red-300 text-red-600 hover:bg-red-100'}`}>
                        {stopped ? <Eye size={13} /> : <EyeOff size={13} />} {stopped ? 'Live karo' : 'Band karo'}
                      </button>
                    </span>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ── MATCHES ──────────────────────────────────────────────── */}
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

        {/* ── SUPPORT ──────────────────────────────────────────────── */}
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

        <p className="text-[11px] text-neutral-400 mt-5 flex items-center gap-1.5"><ShieldCheck size={12} /> Records Supabase se aate hain jab env keys set hon; warna is server ki in-memory book + is device ke orders/customers merge hote hain. PIN: ADMIN_PIN env set karo (demo: <b>khanak123</b>).</p>
      </main>
      <ToastViewport />
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="bg-white border border-dashed border-brand-200 rounded-3xl py-12 px-6 text-center text-sm text-neutral-500 animate-rise">{text}</div>;
}
