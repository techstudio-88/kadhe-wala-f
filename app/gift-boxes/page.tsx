'use client';
import { useMemo, useState, type CSSProperties } from 'react';
import { Gift, Heart, PenLine, QrCode, Sparkles } from 'lucide-react';
import SiteHeader from '@/components/SiteHeader';
import ProductGrid from '@/components/ProductGrid';
import PersonalizeModal from '@/components/PersonalizeModal';
import QRCode from '@/components/QRCode';
import WhatsAppFloat from '@/components/WhatsAppFloat';
import ToastViewport from '@/components/ToastViewport';
import Reveal from '@/components/Reveal';
import { IMAGE_POOL, PRODUCTS, type Product } from '@/data/catalog';
import { applyProductFlags, useStore } from '@/store/cartStore';
import { themeCssVars } from '@/lib/themes';

export default function GiftBoxesPage() {
  const pushToast = useStore((s) => s.pushToast);
  const productFlags = useStore((s) => s.productFlags);
  const [personalise, setPersonalise] = useState<Product | null>(null);
  const [bride, setBride] = useState(''); const [date, setDate] = useState('');
  const boxes = useMemo(() => applyProductFlags(PRODUCTS, productFlags).filter((p) => p.category === 'velvet' || p.personalisable), [productFlags]);
  const qrValue = `Khanak Gift Box — Bride: ${bride || 'Your Bride'}${date ? ` · Wedding: ${new Date(date + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''} · Scan to open your keepsake. Thank you for shopping with Khanak (Firozabad).`;

  return (
    <div style={themeCssVars('velvet') as CSSProperties} className="min-h-screen bg-cream">
      <SiteHeader />
      <main className="max-w-7xl mx-auto px-3 sm:px-4 py-5 pb-24">
        <Reveal>
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-950 via-brand-800 to-brand-600 text-white p-5 sm:p-8 shadow-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/velvet/02.jpg" alt="" aria-hidden className="absolute inset-0 w-full h-full object-cover opacity-30" />
            <div className="relative">
              <p className="text-[11px] font-extrabold tracking-[.2em] uppercase text-gold-300 flex items-center gap-1.5"><Gift size={13} /> Gift Boxes · Engraving Combos</p>
              <h1 className="text-3xl sm:text-4xl font-black mt-1.5 leading-tight">Ek box, uske naam ke saath.</h1>
              <p className="text-sm text-brand-100 mt-2 max-w-xl leading-relaxed">Luxury velvet boxes with gold-foil bride name & wedding date engraving — bridal trousseau, bridesmaid gifts aur family matching sets ke liye perfect keepsake.</p>
              <div className="flex flex-wrap gap-2 mt-4 text-[11px] font-bold">
                <span className="bg-white/15 rounded-full px-3 py-1.5">Engraving proof WhatsApp/SMS par</span>
                <span className="bg-white/15 rounded-full px-3 py-1.5">5 velvet colours</span>
                <span className="bg-white/15 rounded-full px-3 py-1.5">QR gift card included</span>
              </div>
            </div>
          </section>
        </Reveal>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mt-3" aria-label="Velvet box gallery">
          {IMAGE_POOL.velvet.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={src} src={src} alt={`Velvet gift box style ${i + 1}`} loading="lazy" className="w-full aspect-square object-cover rounded-2xl border border-brand-100 shadow-card hover:scale-[1.04] hover:rotate-1 transition-transform duration-300 animate-rise" style={{ animationDelay: `${i * 70}ms` }} />
          ))}
        </div>

        <div className="grid md:grid-cols-3 gap-2.5 mt-4">
          {[
            { icon: <PenLine size={17} />, t: '1 · Naam aur date chuno', s: 'Bride name, wedding date aur optional groom/family note — spelling proof checkout se pehle confirm hoti hai.' },
            { icon: <Sparkles size={17} />, t: '2 · Gold-foil engraving', s: 'Karkhana mein velvet box par gold plate lagti hai; dispatch se pehle photo proof aata hai.' },
            { icon: <QrCode size={17} />, t: '3 · QR gift card scan karo', s: 'Box ke andar chhota QR card — scan karne par naam, date aur shubhkamnayein khulti hain.' },
          ].map((x, i) => (
            <Reveal key={x.t} delay={i * 90}>
              <div className="bg-white border border-brand-100 rounded-2xl p-4 h-full hover:shadow-card hover:-translate-y-0.5 transition-all">
                <span className="w-9 h-9 rounded-full bg-brand-50 text-brand-700 grid place-items-center">{x.icon}</span>
                <p className="font-extrabold text-sm mt-2">{x.t}</p>
                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">{x.s}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <section className="mt-4 bg-white border border-brand-100 rounded-3xl p-5 shadow-card grid sm:grid-cols-[1fr_auto] gap-4 items-center">
          <div>
            <h2 className="font-black text-lg flex items-center gap-2"><Heart size={18} className="text-brand-600 fill-brand-600" /> Apna QR gift card preview banao</h2>
            <p className="text-sm text-neutral-500 mt-1">Naam aur date daalo — right side wala QR bilkul waisa hi hoga jaisa box ke andar milega. Phone se scan karke test karo!</p>
            <div className="grid sm:grid-cols-2 gap-2 mt-3">
              <input value={bride} onChange={(e) => setBride(e.target.value.slice(0, 30))} placeholder="Bride name — e.g. Ananya Sharma" aria-label="Bride name for QR preview" className="border rounded-xl px-3 py-2.5 text-sm bg-cream outline-none focus:ring-2 focus:ring-brand-600" />
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label="Wedding date for QR preview" className="border rounded-xl px-3 py-2.5 text-sm bg-cream outline-none focus:ring-2 focus:ring-brand-600" />
            </div>
          </div>
          <div className="justify-self-center"><QRCode value={qrValue} size={132} label="Scan karo — gift card khulega" /></div>
        </section>

        <div className="mt-8">
          <ProductGrid title="Velvet boxes & engravable combos" subtitle="Har combo par 'Personalise velvet box' dabao — naam, date, note aur box colour select karo." products={boxes} onPersonalise={setPersonalise} onClear={() => {}} />
        </div>
      </main>
      <PersonalizeModal product={personalise} onClose={() => setPersonalise(null)} onAdded={() => pushToast('Personalised velvet box cart mein add ho gaya 🎁')} />
      <WhatsAppFloat text="Namaste Khanak! Mujhe ek engraved velvet gift box chahiye. Bride name aur date bata raha hoon…" />
      <ToastViewport />
    </div>
  );
}
