'use client';
import Link from 'next/link';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { Camera, ClipboardList, Gift, LayoutGrid, ShoppingCart, Sparkles } from 'lucide-react';
import LogoMark from '@/components/LogoMark';
import { inr } from '@/lib/format';
import MobileTabBar from '@/components/MobileTabBar';
import { useStore } from '@/store/cartStore';
import { cartTotals } from '@/store/cartStore';

/** Slim header for dedicated pages (/shop, /cart, /admin …) keeping the
 *  Khanak maroon identity + cart count in sync. */
export default function SiteHeader() {
  const pathname = usePathname();
  const items = useStore((s) => s.items); const promoCode = useStore((s) => s.promoCode); const clientPromos = useStore((s) => s.clientPromos);
  const totals = cartTotals(items, promoCode, clientPromos);
  const cartBump = useStore((s) => s.cartBump);
  useEffect(() => { useStore.getState().hydratePromos(); useStore.getState().hydrateListings(); }, []);
  const links = [
    { href: '/shop', label: 'Shop', icon: <LayoutGrid size={15} /> },
    { href: '/gift-boxes', label: 'Gift Boxes', icon: <Gift size={15} /> },
    { href: '/ai-match', label: 'AI Match', icon: <Camera size={15} /> },
    { href: '/my-orders', label: 'My Orders', icon: <ClipboardList size={15} /> },
  ];
  return (
    <>
    <header className="sticky top-0 z-40 bg-gradient-to-r from-brand-950 via-brand-900 to-brand-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-3 sm:px-4 h-14 flex items-center gap-2 sm:gap-3">
        <Link href="/" className="flex items-center gap-2 shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 rounded-lg" aria-label="Khanak home">
          <LogoMark size={34} tone="light" className="shrink-0" />
          <span className="text-xl font-black text-white">khanak</span>
        </Link>
        <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar ml-1" aria-label="Pages">
          {links.map((l) => {
            const active = pathname === l.href || (l.href !== '/' && pathname.startsWith(l.href));
            return (
              <Link key={l.href} href={l.href} aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap transition active:scale-95 ${active ? 'bg-gold-400 text-brand-950' : 'text-brand-100 hover:bg-white/10 hover:text-white'}`}>
                {l.icon}<span className="hidden sm:inline">{l.label}</span><span className="sm:hidden">{l.label.split(' ')[0]}</span>
              </Link>
            );
          })}
        </nav>
        <span className="flex-1" />
        <Link href="/shop" className="hidden md:flex items-center gap-1.5 text-brand-200 text-xs font-bold hover:text-gold-300 transition-colors"><Sparkles size={13} className="text-gold-300" /> Shade-match in 3–5 days</Link>
        <Link href="/cart" aria-label={`Cart, ${totals.count} items`} className="relative flex items-center gap-1.5 bg-gold-400 hover:bg-gold-300 text-brand-950 font-extrabold rounded-xl px-3 py-2 text-sm active:scale-95 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white shrink-0">
          <span key={cartBump} className="inline-flex animate-cartpop"><ShoppingCart size={17} /></span>
          <span className="hidden sm:inline">{totals.count > 0 ? `${totals.count} · ₹${totals.total.toLocaleString('en-IN')}` : 'Cart'}</span>
          {totals.count > 0 && <span key={totals.count} className="sm:hidden animate-bounceCart inline-flex font-black">{totals.count}</span>}
        </Link>
      </div>
    </header>
    {totals.count > 0 && !pathname.startsWith('/cart') && !pathname.startsWith('/checkout') && !pathname.startsWith('/admin') && (
      <Link href="/cart" key={totals.count} className="fixed bottom-[calc(5.3rem+env(safe-area-inset-bottom))] lg:hidden inset-x-3 z-40 flex items-center justify-between gap-3 bg-brand-700 text-white rounded-2xl shadow-pop px-4 py-3 animate-rise focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300" aria-label={`View cart, ${totals.count} items, ${inr(totals.total)}`}>
        <span className="flex items-center gap-2 font-extrabold text-sm"><ShoppingCart size={18} /> {totals.count} item{totals.count > 1 ? 's' : ''} added</span>
        <span className="font-black text-sm">{inr(totals.total)} · View cart →</span>
      </Link>
    )}
    <MobileTabBar />
    </>
  );
}
