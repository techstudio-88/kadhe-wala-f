'use client';
import { MessageCircle } from 'lucide-react';

export const KHANAK_WHATSAPP = '918859985492';
export const KHANAK_EMAIL = 'techstudio7808@gmail.com';

/** Floating WhatsApp support button — the channel Indian bridal customers
 *  actually reply on. Prefills context; sits above the cart pill so the
 *  two never collide on mobile. */
export default function WhatsAppFloat({ text = 'Namaste Khanak! Mujhe bangles ke baare mein kuch poochna hai.' }: { text?: string }) {
  const href = `https://wa.me/${KHANAK_WHATSAPP}?text=${encodeURIComponent(text)}`;
  return (
    <a href={href} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
      className="group fixed right-3.5 bottom-[6.75rem] lg:right-5 lg:bottom-6 z-40 flex items-center gap-2 bg-[#128C4B] hover:bg-[#0e7a3f] text-white rounded-full shadow-pop pl-3 pr-3.5 py-3 font-extrabold text-sm animate-rise active:scale-90 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300">
      <span className="relative">
        <MessageCircle size={22} />
        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-gold-300 border-2 border-[#128C4B] animate-pulse" aria-hidden />
      </span>
      <span className="hidden sm:inline">WhatsApp par poochho</span>
    </a>
  );
}
