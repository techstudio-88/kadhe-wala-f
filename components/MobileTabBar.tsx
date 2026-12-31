'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Camera, Home, Package, ShoppingBag, User } from 'lucide-react';

/** Mobile bottom taskbar — Blinkit-style thumb navigation with a raised
 *  centre action for the AI lehenga shade-match flow. */
export default function MobileTabBar({ onAccount }: { onAccount?: () => void }) {
  const pathname = usePathname() || '/';
  const isActive = (href: string, prefixes: string[] = []) =>
    pathname === href || prefixes.some((p) => pathname.startsWith(p));
  const item = (active: boolean) =>
    `flex flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] font-extrabold transition active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 rounded-lg ${active ? 'text-gold-300' : 'text-brand-100/75 hover:text-white'}`;

  return (
    <nav aria-label="Mobile navigation" className="fixed bottom-0 inset-x-0 z-50 lg:hidden bg-brand-950/95 backdrop-blur border-t border-gold-400/25 shadow-[0_-6px_24px_rgba(0,0,0,.35)]" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="grid grid-cols-5 h-16 px-1">
        <Link href="/" className={item(pathname === '/')} aria-current={pathname === '/' ? 'page' : undefined}><Home size={21} />Home</Link>
        <Link href="/shop" className={item(isActive('/shop', ['/product/', '/cart', '/checkout']))} aria-current={isActive('/shop') ? 'page' : undefined}><ShoppingBag size={21} />Shop</Link>
        <Link href="/ai-match" className="relative flex flex-col items-center justify-end pb-1.5 text-[10px] font-extrabold text-brand-100/75 active:scale-90 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 rounded-lg" aria-label="AI lehenga shade match">
          <span className="absolute -top-4 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-gradient-to-br from-gold-300 to-gold-500 text-brand-950 grid place-items-center shadow-pop border-4 border-brand-950 animate-floaty"><Camera size={21} /></span>
          AI Match
        </Link>
        <Link href="/my-orders" className={item(isActive('/my-orders', ['/order/']))} aria-current={isActive('/my-orders') ? 'page' : undefined}><Package size={21} />Orders</Link>
        {onAccount ? (
          <button onClick={onAccount} className={item(false)} aria-label="Open account"><User size={21} />Account</button>
        ) : (
          <Link href="/?account=1" className={item(false)} aria-label="Open account"><User size={21} />Account</Link>
        )}
      </div>
    </nav>
  );
}
