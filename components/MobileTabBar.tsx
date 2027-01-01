'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Camera, Home, Package, ShoppingBag, User } from 'lucide-react';

/** Mobile bottom taskbar — floating pill bar with active pill highlight
 *  and a raised gradient centre action for AI shade-match. */
export default function MobileTabBar({ onAccount }: { onAccount?: () => void }) {
  const pathname = usePathname() || '/';
  const isActive = (href: string, prefixes: string[] = []) =>
    pathname === href || prefixes.some((p) => pathname.startsWith(p));

  const itemCls = (active: boolean) =>
    `flex items-center justify-center gap-1.5 py-2 px-1 text-[11px] font-extrabold rounded-full transition-all duration-300 active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 ${active ? 'bg-brand-700 text-white shadow-card' : 'text-neutral-500 hover:text-brand-700'}`;

  return (
    <nav aria-label="Mobile navigation" className="fixed bottom-0 inset-x-0 z-50 lg:hidden px-3" style={{ paddingBottom: 'max(0.6rem, env(safe-area-inset-bottom))' }}>
      <div className="bg-white/95 backdrop-blur-xl border border-brand-100 shadow-pop rounded-[1.9rem] px-2 py-2 grid grid-cols-5 items-center gap-1">
        <Link href="/" className={itemCls(pathname === '/')} aria-current={pathname === '/' ? 'page' : undefined}><Home size={19} /><span className="hidden xs:inline sm:inline">Home</span></Link>
        <Link href="/shop" className={itemCls(isActive('/shop', ['/product/', '/cart', '/checkout']))} aria-current={isActive('/shop') ? 'page' : undefined}><ShoppingBag size={19} /><span className="hidden xs:inline sm:inline">Shop</span></Link>
        <Link href="/ai-match" className="relative flex flex-col items-center justify-end pb-0.5 text-[10px] font-extrabold text-brand-700 active:scale-90 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-full"
          aria-label="AI lehenga shade match" aria-current={pathname === '/ai-match' ? 'page' : undefined}>
          <span className="absolute -top-7 left-1/2 -translate-x-1/2 w-[52px] h-[52px] rounded-full bg-gradient-to-br from-gold-300 via-gold-400 to-gold-600 text-brand-950 grid place-items-center shadow-pop ring-4 ring-white animate-floaty"><Camera size={22} /></span>
          <span className="mt-5">AI Match</span>
        </Link>
        <Link href="/my-orders" className={itemCls(isActive('/my-orders', ['/order/']))} aria-current={isActive('/my-orders') ? 'page' : undefined}><Package size={19} /><span className="hidden xs:inline sm:inline">Orders</span></Link>
        {onAccount ? (
          <button onClick={onAccount} className={itemCls(false)} aria-label="Open account details"><User size={19} /><span className="hidden xs:inline sm:inline">Account</span></button>
        ) : (
          <Link href="/?account=1" className={itemCls(false)} aria-label="Open account details"><User size={19} /><span className="hidden xs:inline sm:inline">Account</span></Link>
        )}
      </div>
    </nav>
  );
}
