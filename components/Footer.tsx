import Link from 'next/link';
import { Mail, MessageCircle, ShieldCheck } from 'lucide-react';
import { KHANAK_EMAIL, KHANAK_WHATSAPP } from '@/components/WhatsAppFloat';

const waDisplay = '+91 88599 85492';

/** Shared storefront footer — contact, quick links and trust lines. */
export default function Footer() {
  return (
    <footer className="mt-10 bg-brand-950 text-white" aria-label="Khanak footer">
      <div className="max-w-7xl mx-auto px-4 py-8 grid gap-6 sm:grid-cols-3">
        <div>
          <p className="font-black text-xl">khanak<span className="text-gold-400">.</span></p>
          <p className="text-xs text-brand-100/70 leading-relaxed mt-2">
            Firozabad karkhana direct bangle store — bridal sets, glass chudi, kade-kangan,
            lehenga shade-matching aur engraved velvet boxes, pure Bharat mein delivery.
          </p>
          <p className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-300 mt-3">
            <ShieldCheck size={13} /> Glass/lac breakage par 7-day replacement · Free size exchange (2-2 → 2-10)
          </p>
        </div>
        <nav aria-label="Quick links">
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-gold-300">Shop</p>
          <ul className="mt-2.5 space-y-1.5 text-sm font-semibold">
            <li><Link className="hover:text-gold-300 transition" href="/shop">Saree bangles &amp; sets</Link></li>
            <li><Link className="hover:text-gold-300 transition" href="/shop?cat=custom">Lehenga-match custom</Link></li>
            <li><Link className="hover:text-gold-300 transition" href="/gift-boxes">Velvet gift boxes</Link></li>
            <li><Link className="hover:text-gold-300 transition" href="/ai-match">Photo shade-match</Link></li>
            <li><Link className="hover:text-gold-300 transition" href="/my-orders">Track my order</Link></li>
          </ul>
        </nav>
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-wider text-gold-300">Humse baat karo</p>
          <p className="text-xs text-brand-100/70 mt-2.5 leading-relaxed">Subah 9 — raat 9, har din. Order, size, breakage ya bulk sourcing — WhatsApp par turant jawab.</p>
          <div className="flex flex-wrap gap-2 mt-3">
            <a href={`https://wa.me/${KHANAK_WHATSAPP}?text=${encodeURIComponent('Namaste Khanak! Mujhe bangles ke baare mein kuch poochna hai.')}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#128C4B] text-white text-xs font-extrabold hover:bg-[#0e7a3f] active:scale-95 transition">
              <MessageCircle size={14} /> WhatsApp {waDisplay}
            </a>
            <a href={`mailto:${KHANAK_EMAIL}`} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/30 text-xs font-extrabold hover:bg-white/10 active:scale-95 transition">
              <Mail size={14} /> {KHANAK_EMAIL}
            </a>
          </div>
          <p className="mt-4">
            <Link href="/sell" className="text-sm font-extrabold text-gold-300 underline underline-offset-4 hover:text-gold-200">Dukandar / Karkhana ho? Khanak par becho →</Link>
          </p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="max-w-7xl mx-auto px-4 py-3.5 text-[11px] text-brand-100/50 flex flex-wrap gap-x-4 gap-y-1">
          <span>© {new Date().getFullYear()} Khanak · Firozabad, Uttar Pradesh</span>
          <span>Made in Bharat</span>
          <span>COD available · Free delivery ₹499+ par</span>
        </p>
      </div>
    </footer>
  );
}
