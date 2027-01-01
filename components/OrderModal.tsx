'use client';
import { useEffect, useState } from 'react';
import { Bike, Check, Clock3, Download, Globe, Heart, LogIn, LogOut, MapPin, PackageCheck, Phone, Plus, RotateCcw, Trash2, User, X } from 'lucide-react';
import { LANGS, t } from '@/lib/i18n';
import { SIZES, type BangleSize } from '@/data/catalog';
import { TRACKING_STEPS, trackingStep, useStore, type Order } from '@/store/cartStore';
import { inr } from '@/lib/format';
import BangleArt from './BangleArt';
import OrderTimeline from './OrderTimeline';
import { downloadInvoice } from '@/lib/invoice';
import { syncCartReminder } from '@/lib/cartReminder';

export default function OrderModal({ open, onClose, initialOrderId, onCartOpen, onLogout, onLogin }: { open: boolean; onClose: () => void; initialOrderId?: string | null; onCartOpen: () => void; onLogout?: () => void; onLogin?: () => void }) {
  const orders = useStore((s) => s.orders); const reorder = useStore((s) => s.reorder);
  const profile = useStore((s) => s.profile); const setProfile = useStore((s) => s.setProfile);
  const defaultSize = useStore((s) => s.defaultSize); const setDefaultSize = useStore((s) => s.setDefaultSize);
  const addresses = useStore((s) => s.addresses); const addAddress = useStore((s) => s.addAddress); const removeAddress = useStore((s) => s.removeAddress);
  const wishlist = useStore((s) => s.wishlist);
  const lang = useStore((s) => s.lang); const setLang = useStore((s) => s.setLang);
  const user = useStore((s) => s.user);
  const displayName = profile.name || user?.name || ''; const setUser = useStore((s) => s.setUser); const setPhoneVerified = useStore((s) => s.setPhoneVerified);
  const [tab, setTab] = useState<'orders' | 'account'>('orders');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const [name, setName] = useState(profile.name); const [phone, setPhone] = useState(profile.phone);
  const [saved, setSaved] = useState(false);
  const [addrLabel, setAddrLabel] = useState('Home'); const [addrLine, setAddrLine] = useState(''); const [addrPin, setAddrPin] = useState(''); const [addrCity, setAddrCity] = useState('Moradabad');
  const [addrErr, setAddrErr] = useState('');
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    if (!open) return;
    setTab(initialOrderId ? 'orders' : 'orders');
    setConfirmLogout(false);
    if (initialOrderId) setSelectedId(initialOrderId); else if (orders[0]) setSelectedId(orders[0].id);
    setName(profile.name); setPhone(profile.phone);
    const t = setInterval(() => setNow(Date.now()), 4000);
    return () => clearInterval(t);
  }, [open, initialOrderId]); // eslint-disable-line

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  const selected = orders.find((o) => o.id === selectedId) || orders[0] || null;

  const saveProfile = () => {
    if (phone && !/^[6-9]\d{9}$/.test(phone.replace(/\s/g, ''))) return;
    setProfile({ name: name.trim(), phone: phone.replace(/\s/g, '') }); setSaved(true); setTimeout(() => setSaved(false), 1500);
  };
  const saveAddr = () => {
    if (addrLine.trim().length < 8) return setAddrErr('Please enter a full address (house no., street, landmark).');
    if (!/^\d{6}$/.test(addrPin)) return setAddrErr('Enter a valid 6-digit pincode.');
    addAddress({ label: addrLabel || 'Home', line: addrLine.trim(), pincode: addrPin, city: addrCity.trim() || 'Moradabad' });
    setAddrLine(''); setAddrPin(''); setAddrErr('');
  };

  const doLogout = () => {
    const ph = (user?.phone || profile.phone || '').replace(/\D/g, '');
    if (ph) void syncCartReminder({ phone: ph, clear: true });
    setUser(null); setPhoneVerified(false); setConfirmLogout(false);
    onClose(); onLogout?.();
  };

  return (
    <div className="fixed inset-0 z-[65] bg-black/55 grid place-items-end sm:place-items-center sm:p-4 animate-fadein" role="dialog" aria-modal="true" aria-label="Orders and account" onClick={onClose}>
      <div className="bg-cream w-full sm:max-w-4xl max-h-[94vh] overflow-y-auto overflow-x-hidden rounded-t-3xl sm:rounded-3xl animate-rise" onClick={(e) => e.stopPropagation()}>
        <header className="sticky top-0 bg-brand-900 text-white px-5 py-4 rounded-t-3xl z-10">
          <div className="flex items-start gap-3">
            <span className="w-11 h-11 rounded-2xl bg-gold-400 text-brand-950 grid place-items-center shrink-0"><User size={22} /></span>
            <div className="flex-1 min-w-0">
              <h2 className="font-extrabold text-lg leading-tight">{profile.name ? `Namaste, ${displayName.split(' ')[0]}` : 'Your Khanak account'}</h2>
              <p className="text-xs text-brand-200 flex items-center gap-1"><Phone size={11} /> {profile.phone ? `+91 ${profile.phone}` : 'Add your mobile for order updates'} · {wishlist.length} wishlist item{wishlist.length === 1 ? '' : 's'}</p>
            </div>
            <button onClick={onClose} aria-label="Close account" className="p-2 rounded-full hover:bg-white/10"><X size={20} /></button>
          </div>
          <div className="flex gap-2 mt-3" role="tablist" aria-label="Account sections">
            {(['orders', 'account'] as const).map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`px-4 py-2 rounded-full text-xs font-extrabold capitalize ${tab === t ? 'bg-gold-400 text-brand-950' : 'bg-white/10 text-white hover:bg-white/20'}`}>
                {t === 'orders' ? `My orders ${orders.length ? `(${orders.length})` : ''}` : 'Account & sizes'}
              </button>
            ))}
          </div>
        </header>

        <div className="p-4 sm:p-5">
          {tab === 'orders' ? (
            orders.length === 0 ? (
              <div className="text-center py-12">
                <PackageCheck size={46} className="mx-auto text-brand-200" />
                <h3 className="font-extrabold mt-3">No orders yet</h3>
                <p className="text-sm text-neutral-500 mt-1">Ready sets arrive in 2–4 days — start with a kada pair or a glass chudi dozen.</p>
                <button onClick={onClose} className="mt-4 px-5 py-2.5 rounded-xl bg-brand-700 text-white font-bold text-sm">Start shopping</button>
              </div>
            ) : (
              <div className="grid lg:grid-cols-[300px_minmax(0,1fr)] items-start gap-4">
                <div className="space-y-2 min-w-0">
                  {orders.map((o) => (
                    <button key={o.id} onClick={() => setSelectedId(o.id)} aria-pressed={selected?.id === o.id}
                      className={`w-full text-left bg-white border-2 rounded-2xl p-3 ${selected?.id === o.id ? 'border-brand-600 shadow-card' : 'border-brand-100 hover:border-brand-300'}`}>
                      <span className="flex items-center justify-between">
                        <b className="text-sm">#{o.id}</b>
                        <span className="flex items-center gap-1"><span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-brand-50 text-brand-700">{TRACKING_STEPS[trackingStep(o, now)]}</span>{o.items.some((i) => i.personalisation) && <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-gold-100 text-gold-700">Wedding order</span>}</span>
                      </span>
                      <span className="block text-xs text-neutral-500 mt-1">{new Date(o.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })} · {o.items.reduce((a, i) => a + i.qty, 0)} items · {inr(o.total)}</span>
                      <span className="block text-[11px] text-neutral-400 truncate">{o.items.map((i) => i.name).join(', ')}</span>
                    </button>
                  ))}
                </div>
                {selected && (
                  <div className="bg-white border border-brand-100 rounded-2xl p-4 h-fit min-w-0 animate-rise">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="font-extrabold truncate">Order #{selected.id}</p>
                        <p className="text-xs text-neutral-500 flex items-center gap-1 min-w-0"><Clock3 size={12} className="shrink-0" /> <span className="min-w-0">{selected.etaLabel} · {selected.payment} · {inr(selected.total)}</span></p>
                      </div>
                      <span className="flex flex-col gap-1.5 shrink-0"><button onClick={() => { reorder(selected); onClose(); onCartOpen(); }} className="flex flex-col items-center px-3 py-2 rounded-lg bg-brand-700 text-white hover:bg-brand-800 shrink-0 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"><span className="flex items-center gap-1.5 text-xs font-extrabold"><RotateCcw size={13} /> Reorder matching sets</span><span className="text-[9px] text-brand-200 font-semibold">bridesmaids / family ke liye 1-tap</span></button>
                      <button onClick={() => downloadInvoice(selected)} className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border-2 border-brand-600 text-brand-700 text-xs font-extrabold hover:bg-brand-50 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"><Download size={13} /> Download Invoice</button></span>
                    </div>
                    <div className="mt-3 space-y-1.5">
                      {selected.items.map((i) => (
                        <div key={i.key} className="flex items-center gap-2 text-sm">
                          <span className="w-9 h-9 rounded-lg overflow-hidden shrink-0 bg-cream"><BangleArt colors={i.colors} art={i.art} className="w-full h-full" /></span>
                          <span className="flex-1 min-w-0"><span className="block font-semibold text-xs leading-tight truncate">{i.name}</span><span className="text-[11px] text-neutral-400">Size {i.size} × {i.qty}{i.personalisation ? ` · Box: “${i.personalisation.brideName}”` : ''}</span></span>
                          <b className="text-xs">{inr(i.price * i.qty)}</b>
                        </div>
                      ))}
                      {selected.engravingFee > 0 && <p className="text-xs font-semibold text-gold-700">Includes velvet-box engraving {inr(selected.engravingFee)}</p>}
                    </div>
                    <OrderTimeline order={selected} now={now} />
                    <p className="text-[11px] text-neutral-400 mt-3">Live demo timing is accelerated so you can watch every step — real orders reach you in {selected.hasCustom ? '4-6 days (made to order)' : '2-4 days'}.</p>
                    <p className="text-xs text-neutral-500 mt-2 flex gap-1.5"><MapPin size={13} className="shrink-0 mt-0.5 text-brand-600" /> {selected.address}, {selected.city} — {selected.pincode}</p>
                  </div>
                )}
              </div>
            )
          ) : (
            <div className="space-y-4">
              <section className="bg-white border border-brand-100 rounded-2xl p-4" aria-label="Account session">
                {user ? (
                  <div className="flex items-center gap-3">
                    <span className="w-11 h-11 rounded-full bg-gradient-to-br from-brand-700 to-brand-500 text-white grid place-items-center font-black text-lg shrink-0" aria-hidden>{(user.name || user.phone || 'K').trim().charAt(0).toUpperCase()}</span>
                    <span className="flex-1 min-w-0">
                      <b className="block truncate text-sm">{user.name || 'Khanak customer'}</b>
                      <span className="block text-xs text-neutral-400 truncate">{user.email || (user.phone ? `+91 ${user.phone}` : 'Signed in on this device')}</span>
                    </span>
                    {confirmLogout ? (
                      <span className="flex items-center gap-1.5 shrink-0 animate-rise">
                        <button onClick={doLogout} className="px-3.5 py-2.5 rounded-xl bg-red-600 text-white text-sm font-extrabold hover:bg-red-700 active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400">Confirm log out</button>
                        <button onClick={() => setConfirmLogout(false)} className="px-3 py-2.5 rounded-xl border-2 border-neutral-200 text-neutral-600 text-sm font-extrabold hover:border-neutral-300 active:scale-95 transition">Cancel</button>
                      </span>
                    ) : (
                      <button onClick={() => setConfirmLogout(true)} className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-100 text-red-700 text-sm font-extrabold hover:bg-red-100 active:scale-95 transition shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400">
                        <LogOut size={15} /> {t(lang, 'logout')}
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <span className="w-11 h-11 rounded-full bg-brand-50 text-brand-700 grid place-items-center shrink-0" aria-hidden><User size={20} /></span>
                    <span className="flex-1 min-w-0">
                      <b className="block truncate text-sm">Browsing as guest</b>
                      <span className="block text-xs text-neutral-400 truncate">Log in to sync orders, sizes & wishlist.</span>
                    </span>
                    <button onClick={() => { onClose(); onLogin?.(); }} className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-extrabold hover:bg-brand-800 active:scale-95 transition shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
                      <LogIn size={15} /> Log in
                    </button>
                  </div>
                )}
              </section>

              <section className="bg-white border border-brand-100 rounded-2xl p-4">
                <h3 className="font-extrabold text-sm mb-2.5">Profile</h3>
                <div className="grid sm:grid-cols-2 gap-2">
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" aria-label="Full name" className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
                  <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d\s]/g, '').slice(0, 11))} placeholder="10-digit mobile" aria-label="Mobile number" className="border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
                </div>
                <button onClick={saveProfile} className="mt-2.5 px-4 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-bold hover:bg-brand-800">{saved ? 'Saved ✓' : 'Save profile'}</button>
              </section>

              <section className="bg-white border border-brand-100 rounded-2xl p-4">
                <h3 className="font-extrabold text-sm">My bangle size</h3>
                <p className="text-xs text-neutral-500 mt-0.5">Pre-selects size on every product card. Measure the inner diameter across your knuckles — most brides pick 2-4 or 2-6.</p>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {SIZES.map((s: BangleSize) => (
                    <button key={s} onClick={() => setDefaultSize(s)} aria-pressed={defaultSize === s} className={`px-4 py-2 rounded-xl border-2 text-sm font-extrabold ${defaultSize === s ? 'bg-brand-700 text-white border-brand-700' : 'border-neutral-200 hover:border-brand-300'}`}>{s}</button>
                  ))}
                </div>
              </section>

              <section className="bg-white border border-brand-100 rounded-2xl p-4">
                <h3 className="font-extrabold text-sm mb-2.5 flex items-center gap-1.5"><MapPin size={15} className="text-brand-600" /> Saved addresses</h3>
                <div className="space-y-2">
                  {addresses.map((a) => (
                    <div key={a.id} className="flex items-center gap-2 border rounded-xl px-3 py-2.5">
                      <span className="flex-1 text-sm"><b>{a.label}</b> · {a.line}, {a.city} — {a.pincode}</span>
                      <button onClick={() => removeAddress(a.id)} aria-label={`Delete ${a.label} address`} className="p-1.5 text-neutral-400 hover:text-red-600"><Trash2 size={15} /></button>
                    </div>
                  ))}
                  {addresses.length === 0 && <p className="text-sm text-neutral-500">No saved addresses yet.</p>}
                </div>
                <div className="grid sm:grid-cols-[110px_1fr_110px_130px] gap-2 mt-3">
                  <input value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} placeholder="Label" aria-label="Address label" className="border rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
                  <input value={addrLine} onChange={(e) => setAddrLine(e.target.value)} placeholder="House no., street, landmark" aria-label="Address line" className="border rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
                  <input value={addrPin} onChange={(e) => setAddrPin(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Pincode" aria-label="Pincode" className="border rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
                  <input value={addrCity} onChange={(e) => setAddrCity(e.target.value)} placeholder="City" aria-label="City" className="border rounded-xl px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-brand-600" />
                </div>
                {addrErr && <p className="text-xs font-bold text-red-600 mt-1.5" role="alert">{addrErr}</p>}
                <button onClick={saveAddr} className="mt-2.5 px-4 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-bold hover:bg-brand-800 inline-flex items-center gap-1.5"><Plus size={15} /> Add address</button>
              </section>

              <section className="bg-white border border-brand-100 rounded-2xl p-4">
                <h3 className="font-extrabold text-sm flex items-center gap-1.5"><Globe size={15} className="text-brand-600" /> {t(lang, 'language')}</h3>
                <p className="text-xs text-neutral-500 mt-0.5">पूरी app अपनी भाषा में चलाओ — 11 Indian languages supported.</p>
                <div className="flex flex-wrap gap-1.5 mt-2.5">
                  {LANGS.map((l) => (
                    <button key={l.id} onClick={() => setLang(l.id)} aria-pressed={lang === l.id}
                      className={`px-3 py-1.5 rounded-full border-2 text-xs font-extrabold ${lang === l.id ? 'bg-brand-700 text-white border-brand-700' : 'border-neutral-200 hover:border-brand-300 bg-white'}`}>{l.native}</button>
                  ))}
                </div>
              </section>

              <section className="bg-white border border-brand-100 rounded-2xl p-4">
                <h3 className="font-extrabold text-sm flex items-center gap-1.5"><Heart size={15} className="text-brand-600 fill-brand-600" /> Wishlist</h3>
                <p className="text-sm text-neutral-500 mt-1">{wishlist.length ? `${wishlist.length} product${wishlist.length === 1 ? '' : 's'} saved — tap the heart on any card to manage.` : 'Tap the heart on any product to save it here.'}</p>
              </section>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
