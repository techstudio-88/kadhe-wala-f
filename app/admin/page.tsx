'use client';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { Ban, BellRing, Camera, Check, Download, Eye, EyeOff, History, KeyRound, MessageCircle, IndianRupee, LifeBuoy, Lock, LogOut, Megaphone, Percent, Package, Pause, Play, RefreshCcw, ShieldAlert, ShieldCheck, ShoppingBag, Sparkles, Star, Store, TrendingUp, Truck, UserCheck, Users, X } from 'lucide-react';
import type { AdminRole } from '@/lib/adminGuard';
import ToastViewport from '@/components/ToastViewport';
import JSZip from 'jszip';
import OrderTimeline from '@/components/OrderTimeline';
import BangleArt from '@/components/BangleArt';
import { CATEGORIES, PRODUCTS, poolFor } from '@/data/catalog';
import { useStore, type CustomerStatus, type ProductFlag } from '@/store/cartStore';
import { inr } from '@/lib/format';

type OrderRow = { id: string; name?: string; customerName?: string; phone?: string; address?: string; pincode?: string; city?: string; hub?: string; total: number; items: any[]; status?: string; createdAt: number; payment?: string; engravingFee?: number; etaLabel?: string };
type MatchRow = { id: string; customerName?: string; shadeName: string; shadeCss?: string; style: string; finish?: string; size?: string; status: string; createdAt: number };
type TicketRow = { id: string; name?: string; subject: string; message: string; orderId?: string; status: string; createdAt: number };
type CustomerRow = { phone: string; email: string; name: string; status: CustomerStatus; ordersCount: number; totalSpent: number; firstAt: number; lastAt: number };
type SellerRow = { id: string; businessType: string; businessName: string; ownerName: string; phone: string; whatsapp?: string; email?: string; city: string; pincode?: string; gstin?: string; categories?: string[]; capacity?: string; years?: string; message?: string; status: string; createdAt: number };
type AuditRow = { id: string; ts: number; role: string; action: string; target: string; detail: string };

const ORDER_STATUSES = ['CONFIRMED', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];
type TabId = 'overview' | 'orders' | 'customers' | 'products' | 'matches' | 'sellers' | 'support' | 'coupons';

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
  const [role, setRole] = useState<AdminRole>('super');
  const [sellers, setSellers] = useState<SellerRow[]>([]);
  const [audit, setAudit] = useState<AuditRow[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [annText, setAnnText] = useState('');
  const [annBusy, setAnnBusy] = useState(false);
  const [cForm, setCForm] = useState({ code: '', label: '', kind: 'pct', value: '10', min: '999', cap: '' });
  const [listedItems, setListedItems] = useState<any[]>([]);
  const [savingItem, setSavingItem] = useState(false);
  const [itemForm, setItemForm] = useState({ name: '', category: 'bridal', pack: '', price: '', mrp: '', stock: '50', badge: '', desc: '', image: '', instant: true, personalisable: false });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [prePhone, setPrePhone] = useState(''); const [preName, setPreName] = useState('');
  const [otpPanel, setOtpPanel] = useState<any>(null);
  const [otpTestPhone, setOtpTestPhone] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);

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
    if (res.status === 401) { setErr('Invalid PIN. Please try again.'); setUnlocked(false); sessionStorage.removeItem('khanak-admin-pin'); throw new Error('unauthorized'); }
    if (!res.ok) throw new Error(data?.error || 'Request failed');
    return data;
  }, [pin]);

  const loadAll = useCallback(async () => {
    setLoading(true); setErr('');
    try {
      const [o, m, t, c, p, sl, au, cp, li] = await Promise.all([
        api('/api/admin/orders').catch(() => ({ orders: [] })),
        api('/api/admin/match-requests').catch(() => ({ requests: [] })),
        api('/api/admin/support').catch(() => ({ tickets: [] })),
        api('/api/admin/customers').catch(() => ({ customers: [] })),
        api('/api/admin/products').catch(() => ({ flags: {} })),
        api('/api/seller-applications').catch(() => ({ applications: [] })),
        api('/api/admin/audit').catch(() => ({ entries: [] })),
        api('/api/admin/coupons').catch(() => ({ promos: [] })),
        api('/api/admin/listings').catch(() => ({ listings: [] })),
      ]);
      const remote: OrderRow[] = o.orders || [];
      const byId = new Map<string, OrderRow>();
      remote.forEach((x: any) => byId.set(x.id, { ...x, name: x.name || x.customerName, createdAt: x.createdAt || Date.now() }));
      localOrders.forEach((x) => byId.set(x.id, { id: x.id, name: x.name, phone: x.phone, address: x.address, pincode: x.pincode, city: x.city, hub: x.hub, total: x.total, items: x.items, status: x.status, createdAt: x.createdAt, payment: x.payment, engravingFee: x.engravingFee, etaLabel: x.etaLabel }));
      const merged = [...byId.values()].sort((a, b) => b.createdAt - a.createdAt);
      setOrders(merged);
      setMatches(m.requests || []);
      setTickets(t.tickets || []);
      setSellers(sl.applications || []);
      setAudit(au.entries || []);
      setCoupons(cp.promos || []);
      setListedItems(li.listings || []);
      fetch('/api/announcement').then((r) => r.json()).then((d) => { if (typeof d.text === 'string') setAnnText(d.text); }).catch(() => {});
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
          cur.status = rc.status || cur.status;
          if (rc.email) cur.email = rc.email;
          if (rc.name && !cur.name) cur.name = rc.name;
        } else {
          cmap.set(phone, { phone: rc.phone, email: rc.email || '', name: rc.name || '', status: rc.status || 'NORMAL', ordersCount: rc.ordersCount || 0, totalSpent: rc.totalSpent || 0, firstAt: rc.firstAt || rc.updatedAt || Date.now(), lastAt: rc.lastAt || rc.updatedAt || Date.now() });
        }
      });
      setCustomers([...cmap.values()].sort((a, b) => b.totalSpent - a.totalSpent));
    } finally { setLoading(false); }
  }, [api, localOrders, hydrateProductFlags]);

  useEffect(() => { if (unlocked) loadAll(); }, [unlocked]); // eslint-disable-line

  // Resolve this PIN's role (Super Admin / Orders Manager / Support) and
  // restrict the panel to the sections that role may use.
  useEffect(() => {
    if (!unlocked || !pin) return;
    fetch('/api/admin/me', { headers: { 'x-admin-pin': pin } })
      .then((r) => r.json())
      .then((d) => { if (d.role) setRole(d.role); })
      .catch(() => {});
  }, [unlocked, pin]);

  const loadOtpPanel = useCallback(() => { api('/api/admin/otp').then((d) => setOtpPanel(d)).catch(() => {}); }, [api]);
  useEffect(() => { if (unlocked && role === 'super') loadOtpPanel(); }, [unlocked, role, loadOtpPanel]); // eslint-disable-line

  const allowed: TabId[] = role === 'super'
    ? ['overview', 'orders', 'customers', 'products', 'matches', 'sellers', 'support', 'coupons']
    : role === 'orders'
      ? ['overview', 'orders']
      : ['overview', 'matches', 'sellers', 'support'];

  useEffect(() => { if (!allowed.includes(tab)) setTab(allowed[0]); }, [role]); // eslint-disable-line

  const unlock = () => { sessionStorage.setItem('khanak-admin-pin', pin); setUnlocked(true); pushToast('Welcome back.', 'info'); };
  const lock = () => { sessionStorage.removeItem('khanak-admin-pin'); sessionStorage.removeItem('khanak-admin-role'); setUnlocked(false); setPin(''); window.location.reload(); };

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
      pushToast(status === 'CANCELLED' ? `Order #${id} rejected. Please notify the customer.` : `Order #${id} → ${status}`, status === 'CANCELLED' ? 'err' : 'ok');
    } catch { pushToast('Could not update the status. Please retry.', 'err'); }
  };

  const refuseOrder = (o: OrderRow) => {
    if (!window.confirm(`Order #${o.id} (${inr(Number(o.total || 0))}) Reject this order? This will cancel it permanently.`)) return;
    setOrderStatus(o.id, 'CANCELLED');
  };

  /** Downloads one product image per order item as a ZIP named after the order. */
  const downloadOrderZip = async (o: OrderRow) => {
    pushToast(`Preparing images for order #${o.id}…`, 'info');
    try {
      const zip = new JSZip();
      const folder = zip.folder(`order-${o.id}`);
      let added = 0;
      const used = new Map<string, number>();
      for (const i of (o.items || [])) {
        const prod: any = PRODUCTS.find((pp) => pp.id === i.productId) || listedItems.find((li: any) => li.id === i.productId);
        const src: string | undefined = prod?.image || (prod?.category ? poolFor(prod.category)[0] : undefined);
        if (!src) continue;
        try {
          const blob = await (await fetch(src)).blob();
          const base = String(i.name || i.productId || 'item').replace(/[^\w-]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'item';
          const n = (used.get(base) || 0) + 1;
          used.set(base, n);
          folder?.file(`${base}${i.size ? `-${i.size}` : ''}${n > 1 ? `-${n}` : ''}.jpg`, blob);
          added++;
        } catch { /* skip image that could not be fetched */ }
      }
      if (!added || !folder) { pushToast('No product images found for this order.', 'err'); return; }
      const blob = await zip.generateAsync({ type: 'blob' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `Order-${o.id}.zip`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      pushToast(`Downloaded ${added} product image(s) for order #${o.id}.`, 'ok');
    } catch { pushToast('ZIP could not be created — please try again.', 'err'); }
  };

  const setMatchStatus = async (id: string, status: string) => {
    try {
      await api('/api/admin/match-requests', { method: 'PATCH', body: JSON.stringify({ id, status }) });
      setMatches((ms) => ms.map((m) => m.id === id ? { ...m, status } : m));
      pushToast(`Match request ${id} → ${status}`, 'ok');
    } catch { pushToast('Could not update. Please retry.', 'err'); }
  };

  const setTicketStatus = async (id: string, status: string) => {
    try {
      await api('/api/admin/support', { method: 'PATCH', body: JSON.stringify({ id, status }) });
      setTickets((ts) => ts.map((x) => x.id === id ? { ...x, status } : x));
      pushToast(`Ticket ${id} → ${status}`, 'ok');
    } catch { pushToast('Could not update. Please retry.', 'err'); }
  };

  const setSellerStatus = async (id: string, status: string) => {
    try {
      await api('/api/admin/sellers', { method: 'PATCH', body: JSON.stringify({ id, status }) });
      setSellers((ss) => ss.map((x) => x.id === id ? { ...x, status } : x));
      pushToast(status === 'APPROVED' ? `Application ${id} approved — please make the onboarding call.` : `Application ${id} rejected.`, status === 'APPROVED' ? 'ok' : 'err');
    } catch { pushToast('Could not update the application.', 'err'); }
  };

  const exportOrdersCsv = () => {
    const escCsv = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const head = ['Order ID', 'Date', 'Customer', 'Phone', 'City', 'Pincode', 'Payment', 'Status', 'Items', 'Total (INR)'];
    const lines = orders.map((o) => [o.id, new Date(o.createdAt).toLocaleString('en-IN'), o.name || '', o.phone || '', o.city || '', o.pincode || '', o.payment || '', o.status || 'CONFIRMED', (o.items || []).map((i: any) => `${i.name} x${i.qty}`).join(' | '), Number(o.total || 0)].map(escCsv).join(','));
    const blob = new Blob([[head.join(','), ...lines].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `khanak-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    pushToast('Orders spreadsheet downloaded.', 'ok');
  };

  const setCustomer = async (c: { phone: string; email?: string; name?: string }, status: CustomerStatus, askConfirm = true) => {
    if (askConfirm && status === 'BANNED' && !window.confirm(`${c.name || c.phone} — block this customer? They will no longer be able to sign in.`)) return;
    if (askConfirm && status === 'HOLD' && !window.confirm(`${c.name || c.phone} — place this customer on hold? They can browse but cannot place orders.`)) return;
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
      pushToast(status === 'BANNED' ? `${rec.name || rec.phone} has been blocked.` : status === 'HOLD' ? `${rec.name || rec.phone} placed on hold. Ordering is blocked.` : `${rec.name || rec.phone} restored to normal access.`, status === 'NORMAL' ? 'ok' : 'err');
    } catch { pushToast('Could not update the customer.', 'err'); }
  };

  const patchFlag = async (id: string, patch: ProductFlag, quiet = false) => {
    try {
      const data = await api('/api/admin/products', { method: 'PATCH', body: JSON.stringify({ id, ...patch }) });
      if (data.flags) { setFlags(data.flags); hydrateProductFlags(data.flags); }
      if (!quiet) pushToast('Product updated — changes are live in the store.', 'ok');
      return true;
    } catch { pushToast('Could not update the product.', 'err'); return false; }
  };

  const saveProduct = (e: FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const price = parseInt(String(fd.get('price') || ''), 10);
    const stock = parseInt(String(fd.get('stock') || ''), 10);
    if (Number.isNaN(price) || price < 0 || Number.isNaN(stock) || stock < 0) { pushToast('Enter price and stock as valid numbers.', 'err'); return; }
    patchFlag(id, { price, stock });
  };

  const preBan = (status: CustomerStatus) => {
    const phone = normPhone(prePhone);
    if (!/^[6-9]\d{9}$/.test(phone)) { pushToast('Enter a valid 10-digit mobile number.', 'err'); return; }
    setCustomer({ phone, name: preName.trim() }, status).then(() => { setPrePhone(''); setPreName(''); });
  };

  /* ── PIN wall ──────────────────────────────────────────────────── */
  if (!unlocked) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-brand-950 via-brand-900 to-brand-800 grid place-items-center px-4">
        <div className="bg-cream rounded-3xl shadow-pop p-6 w-full max-w-sm animate-rise">
          <span className="w-14 h-14 rounded-2xl bg-brand-700 text-gold-300 grid place-items-center mx-auto"><Lock size={26} /></span>
          <h1 className="text-xl font-black text-center mt-3">Khanak Admin</h1>
          <p className="text-sm text-neutral-500 text-center mt-1">Orders, customers, products, seller applications and support — complete control in one panel.</p>
          <label className="block text-xs font-extrabold text-neutral-600 mt-4" htmlFor="pin">ADMIN PIN</label>
          <input id="pin" type="password" value={pin} onChange={(e) => setPin(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && pin) unlock(); }} placeholder="PIN daalo" className="mt-1 w-full border rounded-xl px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
          {err && <p className="text-xs font-bold text-red-600 mt-2" role="alert">{err}</p>}
          <button onClick={unlock} disabled={!pin} className="mt-3 w-full py-3 rounded-xl bg-brand-700 text-white font-extrabold disabled:opacity-50 hover:bg-brand-800 active:scale-[.98] transition">Access Dashboard</button>
          <p className="text-[11px] text-neutral-400 text-center mt-2">Demo PIN: <b>khanak123</b> · Role PINs: set ADMIN_ORDERS_PIN / ADMIN_SUPPORT_PIN in Vercel.</p>
          <Link href="/" className="block text-center text-sm font-bold text-brand-700 underline mt-3">← Back to store</Link>
        </div>
        <ToastViewport />
      </div>
    );
  }


  const saveCoupon = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const d = await api('/api/admin/coupons', { method: 'POST', body: JSON.stringify({ code: cForm.code, label: cForm.label, kind: cForm.kind, value: Number(cForm.value), min: Number(cForm.min || 0), cap: cForm.cap ? Number(cForm.cap) : undefined }) });
      setCoupons(d.promos || []);
      setCForm({ code: '', label: '', kind: 'pct', value: '10', min: '999', cap: '' });
      pushToast(`Coupon ${cForm.code.toUpperCase()} live ho gaya 🎉`, 'ok');
    } catch (err: any) { pushToast(err?.message || 'Coupon save nahi hua.', 'err'); }
  };
  const removeCoupon = async (code: string) => {
    try {
      const d = await api(`/api/admin/coupons?code=${encodeURIComponent(code)}`, { method: 'DELETE' });
      setCoupons(d.promos || []);
      pushToast(`Coupon ${code} hata diya gaya.`, 'ok');
    } catch (err: any) { pushToast(err?.message || 'Coupon delete nahi hua.', 'err'); }
  };
  const publishAnnouncement = async (text: string) => {
    setAnnBusy(true);
    try {
      await api('/api/admin/announcement', { method: 'POST', body: JSON.stringify({ text }) });
      setAnnText(text);
      pushToast(text ? 'Announcement is now live for everyone' : 'Announcement removed.', 'ok');
    } catch (err: any) { pushToast(err?.message || 'Publish failed — please retry.', 'err'); } finally { setAnnBusy(false); }
  };
  const sendTestOtp = async () => {
    const ph = otpTestPhone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(ph)) { pushToast('Enter a valid 10-digit test number.', 'err'); return; }
    setOtpBusy(true);
    try {
      const d = await api('/api/admin/otp', { method: 'POST', body: JSON.stringify({ phone: ph }) });
      pushToast(d.demoCode ? `Demo OTP for ${ph}: ${d.demoCode}` : `Test OTP sent via OpenWA to ${ph}.`, 'ok');
      loadOtpPanel();
    } catch (e: any) { pushToast(e?.message || 'Test OTP failed.', 'err'); }
    setOtpBusy(false);
  };

  const downloadCsv = (rows: string[][], name: string) => {
    const csv = rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
    a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const exportCustomersCsv = () => {
    const byPhone = new Map<string, any>();
    const blank = (phone: string) => ({ phone, orders: 0, spent: 0, mrpValue: 0, discount: 0, savings: 0, items: 0, cities: new Set<string>(), pincodes: new Set<string>(), payments: new Set<string>(), cats: new Map<string, number>(), firstAt: Infinity, lastAt: 0, lastProduct: '' });
    for (const o of orders) {
      const phone = normPhone((o as any).phone || '');
      if (!phone) continue;
      const g = byPhone.get(phone) || blank(phone);
      byPhone.set(phone, g);
      if (o.status === 'CANCELLED') continue;
      g.orders += 1;
      g.spent += Number(o.total || 0);
      g.discount += Number((o as any).discount || 0);
      g.firstAt = Math.min(g.firstAt, Number(o.createdAt || 0));
      g.lastAt = Math.max(g.lastAt, Number(o.createdAt || 0));
      if (o.city) g.cities.add(o.city);
      if (o.pincode) g.pincodes.add(String(o.pincode));
      if (o.payment) g.payments.add(o.payment);
      for (const i of (o.items || [])) {
        const qty = Number(i.qty || 0);
        g.items += qty;
        g.mrpValue += Number(i.mrp || i.price || 0) * qty;
        g.savings += Math.max(0, Number(i.mrp || 0) - Number(i.price || 0)) * qty;
        const prod: any = PRODUCTS.find((pp) => pp.id === i.productId);
        const cat = prod?.category || 'other';
        g.cats.set(cat, (g.cats.get(cat) || 0) + qty);
        if (i.name) g.lastProduct = i.name;
      }
    }
    const fmtD = (t: number) => (t && isFinite(t) ? new Date(t).toLocaleDateString('en-IN') : '');
    const rows: string[][] = [
      ['Khanak Customer Report — full details per customer (opens cleanly in Excel)', '', '', '', '', '', '', '', '', '', '', '', `Generated ${new Date().toLocaleString('en-IN')}`],
      ['Name', 'Phone (WhatsApp)', 'Email', 'Account Status', 'Segment', 'Total Orders', 'Total Spent (Rs)', 'MRP Value (Rs)', 'Offer/Discount Availed (Rs)', 'Price Savings vs MRP (Rs)', 'Avg Order Value (Rs)', 'Items Bought', 'First Order', 'Last Order', 'Cities Delivered', 'Pincodes', 'Payments Used', 'Top Category', 'Last Product Bought'],
      ...customers.map((c) => {
        const g = byPhone.get(normPhone(c.phone)) || blank(c.phone);
        const spent = g.orders ? g.spent : c.totalSpent;
        const ords = g.orders || c.ordersCount;
        const segment = spent >= 25000 ? 'VIP' : ords >= 5 ? 'Loyal' : ords >= 2 ? 'Repeat' : ords === 1 ? 'New' : 'No orders yet';
        const topCat = [...g.cats.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || '';
        return [c.name || '', c.phone, c.email || '', c.status, segment, String(ords), String(Math.round(spent)), String(Math.round(g.mrpValue)), String(Math.round(g.discount)), String(Math.round(g.savings)), String(ords ? Math.round(spent / ords) : 0), String(g.items), fmtD(g.firstAt === Infinity ? c.firstAt : g.firstAt), fmtD(g.lastAt || c.lastAt), [...g.cities].join(' / '), [...g.pincodes].join(', '), [...g.payments].join(', '), topCat, g.lastProduct];
      }),
    ];
    downloadCsv(rows, 'khanak-customers-full');
  };
  const exportProductsCsv = () => downloadCsv([
    ['ID', 'Name', 'Category', 'Pack', 'Live Price (Rs)', 'Live MRP (Rs)', 'Status', 'Featured'],
    ...PRODUCTS.map((p) => { const f = flags[p.id] || {}; return [p.id, p.name, p.category, p.pack, String(f.price ?? p.price), String(p.mrp ?? ''), f.active === false ? 'Hidden' : 'Live', f.featured ? 'Yes' : '']; }),
  ], 'khanak-products');


  const saveListing = async (e: FormEvent) => {
    e.preventDefault();
    if (Number(itemForm.mrp) < Number(itemForm.price)) { pushToast('MRP must be higher than the price.', 'err'); return; }
    setSavingItem(true);
    try {
      const d = await api('/api/admin/listings', { method: 'POST', body: JSON.stringify({ name: itemForm.name, category: itemForm.category, pack: itemForm.pack, price: Number(itemForm.price), mrp: Number(itemForm.mrp), stock: Number(itemForm.stock || 0), desc: itemForm.desc, badge: itemForm.badge || undefined, image: itemForm.image || undefined, instant: itemForm.instant, personalisable: itemForm.personalisable }) });
      setListedItems(d.listings || []);
      setItemForm({ name: '', category: itemForm.category, pack: '', price: '', mrp: '', stock: '50', badge: '', desc: '', image: '', instant: true, personalisable: false });
      pushToast(`"${d.product.name}" is now live in the store`, 'ok');
    } catch (err: any) { pushToast(err?.message || 'Item could not be listed.', 'err'); } finally { setSavingItem(false); }
  };
  const removeListing = async (id: string) => {
    try {
      const d = await api(`/api/admin/listings?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
      setListedItems(d.listings || []);
      pushToast('Item removed from store.', 'ok');
    } catch (err: any) { pushToast(err?.message || 'Item could not be deleted.', 'err'); }
  };

  const [photoDetect, setPhotoDetect] = useState('');
  const [pendingDetect, setPendingDetect] = useState<{ category: string; name: string; colour: string } | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);

  const detectPhoto = async (file: File) => {
    setPhotoBusy(true); setPhotoDetect('Reading photo…'); setPendingDetect(null);
    try {
      const url = URL.createObjectURL(file);
      const img = new Image();
      await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error('bad image')); img.src = url; });
      // dominant colour from a 24x24 sample
      const S = 24; const cv = document.createElement('canvas'); cv.width = S; cv.height = S;
      const ctx = cv.getContext('2d'); if (!ctx) throw new Error('no ctx');
      ctx.drawImage(img, 0, 0, S, S);
      const data = ctx.getImageData(0, 0, S, S).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < data.length; i += 4) { r += data[i]; g += data[i + 1]; b += data[i + 2]; n++; }
      r /= n; g /= n; b /= n;
      const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      let colour = 'Multicolour';
      if (r > 150 && g > 105 && b < 115) colour = 'Gold';
      else if (mx < 48) colour = 'Black';
      else if (mn > 205) colour = 'White';
      else if (mx - mn < 24) colour = r > 150 ? 'Silver' : 'Grey';
      else if (r > g + 35 && r > b + 35) colour = 'Red / Maroon';
      else if (g > r + 25 && g > b + 8) colour = 'Green';
      else if (b > r + 18 && b > g + 8) colour = 'Blue';
      else if (r > b + 35 && g > 85) colour = 'Pink / Peach';
      // category + name from the file name (e.g. "bridal-bracelet-red.jpg")
      const fname = file.name.toLowerCase().replace(/\.[a-z0-9]+$/, '').replace(/[-_+.]+/g, ' ').trim();
      const catMap: [string, string][] = [
        ['bridal', 'bridal'], ['wedding', 'bridal'], ['lehenga', 'custom'], ['shade match', 'custom'], ['custom', 'custom'],
        ['velvet', 'velvet'], ['box', 'velvet'], ['kade', 'kade'], ['kada', 'kade'],
        ['kangan', 'kangan'], ['bracelet', 'kangan'], ['bangle', 'kangan'], ['kada pair', 'kade'],
        ['glass', 'glass'], ['chudi', 'glass'], ['daily', 'daily'], ['office', 'daily'],
        ['festive', 'festive'], ['party', 'festive'], ['gift', 'gifting'], ['hamper', 'gifting'],
        ['oxidised', 'oxidised'], ['oxidized', 'oxidised'], ['silver', 'oxidised'],
        ['pearl', 'pearl'], ['moti', 'pearl'], ['kids', 'kids'], ['baby', 'kids'], ['child', 'kids'],
      ];
      const hit = catMap.find(([k]) => fname.includes(k));
      const detectedCat = hit ? hit[1] : itemForm.category;
      const prettyName = fname.split(' ').filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ').slice(0, 90);
      // compressed copy becomes the product image so it survives reloads
      const max = 900; const scale = Math.min(1, max / Math.max(img.width || 1, img.height || 1));
      const out = document.createElement('canvas');
      out.width = Math.round((img.width || 1) * scale); out.height = Math.round((img.height || 1) * scale);
      out.getContext('2d')?.drawImage(img, 0, 0, out.width, out.height);
      const dataUrl = out.toDataURL('image/jpeg', 0.82);
      URL.revokeObjectURL(url);
      setItemForm((f) => ({ ...f, image: dataUrl, category: detectedCat }));
      setPendingDetect({ category: detectedCat, name: prettyName, colour });
      setPhotoDetect(`Auto-detected — Category: ${CATEGORIES.find((c) => c.id === detectedCat)?.label || detectedCat} · Colour: ${colour} · Sizes: 2-2 to 2-10${prettyName ? ` · Name: “${prettyName}”` : ''}. Review below, then publish.`);
    } catch { setPhotoDetect('Could not read this photo — please fill the details manually.'); }
    setPhotoBusy(false);
  };

  const selCls = 'border rounded-lg px-2 py-1.5 text-xs font-extrabold bg-white outline-none focus:ring-2 focus:ring-brand-600';
  const allTabs: { id: TabId; label: string; icon: ReactNode; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: <TrendingUp size={15} /> },
    { id: 'orders', label: 'Orders', icon: <Package size={15} />, badge: pendingDispatch || undefined },
    { id: 'customers', label: 'Customers', icon: <Users size={15} />, badge: customers.filter((c) => c.status !== 'NORMAL').length || undefined },
    { id: 'products', label: 'Products', icon: <Sparkles size={15} /> },
    { id: 'matches', label: 'Shade-Match Requests', icon: <Sparkles size={15} />, badge: matches.filter((m) => m.status === 'PENDING').length || undefined },
    { id: 'sellers', label: 'Seller Applications', icon: <Store size={15} />, badge: sellers.filter((x) => x.status === 'PENDING').length || undefined },
    { id: 'support', label: 'Support Tickets', icon: <LifeBuoy size={15} />, badge: tickets.filter((x) => x.status === 'OPEN').length || undefined },
    { id: 'coupons', label: 'Coupons & Offers', icon: <Percent size={15} /> },
  ];
  const tabs = allTabs.filter((x) => allowed.includes(x.id));

  return (
    <div className="min-h-screen bg-cream">
      <header className="sticky top-0 z-40 bg-gradient-to-r from-brand-950 via-brand-900 to-brand-800 shadow-lg text-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 flex items-center gap-3">
          <Link href="/" className="font-black text-xl">khanak <span className="text-[11px] font-extrabold tracking-[.2em] text-gold-300 uppercase ml-1">Admin</span></Link>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-extrabold bg-gold-400 text-brand-950 px-2.5 py-1 rounded-full shrink-0">
            {role === 'super' ? 'Super Admin' : role === 'orders' ? 'Orders Manager' : 'Support Executive'}
          </span>
          <span className="flex-1" />
          <button onClick={loadAll} disabled={loading} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-extrabold active:scale-95 transition"><RefreshCcw size={13} className={loading ? 'animate-spin' : ''} /> Refresh</button>
          <button onClick={lock} className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-100 text-xs font-extrabold active:scale-95 transition"><LogOut size={13} /> Lock</button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-5 pb-24">
        {err && <p className="text-xs font-bold text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2.5 mb-3" role="alert">{err}</p>}
        {loading && <p className="text-sm font-semibold text-brand-700 mb-3">Loading records…</p>}

        <div className="lg:grid lg:grid-cols-[235px_minmax(0,1fr)] lg:gap-5 items-start">
        <aside className="lg:sticky lg:top-[4.25rem] bg-white lg:border lg:border-brand-100 lg:rounded-3xl lg:shadow-card lg:p-2.5 mb-3 lg:mb-0" aria-label="Admin navigation">
        <nav className="flex lg:flex-col gap-2 overflow-x-auto no-scrollbar pb-1 lg:overflow-visible lg:pb-0" role="tablist" aria-label="Admin sections">
          {tabs.map((x) => (
            <button key={x.id} role="tab" aria-selected={tab === x.id} onClick={() => setTab(x.id)}
              className={`relative flex items-center gap-1.5 shrink-0 lg:w-full lg:justify-start px-4 py-2.5 lg:py-3 rounded-full lg:rounded-2xl border-2 text-sm font-extrabold transition active:scale-95 ${tab === x.id ? 'bg-brand-700 text-white border-brand-700 shadow-card' : 'bg-white border-brand-100 text-neutral-700 hover:border-brand-300'}`}>
              {x.icon}{x.label}
              {x.badge ? <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${tab === x.id ? 'bg-gold-400 text-brand-950' : 'bg-brand-600 text-white'}`}>{x.badge}</span> : null}
            </button>
          ))}
        </nav>
        </aside>
        <div className="min-w-0">

        {/* ── OVERVIEW ─────────────────────────────────────────────── */}
        {tab === 'overview' && (
          <section aria-label="Overview">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 mb-3" aria-label="Needs attention">
              {[
                { label: 'Orders to dispatch', value: pendingDispatch, tabId: 'orders' as TabId, ic: <Package size={16} /> },
                { label: 'Seller applications pending', value: sellers.filter((x) => x.status === 'PENDING').length, tabId: 'sellers' as TabId, ic: <Store size={16} /> },
                { label: 'Support tickets open', value: tickets.filter((x) => x.status === 'OPEN').length, tabId: 'support' as TabId, ic: <LifeBuoy size={16} /> },
                { label: 'Shade-match requests pending', value: matches.filter((m) => m.status === 'PENDING').length, tabId: 'matches' as TabId, ic: <Sparkles size={16} /> },
              ].map((c) => (
                <button key={c.label} onClick={() => setTab(c.tabId)} className="bg-white border border-brand-100 rounded-2xl p-3.5 text-left shadow-card hover:shadow-pop hover:-translate-y-0.5 transition active:scale-[.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                  <span className="flex items-center justify-between"><span className="w-8 h-8 rounded-xl bg-brand-50 text-brand-700 grid place-items-center">{c.ic}</span><span className={`text-xl font-black ${c.value > 0 ? 'text-brand-700' : 'text-neutral-300'}`}>{c.value}</span></span>
                  <span className="block text-xs font-extrabold text-neutral-600 mt-2">{c.label}</span>
                  <span className="block text-[11px] font-bold text-brand-600 mt-0.5">Open section →</span>
                </button>
              ))}
            </div>
            {role === 'super' && otpPanel?.panel && (
              <section className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card mb-2.5 animate-rise" aria-label="WhatsApp OTP gateway (OpenWA)">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-extrabold text-sm flex items-center gap-1.5"><MessageCircle size={15} className="text-emerald-600" /> WhatsApp OTP — OpenWA Gateway</h3>
                  <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${otpPanel.panel.configured ? 'bg-emerald-600 text-white' : 'bg-amber-400 text-brand-950'}`}>{otpPanel.panel.configured ? 'LIVE' : 'DEMO MODE'}</span>
                  <span className="text-[11px] text-neutral-400">{otpPanel.panel.baseHost || 'gateway not configured yet'}</span>
                  <span className="flex-1" />
                  <button onClick={loadOtpPanel} className="text-[11px] font-extrabold text-brand-700 underline underline-offset-2">Refresh</button>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-3 text-center">
                  {[
                    ['OTP sent', otpPanel.panel.stats.sent],
                    ['OTP verified', otpPanel.panel.stats.verified],
                    ['Failed / expired', otpPanel.panel.stats.failed],
                    ['Reminders enrolled', otpPanel.reminders.enrolled],
                    ['Reminders sent', otpPanel.reminders.totalSent],
                    ['Due now', otpPanel.reminders.dueNow],
                  ].map(([label, value]) => (
                    <div key={label as string} className="bg-brand-50 border border-brand-100 rounded-xl py-2 px-1">
                      <p className="text-base font-black text-brand-800">{value}</p>
                      <p className="text-[9px] font-extrabold text-neutral-500 uppercase tracking-wide leading-tight">{label}</p>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-neutral-400 mt-2 flex items-center gap-1"><KeyRound size={12} /> Keys status (Vercel env):</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1 text-[11px] font-bold text-neutral-600">
                  {([
                    ['OPENWA_BASE_URL', otpPanel.panel.hasBaseUrl],
                    [`OPENWA_APP_SLUG${otpPanel.panel.appSlug ? ` (${otpPanel.panel.appSlug})` : ''}`, otpPanel.panel.hasAppSlug],
                    ['OPENWA_API_KEY', otpPanel.panel.hasApiKey],
                    ['CRON_SECRET (auto reminders)', otpPanel.panel.cronSecretSet],
                  ] as [string, boolean][]).map(([label, ok]) => (
                    <span key={label} className="inline-flex items-center gap-1">{ok ? <Check size={12} className="text-emerald-600" /> : <X size={12} className="text-red-500" />}{label}</span>
                  ))}
                </div>
                <p className="text-[11px] text-neutral-400 mt-2 leading-relaxed flex items-start gap-1"><BellRing size={12} className="mt-0.5 shrink-0" /> "Your cart is waiting" reminders auto-send from the business WhatsApp every 2 days (daily cron 03:00 UTC) once OpenWA is live — in demo mode they stay queued harmlessly.</p>
                <div className="flex flex-wrap items-center gap-2 mt-3">
                  <input value={otpTestPhone} onChange={(e) => setOtpTestPhone(e.target.value.replace(/\D/g, '').slice(0, 10))} inputMode="numeric" placeholder="Test mobile (10-digit)" aria-label="Test mobile number" className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600 flex-1 min-w-[170px] max-w-xs" />
                  <button onClick={sendTestOtp} disabled={otpBusy} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold disabled:opacity-60 active:scale-95 transition"><MessageCircle size={14} /> {otpBusy ? 'Sending…' : 'Send test OTP'}</button>
                </div>
                {otpPanel.panel.recent?.length > 0 && (
                  <ul className="mt-3 space-y-1 text-[11px]">
                    {otpPanel.panel.recent.slice(0, 6).map((e: any, i: number) => (
                      <li key={i} className="flex flex-wrap items-center gap-2 border-b border-brand-50 pb-1 last:border-0">
                        <span className={`font-black px-1.5 py-0.5 rounded ${e.action === 'verified' ? 'bg-emerald-100 text-emerald-800' : e.action === 'sent' ? 'bg-brand-50 text-brand-700' : 'bg-red-50 text-red-600'}`}>{String(e.action).toUpperCase()}</span>
                        <span className="font-bold">{e.phone}</span>
                        <span className="text-neutral-400">via {e.via}</span>
                        <span className="flex-1" />
                        <span className="text-neutral-400">{new Date(e.at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
            {role === 'super' && (
              <div className="bg-gradient-to-r from-brand-950 to-brand-800 text-white rounded-3xl p-4 shadow-card mb-2.5 animate-rise" aria-label="Store announcement">
                <p className="font-extrabold text-sm flex items-center gap-1.5"><Megaphone size={15} className="text-gold-300" /> Store Announcement Bar</p>
                <p className="text-[11px] text-brand-100/70 mt-1">This text runs on the home page top marquee for everyone. Leave blank to keep the default messages (hub packing, offers).</p>
                <div className="flex flex-wrap gap-2 mt-3">
                  <input value={annText} onChange={(e) => setAnnText(e.target.value)} maxLength={200} placeholder="e.g. Wedding season sale — extra 10% OFF with BRIDE10, order today!" aria-label="Announcement text" className="flex-1 min-w-[220px] rounded-xl px-3 py-2.5 text-sm text-neutral-900 outline-none focus:ring-2 focus:ring-gold-300" />
                  <button onClick={() => publishAnnouncement(annText)} disabled={annBusy} className="px-4 py-2.5 rounded-xl bg-gold-400 text-brand-950 text-xs font-extrabold hover:bg-gold-300 active:scale-95 transition disabled:opacity-50">Publish</button>
                  <button onClick={() => publishAnnouncement('')} disabled={annBusy} className="px-4 py-2.5 rounded-xl border border-white/40 text-xs font-extrabold hover:bg-white/10 active:scale-95 transition disabled:opacity-50">Clear</button>
                </div>
              </div>
            )}


            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5">
              {[
                { label: "Today's Revenue", value: inr(todayRevenue), sub: `${orders.filter((o) => o.createdAt >= dayStart(Date.now()) && o.status !== 'CANCELLED').length} orders today`, icon: <IndianRupee size={19} />, tint: 'from-emerald-500 to-emerald-700' },
                { label: 'Total Revenue', value: inr(totalRevenue), sub: `${live.length} live orders (excl. cancelled)`, icon: <TrendingUp size={19} />, tint: 'from-brand-700 to-brand-500' },
                { label: 'Awaiting Dispatch', value: String(pendingDispatch), sub: 'CONFIRMED + PACKED orders', icon: <Truck size={19} />, tint: 'from-amber-500 to-amber-700' },
                { label: 'Average Order Value', value: inr(avgOrder), sub: `${itemsSold} items sold in total`, icon: <ShoppingBag size={19} />, tint: 'from-fuchsia-600 to-brand-600' },
                { label: 'Customers', value: String(customers.length), sub: `${customers.filter((c) => c.status === 'HOLD').length} on hold · ${customers.filter((c) => c.status === 'BANNED').length} blocked`, icon: <Users size={19} />, tint: 'from-sky-600 to-sky-800' },
                { label: 'Cancelled / Rejected', value: String(orders.filter((o) => o.status === 'CANCELLED').length), sub: `Pending shade-match: ${matches.filter((m) => m.status === 'PENDING').length} · Open tickets: ${tickets.filter((t) => t.status === 'OPEN').length}`, icon: <Ban size={19} />, tint: 'from-red-500 to-red-700' },
              ].map((c, i) => (
                <div key={c.label} className="bg-white border border-brand-100 rounded-2xl p-4 shadow-card animate-rise hover:-translate-y-0.5 hover:shadow-pop transition-all" style={{ animationDelay: `${i * 60}ms` }}>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-extrabold text-neutral-400 uppercase tracking-wide">{c.label}</p>
                      <p className="text-2xl font-black mt-1">{c.value}</p>
                      <p className="text-[11px] font-semibold text-neutral-400 mt-0.5">{c.sub}</p>
                    </div>
                    <span className={`w-10 h-10 rounded-xl bg-gradient-to-br ${c.tint} text-white grid place-items-center shrink-0 shadow-card`}>{c.icon}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-[1.4fr_1fr] gap-2.5 mt-2.5">
              <div className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card animate-rise" aria-label="Last 7 days revenue">
                <h3 className="font-extrabold text-sm flex items-center gap-1.5"><TrendingUp size={15} className="text-brand-600" /> Revenue — Last 7 Days</h3>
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
                <h3 className="font-extrabold text-sm flex items-center gap-1.5"><Package size={15} className="text-brand-600" /> Top Selling Items</h3>
                {topProducts.length === 0 ? <p className="text-xs text-neutral-400 mt-3">No sales data yet. Top products will appear after the first orders.</p> : (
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
                <h3 className="font-extrabold text-sm flex items-center gap-1.5"><ShieldAlert size={15} className="text-amber-600" /> High-Value Orders (₹50,000+)</h3>
                <p className="text-[11px] text-neutral-400 mt-0.5">Orders above ₹50,000 must be verified with the customer before dispatch. Reject the order if anything looks incorrect.</p>
                {highValue.length === 0 ? <p className="text-xs text-neutral-400 mt-3">No high-value orders right now.</p> : (
                  <ul className="mt-3 space-y-2">
                    {highValue.map((o) => (
                      <li key={o.id} className="flex flex-wrap items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                        <span className="flex-1 min-w-[150px] text-xs font-bold">#{o.id} · {o.name || 'Customer'} <span className="text-neutral-500 font-semibold">· {o.phone || ''}</span></span>
                        <span className={`text-[10px] font-black px-2 py-1 rounded-md ${Number(o.total) >= 200000 ? 'bg-red-600 text-white' : 'bg-amber-500 text-white'}`}>{inr(Number(o.total || 0))}</span>
                        <button onClick={() => { setTab('orders'); setExpanded(o.id); }} className="text-[11px] font-extrabold text-brand-700 underline underline-offset-2">View details</button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card animate-rise" style={{ animationDelay: '200ms' }} aria-label="Recent orders">
                <h3 className="font-extrabold text-sm flex items-center gap-1.5"><Package size={15} className="text-brand-600" /> Recent Orders</h3>
                {orders.length === 0 ? <p className="text-xs text-neutral-400 mt-3">No orders yet.</p> : (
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
                <button onClick={() => setTab('orders')} className="mt-3 text-xs font-extrabold text-brand-700 underline underline-offset-2">View all orders →</button>
              </div>
            </div>
                      {role === 'super' && audit.length > 0 && (
              <section className="mt-2.5 bg-white border border-brand-100 rounded-3xl p-4 shadow-card animate-rise" style={{ animationDelay: '260ms' }} aria-label="Admin activity">
                <h3 className="font-extrabold text-sm flex items-center gap-1.5"><History size={15} className="text-brand-600" /> Admin Activity Log</h3>
                <ul className="mt-3 space-y-2 text-xs">
                  {audit.slice(0, 8).map((a) => (
                    <li key={a.id} className="flex flex-wrap items-center gap-2 border-b border-brand-50 pb-2 last:border-0 last:pb-0">
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${a.role === 'super' ? 'bg-brand-700 text-white' : a.role === 'orders' ? 'bg-emerald-100 text-emerald-800' : 'bg-gold-100 text-gold-700'}`}>{(a.role || 'admin').toUpperCase()}</span>
                      <span className="font-bold flex-1 min-w-[160px]">{a.action} <span className="text-neutral-400 font-semibold">· {a.target}{a.detail ? ` · ${a.detail}` : ''}</span></span>
                      <span className="text-neutral-400 font-semibold shrink-0">{new Date(a.ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
</section>
        )}

        {/* ── ORDERS ───────────────────────────────────────────────── */}
        {tab === 'orders' && (
          <>
          <div className="flex flex-wrap items-center justify-between gap-2 mt-4">
            <p className="text-xs font-bold text-neutral-500">{orders.length} orders · export a spreadsheet for accounts (CA / Tally)</p>
            <button onClick={exportOrdersCsv} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-700 text-white text-xs font-extrabold hover:bg-brand-800 active:scale-95 transition"><Download size={13} /> Export Orders (CSV)</button>
          </div>
          <section className="mt-2.5 space-y-2.5" aria-label="Orders">
            {orders.length === 0 && !loading && <Empty text="No orders yet. New orders will appear here." />}
            {orders.map((o) => {
              const total = Number(o.total || 0);
              const open = expanded === o.id;
              return (
                <article key={o.id} className={`bg-white border rounded-2xl p-3.5 shadow-card animate-rise ${total >= 200000 ? 'border-red-300' : total >= 50000 ? 'border-amber-300' : 'border-brand-100'}`}>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex-1 min-w-[180px]">
                      <p className="font-extrabold text-sm flex flex-wrap items-center gap-1.5">
                        #{o.id} <span className="text-neutral-400 font-semibold">· {o.name || 'Customer'}</span>
                        {total >= 200000 && <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-red-600 text-white">₹2L+ — VERIFY BEFORE ACCEPTING</span>}
                        {total >= 50000 && total < 200000 && <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 border border-amber-300">High value — verify</span>}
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
                      <button onClick={() => refuseOrder(o)} className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border-2 border-red-500 text-red-600 text-xs font-extrabold hover:bg-red-50 active:scale-95 transition"><X size={14} /> Reject</button>
                    )}
                    <button onClick={() => downloadOrderZip(o)} aria-label={`Download product images ZIP for order ${o.id}`} className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-brand-700 text-white text-xs font-extrabold hover:bg-brand-800 active:scale-95 transition"><Download size={14} /> Images ZIP</button>
                    <button onClick={() => setExpanded(open ? null : o.id)} aria-expanded={open} className="px-3.5 py-2.5 rounded-xl bg-brand-50 text-brand-800 text-xs font-extrabold active:scale-95 transition">{open ? 'Close' : 'View Details'}</button>
                  </div>

                  {open && (
                    <div className="mt-3 border-t border-brand-100 pt-3 animate-rise">
                      <div className="grid sm:grid-cols-2 gap-3 text-xs">
                        <div className="bg-cream border border-brand-100 rounded-xl p-3">
                          <p className="font-extrabold text-neutral-500 uppercase tracking-wide text-[10px]">Customer & Delivery</p>
                          <p className="font-bold text-sm mt-1">{o.name || 'Customer'}{o.phone ? <> · <a href={`tel:${o.phone}`} className="text-brand-700 underline underline-offset-2">{o.phone}</a></> : ''}</p>
                          <p className="text-neutral-500 leading-relaxed mt-0.5">{o.address || 'Address not available'}, {o.city || ''} — {o.pincode || ''}</p>
                          <p className="text-neutral-400 mt-0.5">Hub: {o.hub || 'Firozabad'} · Payment: {o.payment || '—'} · {o.etaLabel || ''}</p>
                        </div>
                        <div className="bg-cream border border-brand-100 rounded-xl p-3">
                          <p className="font-extrabold text-neutral-500 uppercase tracking-wide text-[10px]">Items to Prepare</p>
                          <ul className="mt-1.5 space-y-1">
                            {(o.items || []).map((i: any, ix: number) => (
                              <li key={ix} className="flex justify-between gap-2">
                                <span className="min-w-0">{i.productId && (PRODUCTS.some((pp) => pp.id === i.productId) || String(i.productId).startsWith('x') || listedItems.some((li: any) => li.id === i.productId)) ? (
                                  <a href={`/product/${i.productId}`} target="_blank" rel="noreferrer" className="truncate block font-bold text-brand-800 underline decoration-brand-200 underline-offset-2 hover:text-brand-600" title="Open product page">{i.name} ×{i.qty}</a>
                                ) : (<b className="truncate block">{i.name} ×{i.qty}</b>)}<span className="text-neutral-400">Size {i.size}{i.custom ? ` · ${i.custom.shadeName}${i.custom.style ? ` · ${i.custom.style}` : ''}${i.custom.finish ? ` · ${i.custom.finish}` : ''}` : ''}{i.personalisation ? ` · Engraving: “${i.personalisation.brideName}”` : ''}</span></span>
                                <b className="shrink-0">{inr(Number(i.price || 0) * Number(i.qty || 0))}</b>
                              </li>
                            ))}
                            {Number(o.engravingFee || 0) > 0 && <li className="flex justify-between text-gold-700 font-semibold"><span>Velvet-box engraving</span><span>{inr(Number(o.engravingFee))}</span></li>}
                            <li className="flex justify-between font-black border-t border-brand-100 pt-1"><span>Total ({o.payment || '—'})</span><span>{inr(total)}</span></li>
                          </ul>
                        </div>
                      </div>
                      <div className="mt-3 bg-cream border border-brand-100 rounded-xl p-3">
                        <p className="font-extrabold text-neutral-500 uppercase tracking-wide text-[10px] mb-1">This is the timeline shown to the customer. Status changes here update it instantly.</p>
                        <OrderTimeline order={o as any} now={Date.now()} compact />
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
          </>
        )}

        {/* ── CUSTOMERS ────────────────────────────────────────────── */}
        {tab === 'customers' && (
          <section className="mt-4" aria-label="Customers">
            <div className="grid sm:grid-cols-3 gap-2.5 mb-3">
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-xs leading-relaxed"><b className="flex items-center gap-1.5"><UserCheck size={14} /> NORMAL</b><span className="text-neutral-600">Full access — login, browsing and ordering are all enabled.</span></div>
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 text-xs leading-relaxed"><b className="flex items-center gap-1.5"><Pause size={14} /> Place on Hold</b><span className="text-neutral-600">Customer can sign in and browse, but ordering is blocked at checkout. Use for payment disputes or suspicious activity.</span></div>
              <div className="bg-red-50 border border-red-200 rounded-2xl p-3.5 text-xs leading-relaxed"><b className="flex items-center gap-1.5"><Ban size={14} /> Block Customer</b><span className="text-neutral-600">Sign-in is refused entirely. Use only when necessary — access can be restored at any time.</span></div>
            </div>

            <div className="flex justify-end mb-2.5"><button onClick={exportCustomersCsv} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-700 text-white text-xs font-extrabold hover:bg-brand-800 active:scale-95 transition"><Download size={13} /> Export Customers (CSV)</button></div>
            <div className="bg-white border border-dashed border-brand-300 rounded-2xl p-3.5 mb-3 flex flex-wrap items-center gap-2">
              <p className="text-xs font-extrabold text-brand-800 w-full sm:w-auto">Restrict a customer before their first order:</p>
              <input value={prePhone} onChange={(e) => setPrePhone(e.target.value)} inputMode="tel" placeholder="10-digit mobile number" aria-label="Customer mobile number" className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600 flex-1 min-w-[150px]" />
              <input value={preName} onChange={(e) => setPreName(e.target.value)} placeholder="Name (optional)" aria-label="Customer name (optional)" className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600 flex-1 min-w-[130px]" />
              <button onClick={() => preBan('HOLD')} className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-amber-500 text-white text-xs font-extrabold hover:bg-amber-600 active:scale-95 transition"><Pause size={13} /> Place on Hold</button>
              <button onClick={() => preBan('BANNED')} className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-red-600 text-white text-xs font-extrabold hover:bg-red-700 active:scale-95 transition"><Ban size={13} /> Block</button>
            </div>

            {customers.length === 0 && !loading && <Empty text="No customers yet. Customers will appear here after their first order — or add a number above to restrict in advance." />}
            <div className="space-y-2.5">
              {customers.map((c) => (
                <article key={c.phone || c.email} className={`bg-white border rounded-2xl p-3.5 shadow-card flex flex-wrap items-center gap-3 animate-rise ${c.status === 'BANNED' ? 'border-red-300 opacity-80' : c.status === 'HOLD' ? 'border-amber-300' : 'border-brand-100'}`}>
                  <span className={`w-11 h-11 rounded-full grid place-items-center font-black text-lg shrink-0 ${c.status === 'BANNED' ? 'bg-red-100 text-red-600' : c.status === 'HOLD' ? 'bg-amber-100 text-amber-700' : 'bg-brand-50 text-brand-700'}`} aria-hidden>{(c.name || '?')[0]?.toUpperCase()}</span>
                  <div className="flex-1 min-w-[170px]">
                    <p className="font-extrabold text-sm flex flex-wrap items-center gap-1.5">{c.name || 'Customer'}
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${c.status === 'BANNED' ? 'bg-red-600 text-white' : c.status === 'HOLD' ? 'bg-amber-500 text-white' : 'bg-emerald-100 text-emerald-800'}`}>{c.status === 'NORMAL' ? 'NORMAL' : c.status === 'HOLD' ? 'ON HOLD — ORDERING BLOCKED' : 'BLOCKED — SIGN-IN DISABLED'}</span>
                    </p>
                    <p className="text-xs text-neutral-500">{c.email || 'no email'} · {c.phone || 'no phone'} · {c.ordersCount} orders · spent {inr(c.totalSpent)} total · first order {new Date(c.firstAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</p>
                  </div>
                  <span className="flex flex-wrap gap-1.5">
                    {c.status === 'NORMAL' && <>
                      <button onClick={() => setCustomer(c, 'HOLD')} className="flex items-center gap-1 px-3 py-2 rounded-lg bg-amber-500 text-white text-[11px] font-extrabold hover:bg-amber-600 active:scale-95 transition"><Pause size={12} /> Place on Hold</button>
                      <button onClick={() => setCustomer(c, 'BANNED')} className="flex items-center gap-1 px-3 py-2 rounded-lg bg-red-600 text-white text-[11px] font-extrabold hover:bg-red-700 active:scale-95 transition"><Ban size={12} /> Block</button>
                    </>}
                    {c.status === 'HOLD' && <>
                      <button onClick={() => setCustomer(c, 'NORMAL', false)} className="flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-600 text-white text-[11px] font-extrabold hover:bg-emerald-700 active:scale-95 transition"><Play size={12} /> Release Hold</button>
                      <button onClick={() => setCustomer(c, 'BANNED')} className="flex items-center gap-1 px-3 py-2 rounded-lg bg-red-600 text-white text-[11px] font-extrabold hover:bg-red-700 active:scale-95 transition"><Ban size={12} /> Block</button>
                    </>}
                    {c.status === 'BANNED' && (
                      <button onClick={() => setCustomer(c, 'NORMAL')} className="flex items-center gap-1 px-3 py-2 rounded-lg bg-emerald-600 text-white text-[11px] font-extrabold hover:bg-emerald-700 active:scale-95 transition"><UserCheck size={12} /> Restore Access</button>
                    )}
                  </span>
                </article>
              ))}
            </div>
            <p className="text-[11px] text-neutral-400 mt-4">Changes apply immediately: ON HOLD customers are stopped at checkout; BLOCKED customers cannot sign in. In demo mode this register is stored on the server; with Supabase configured, the same flow runs on live data.</p>
          </section>
        )}

        {/* ── PRODUCTS ─────────────────────────────────────────────── */}
        {tab === 'products' && (
          <section className="mt-4" aria-label="Products">
            <div className="flex justify-end mb-2.5"><button onClick={exportProductsCsv} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-700 text-white text-xs font-extrabold hover:bg-brand-800 active:scale-95 transition"><Download size={13} /> Export Products (CSV)</button></div>
            <div className="bg-white border-2 border-dashed border-brand-300 rounded-3xl p-4 shadow-card animate-rise mb-3" aria-label="List a new item">
              <h3 className="font-extrabold text-sm flex items-center gap-1.5"><Package size={15} className="text-brand-600" /> List a new item</h3>
              <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed">As soon as you fill the details, the item goes live — home grid, shop, search and product page, everywhere. Upload a photo (auto-detect fills category, colour, sizes and name), pick from the gallery below, or paste a URL.</p>
              <form onSubmit={saveListing} className="mt-3">
                <div className="grid sm:grid-cols-2 gap-2.5">
                  <label className="text-[11px] font-extrabold text-neutral-400 sm:col-span-2">ITEM NAME *
                    <input value={itemForm.name} onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })} required minLength={3} maxLength={90} placeholder="e.g. Kundan Kada Pair — Rose Gold" aria-label="Item name" className={`${selCls} block w-full mt-1`} />
                  </label>
                  <label className="text-[11px] font-extrabold text-neutral-400">CATEGORY *
                    <select value={itemForm.category} onChange={(e) => setItemForm({ ...itemForm, category: e.target.value, image: '' })} aria-label="Item category" className={`${selCls} block w-full mt-1`}>
                      {CATEGORIES.filter((c) => c.id !== 'all').map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                    </select>
                  </label>
                  <label className="text-[11px] font-extrabold text-neutral-400">PACK / DETAILS *
                    <input value={itemForm.pack} onChange={(e) => setItemForm({ ...itemForm, pack: e.target.value })} required placeholder="e.g. Set of 12 · 2-4 size" aria-label="Pack details" className={`${selCls} block w-full mt-1`} />
                  </label>
                  <label className="text-[11px] font-extrabold text-neutral-400">PRICE (₹) *
                    <input type="number" min={1} value={itemForm.price} onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })} required placeholder="e.g. 799" aria-label="Price" className={`${selCls} block w-full mt-1`} />
                  </label>
                  <label className="text-[11px] font-extrabold text-neutral-400">MRP (₹) — strike-through price *
                    <input type="number" min={1} value={itemForm.mrp} onChange={(e) => setItemForm({ ...itemForm, mrp: e.target.value })} required placeholder="e.g. 1499" aria-label="MRP" className={`${selCls} block w-full mt-1`} />
                  </label>
                  <label className="text-[11px] font-extrabold text-neutral-400">STOCK (ready pieces)
                    <input type="number" min={0} value={itemForm.stock} onChange={(e) => setItemForm({ ...itemForm, stock: e.target.value })} aria-label="Stock quantity" className={`${selCls} block w-full mt-1`} />
                  </label>
                  <label className="text-[11px] font-extrabold text-neutral-400">BADGE (optional)
                    <input value={itemForm.badge} onChange={(e) => setItemForm({ ...itemForm, badge: e.target.value })} maxLength={24} placeholder="New · Bestseller · Trending" aria-label="Badge" className={`${selCls} block w-full mt-1`} />
                  </label>
                  <label className="text-[11px] font-extrabold text-neutral-400 sm:col-span-2">DESCRIPTION (optional)
                    <textarea value={itemForm.desc} onChange={(e) => setItemForm({ ...itemForm, desc: e.target.value })} rows={2} maxLength={400} placeholder="1–2 lines about the item — material, finish, specialty…" aria-label="Item description" className={`${selCls} block w-full mt-1 resize-none`} />
                  </label>
                </div>

                <p className="text-[11px] font-extrabold text-neutral-400 mt-3.5 mb-1.5">PHOTO — upload (auto-detect) or pick from gallery</p>
                <label className="flex flex-col sm:flex-row sm:items-center gap-2 border-2 border-dashed border-brand-300 rounded-2xl px-4 py-3 mb-2 cursor-pointer hover:bg-brand-50/60 transition" aria-label="Upload photo — auto-detects category, colour, size and name">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-700 shrink-0"><Camera size={15} /> {photoBusy ? 'Detecting…' : 'Upload photo — auto-detect'}</span>
                  <span className="text-[11px] text-neutral-400">File name decides category + name (e.g. <b>bridal-bracelet.jpg</b> → Kangan), photo colours decide the colour tag. Sizes default to 2-2 – 2-10.</span>
                  <input type="file" accept="image/*" className="hidden" disabled={photoBusy} onChange={(e) => { const f = e.target.files?.[0]; if (f) detectPhoto(f); e.target.value = ''; }} />
                </label>
                {photoDetect && (
                  <div className="mb-2 bg-brand-50 border border-brand-100 rounded-xl px-3.5 py-2.5 animate-rise" role="status">
                    <p className="text-xs font-bold text-brand-800">{photoDetect}</p>
                    {pendingDetect && (
                      <button type="button" onClick={() => setItemForm((f) => ({ ...f, name: pendingDetect.name || f.name, category: pendingDetect.category, pack: f.pack || `Bangle set · ${pendingDetect.colour} · 2-2 to 2-10` }))}
                        className="mt-2 px-3.5 py-1.5 rounded-lg bg-brand-700 text-white text-[11px] font-extrabold hover:bg-brand-800 active:scale-95 transition">
                        Apply detected category, name & colour
                      </button>
                    )}
                  </div>
                )}
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1" role="radiogroup" aria-label="Item photo">
                  {poolFor(itemForm.category).map((src) => (
                    <button type="button" key={src} role="radio" aria-checked={(itemForm.image || poolFor(itemForm.category)[0]) === src} onClick={() => setItemForm({ ...itemForm, image: src })}
                      className={`relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${(itemForm.image || poolFor(itemForm.category)[0]) === src ? 'border-brand-600 shadow-card' : 'border-transparent opacity-75 hover:opacity-100'}`}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
                <input value={itemForm.image} onChange={(e) => setItemForm({ ...itemForm, image: e.target.value })} placeholder="Or paste your photo URL — https://…" aria-label="Custom photo URL" className={`${selCls} w-full mt-2`} />

                <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3.5 text-xs font-extrabold text-neutral-600">
                  <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={itemForm.instant} onChange={(e) => setItemForm({ ...itemForm, instant: e.target.checked })} className="w-4 h-4 accent-brand-700" /> Ready stock (2–3 din delivery)</label>
                  <label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={itemForm.personalisable} onChange={(e) => setItemForm({ ...itemForm, personalisable: e.target.checked })} className="w-4 h-4 accent-brand-700" /> Personalization (naam engraving) allowed</label>
                </div>
                <button type="submit" disabled={savingItem} className="mt-3.5 flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-700 text-white text-xs font-extrabold hover:bg-brand-800 active:scale-95 transition disabled:opacity-60"><Package size={13} /> {savingItem ? 'Publishing…' : 'Publish item live'}</button>
              </form>
            </div>

            {listedItems.length > 0 && (
              <div className="mb-3" aria-label="Admin listed items">
                <p className="text-xs font-extrabold text-neutral-500 mb-2">ADMIN-LISTED ITEMS ({listedItems.length}) — live in the store</p>
                <div className="space-y-2">
                  {listedItems.map((li2: any) => (
                    <div key={li2.id} className="bg-white border border-emerald-200 rounded-2xl p-3 shadow-card flex items-center gap-3 animate-rise">
                      <span className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-cream border border-brand-100 block">
                        {li2.image && (<>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={li2.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" /></>)}
                      </span>
                      <div className="flex-1 min-w-[160px]">
                        <p className="font-extrabold text-sm leading-tight">{li2.name} <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 border border-emerald-300 align-middle">LIVE</span></p>
                        <p className="text-[11px] text-neutral-400">{li2.category} · {li2.pack} · {inr(li2.price)} · stock {li2.stock}</p>
                      </div>
                      <button onClick={() => removeListing(li2.id)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-red-500 text-red-600 text-xs font-extrabold hover:bg-red-50 active:scale-95 transition"><X size={13} /> Hatao</button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs text-neutral-500 mb-3 leading-relaxed">Control which items are <b>featured</b> (pinned to the top of their category), which are <b>hidden</b> from the store, and live price/stock. Changes apply instantly for all visitors. <b>{PRODUCTS.filter((p) => flags[p.id]?.active !== false).length} live</b> · <b>{PRODUCTS.filter((p) => flags[p.id]?.active === false).length} hidden</b> · <b>{PRODUCTS.filter((p) => flags[p.id]?.featured).length} featured</b>.</p>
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
                        {stopped && <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-red-600 text-white">HIDDEN FROM STORE</span>}
                        {f.featured && !stopped && <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-gold-400 text-brand-950">FEATURED</span>}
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
                        <Star size={13} className={f.featured ? 'fill-brand-950' : ''} /> {f.featured ? 'Featured' : 'Feature'}
                      </button>
                      <button onClick={() => patchFlag(p.id, { active: stopped ? true : false })} aria-pressed={!stopped} aria-label={`${p.name} ${stopped ? 'activate' : 'hide'}`} className={`flex items-center gap-1 px-3 py-2 rounded-lg text-[11px] font-extrabold active:scale-95 transition ${stopped ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-red-50 border-2 border-red-300 text-red-600 hover:bg-red-100'}`}>
                        {stopped ? <Eye size={13} /> : <EyeOff size={13} />} {stopped ? 'Activate' : 'Hide from Store'}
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
            {matches.length === 0 && !loading && <Empty text="No shade-match requests yet." />}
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

        {/* ── SELLERS ────────────────────────────────────────────── */}
        {tab === 'sellers' && (
          <section className="mt-4 space-y-2.5" aria-label="Seller applications">
            <p className="text-xs text-neutral-500 leading-relaxed">Businesses that registered through <b>/sell</b> — retail shops, godowns, karkhanas and boutiques. Verify the details, then approve to onboard them. Approval requires the Super Admin role. <b>{sellers.filter((x) => x.status === 'PENDING').length} pending</b> right now.</p>
            {sellers.length === 0 && !loading && <Empty text="No seller applications yet. Share the /sell page link with shops and karkhanas to start receiving applications." />}
            {sellers.map((s) => (
              <article key={s.id} className={`bg-white border rounded-2xl p-3.5 shadow-card animate-rise ${s.status === 'APPROVED' ? 'border-emerald-300' : s.status === 'REJECTED' ? 'border-red-200 opacity-75' : 'border-brand-100'}`}>
                <div className="flex flex-wrap items-start gap-2.5">
                  <span className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-700 grid place-items-center shrink-0"><Store size={19} /></span>
                  <div className="flex-1 min-w-[200px]">
                    <p className="font-extrabold text-sm flex flex-wrap items-center gap-1.5">{s.businessName}
                      <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-100">{s.businessType}</span>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${s.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' : s.status === 'REJECTED' ? 'bg-red-100 text-red-700' : 'bg-gold-100 text-gold-700'}`}>{s.status}</span>
                    </p>
                    <p className="text-xs text-neutral-500 mt-0.5">{s.ownerName} · <a href={`tel:${s.phone}`} className="font-bold text-brand-700 underline underline-offset-2">+91 {s.phone}</a>{s.whatsapp && s.whatsapp !== s.phone ? ` · WhatsApp ${s.whatsapp}` : ''}{s.email ? ` · ${s.email}` : ''} · {s.city}{s.pincode ? ` — ${s.pincode}` : ''}</p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">Applied {new Date(s.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}{s.gstin ? ` · GSTIN ${s.gstin}` : ' · GSTIN not provided'}{s.capacity ? ` · Capacity: ${s.capacity}` : ''}{s.years ? ` · In business: ${s.years}` : ''}</p>
                    {s.categories && s.categories.length > 0 && <p className="flex flex-wrap gap-1 mt-1.5">{s.categories.map((c) => <span key={c} className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-100">{c}</span>)}</p>}
                    {s.message && <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed">“{s.message}”</p>}
                  </div>
                  <span className="flex flex-wrap items-center gap-1.5 shrink-0">
                    {role === 'super' && s.status !== 'APPROVED' && <button onClick={() => setSellerStatus(s.id, 'APPROVED')} className="px-3 py-2 rounded-lg bg-emerald-600 text-white text-[11px] font-extrabold hover:bg-emerald-700 active:scale-95 transition">Approve</button>}
                    {role === 'super' && s.status !== 'REJECTED' && <button onClick={() => setSellerStatus(s.id, 'REJECTED')} className="px-3 py-2 rounded-lg border-2 border-red-400 text-red-600 text-[11px] font-extrabold hover:bg-red-50 active:scale-95 transition">Reject</button>}
                    {role !== 'super' && <span className="text-[10px] font-bold text-neutral-400">Approval: Super Admin only</span>}
                  </span>
                </div>
              </article>
            ))}
          </section>
        )}

        {/* ── COUPONS ──────────────────────────────────────────────── */}
        {tab === 'coupons' && (
          <section className="mt-4" aria-label="Coupons">
            <form onSubmit={saveCoupon} className="bg-white border border-brand-100 rounded-3xl p-4 shadow-card animate-rise">
              <h3 className="font-extrabold text-sm flex items-center gap-1.5"><Percent size={15} className="text-brand-600" /> Create a new coupon</h3>
              <p className="text-[11px] text-neutral-400 mt-1 leading-relaxed">The coupon goes live as soon as you save it — customers can apply it at checkout. Saving the same code again updates the existing coupon.</p>
              <div className="grid sm:grid-cols-3 gap-2.5 mt-3">
                <label className="text-[11px] font-extrabold text-neutral-400">CODE
                  <input value={cForm.code} onChange={(e) => setCForm({ ...cForm, code: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') })} required maxLength={16} placeholder="e.g. DIWALI20" aria-label="Coupon code" className={`${selCls} block w-full mt-1`} />
                </label>
                <label className="text-[11px] font-extrabold text-neutral-400">LABEL (customer ko dikhega)
                  <input value={cForm.label} onChange={(e) => setCForm({ ...cForm, label: e.target.value })} required maxLength={80} placeholder="e.g. 20% off festive orders" aria-label="Coupon label" className={`${selCls} block w-full mt-1`} />
                </label>
                <label className="text-[11px] font-extrabold text-neutral-400">TYPE
                  <select value={cForm.kind} onChange={(e) => setCForm({ ...cForm, kind: e.target.value })} aria-label="Coupon type" className={`${selCls} block w-full mt-1`}>
                    <option value="pct">Percent off (%)</option>
                    <option value="flat">Flat off (₹)</option>
                  </select>
                </label>
                <label className="text-[11px] font-extrabold text-neutral-400">VALUE {cForm.kind === 'pct' ? '(% mein)' : '(₹ mein)'}
                  <input type="number" min={1} max={cForm.kind === 'pct' ? 90 : 100000} value={cForm.value} onChange={(e) => setCForm({ ...cForm, value: e.target.value })} required aria-label="Coupon value" className={`${selCls} block w-full mt-1`} />
                </label>
                <label className="text-[11px] font-extrabold text-neutral-400">MINIMUM ORDER (₹)
                  <input type="number" min={0} value={cForm.min} onChange={(e) => setCForm({ ...cForm, min: e.target.value })} aria-label="Minimum order amount" className={`${selCls} block w-full mt-1`} />
                </label>
                <label className="text-[11px] font-extrabold text-neutral-400">MAX DISCOUNT (₹) — % coupons ke liye
                  <input type="number" min={0} value={cForm.cap} onChange={(e) => setCForm({ ...cForm, cap: e.target.value })} placeholder="Optional" aria-label="Maximum discount cap" className={`${selCls} block w-full mt-1`} />
                </label>
              </div>
              <button type="submit" className="mt-3.5 flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand-700 text-white text-xs font-extrabold hover:bg-brand-800 active:scale-95 transition"><Percent size={13} /> Coupon Live Karo</button>
            </form>

            <div className="mt-2.5 space-y-2.5">
              {coupons.length === 0 && !loading && <Empty text="Abhi koi coupon live nahi hai. Upar se pehla coupon banao." />}
              {coupons.map((cp: any) => (
                <article key={cp.code} className="bg-white border border-brand-100 rounded-2xl p-3.5 shadow-card flex flex-wrap items-center gap-3 animate-rise">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-gold-400 to-brand-600 text-white grid place-items-center shrink-0"><Percent size={18} /></span>
                  <div className="flex-1 min-w-[180px]">
                    <p className="font-extrabold text-sm flex flex-wrap items-center gap-1.5">{cp.code}
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 border border-emerald-300">LIVE</span>
                      <span className="text-[10px] font-black px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">{cp.kind === 'pct' ? `${cp.value}% OFF` : `₹${cp.value} OFF`}</span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-cream text-neutral-500 border border-brand-100">min ₹{Number(cp.min || 0).toLocaleString('en-IN')}</span>
                      {cp.cap ? <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-cream text-neutral-500 border border-brand-100">max ₹{Number(cp.cap).toLocaleString('en-IN')}</span> : null}
                    </p>
                    <p className="text-[11px] text-neutral-400 mt-0.5">{cp.label}</p>
                  </div>
                  <button onClick={() => removeCoupon(cp.code)} className="flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-red-500 text-red-600 text-xs font-extrabold hover:bg-red-50 active:scale-95 transition"><X size={13} /> Hatao</button>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ── SUPPORT ──────────────────────────────────────────────── */}
        {tab === 'support' && (
          <section className="mt-4 space-y-2.5" aria-label="Support tickets">
            {tickets.length === 0 && !loading && <Empty text="No support tickets yet." />}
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

        <p className="text-[11px] text-neutral-400 mt-5 flex items-center gap-1.5"><ShieldCheck size={12} /> Demo mode stores records on this server and merges them with this device. In production, set ADMIN_PIN, ADMIN_ORDERS_PIN and ADMIN_SUPPORT_PIN in Vercel.</p>
              </div>
        </div>
      </main>
      <ToastViewport />
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="bg-white border border-dashed border-brand-200 rounded-3xl py-12 px-6 text-center text-sm text-neutral-500 animate-rise">{text}</div>;
}
