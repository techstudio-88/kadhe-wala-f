'use client';
import { useEffect, useState } from 'react';
import { Gift, X } from 'lucide-react';
import { ENGRAVING_FEE, SIZES, type BangleSize, type Product } from '@/data/catalog';
import { useStore } from '@/store/cartStore';
import { inr } from '@/lib/format';
import BangleArt from './BangleArt';

const BOX_COLORS = [
  { name: 'Bridal Maroon', css: '#64162f' }, { name: 'Emerald', css: '#14532d' },
  { name: 'Royal Blue', css: '#1e3a8a' }, { name: 'Wine', css: '#581c3f' }, { name: 'Blush', css: '#bc3358' },
];

export default function PersonalizeModal({ product, onClose, onAdded }: { product: Product | null; onClose: () => void; onAdded: () => void }) {
  const addItem = useStore((s) => s.addItem);
  const defaultSize = useStore((s) => s.defaultSize);
  const profile = useStore((s) => s.profile);
  const [bride, setBride] = useState(''); const [note, setNote] = useState(''); const [date, setDate] = useState('');
  const [box, setBox] = useState(BOX_COLORS[0]); const [size, setSize] = useState<BangleSize>(defaultSize);
  const [err, setErr] = useState(''); const [done, setDone] = useState(false);

  useEffect(() => {
    if (product) { setBride(''); setNote(''); setDate(''); setBox(BOX_COLORS[0]); setSize(defaultSize); setErr(''); setDone(false); }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [product, onClose, defaultSize]);

  if (!product) return null;
  const previewName = bride.trim() || profile.name.split(' ')[0] || 'Your Bride';

  const add = () => {
    if (bride.trim().length < 2) return setErr('Please enter the bride’s name for the engraving plate.');
    addItem({
      productId: product.id, name: product.name,
      pack: product.pack + ' · Velvet box engraved', price: product.price, mrp: product.mrp,
      size, etaLabel: product.instant ? product.etaLabel : 'CUSTOM 48H', instant: product.instant,
      art: product.art, colors: product.colors,
      personalisation: { brideName: bride.trim(), groomNote: note.trim() || undefined, weddingDate: date || undefined, boxColor: box.name },
    });
    setDone(true); setTimeout(() => { onClose(); onAdded(); }, 850);
  };

  return (
    <div className="fixed inset-0 z-[65] bg-black/55 grid place-items-end sm:place-items-center sm:p-4 animate-fadein" role="dialog" aria-modal="true" aria-label="Personalise velvet box" onClick={onClose}>
      <div className="bg-cream w-full sm:max-w-lg max-h-[94vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl animate-rise" onClick={(e) => e.stopPropagation()}>
        <header className="px-5 py-4 flex items-start gap-3">
          <span className="w-11 h-11 rounded-2xl bg-gold-400 text-brand-950 grid place-items-center shrink-0"><Gift size={22} /></span>
          <div className="flex-1">
            <h2 className="font-extrabold text-lg leading-tight">Luxury Velvet Box</h2>
            <p className="text-xs text-neutral-500">Gold-foil engraving plate with bride name & wedding date · +{inr(ENGRAVING_FEE)}</p>
          </div>
          <button onClick={onClose} aria-label="Close personalisation" className="p-2 rounded-full hover:bg-neutral-100"><X size={20} /></button>
        </header>

        <div className="px-5 pb-5 space-y-4">
          <div className="flex gap-3 items-center bg-white border border-brand-100 rounded-2xl p-3">
            <span className="w-16 h-16 rounded-xl overflow-hidden shrink-0" style={{ background: box.css + '22' }}>
              <BangleArt colors={[box.css, '#ddb458', '#f6c3cf']} art="box" className="w-full h-full p-1" />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-extrabold leading-tight">{product.name}</p>
              <p className="text-xs text-neutral-500">{inr(product.price)} + {inr(ENGRAVING_FEE)} engraving · {product.etaLabel}</p>
              <p className="text-xs font-bold text-gold-700 truncate mt-0.5">Plate preview: “{previewName}”{date ? ' · ' + new Date(date + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="bride" className="text-xs font-extrabold text-neutral-600">BRIDE NAME *</label>
              <input id="bride" value={bride} onChange={(e) => setBride(e.target.value.slice(0, 30))} placeholder="e.g. Ananya Sharma" className="mt-1 w-full border rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-brand-600" />
            </div>
            <div>
              <label htmlFor="wdate" className="text-xs font-extrabold text-neutral-600">WEDDING DATE</label>
              <input id="wdate" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 w-full border rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-brand-600" />
            </div>
          </div>
          <div>
            <label htmlFor="note" className="text-xs font-extrabold text-neutral-600">GROOM / FAMILY NOTE (OPTIONAL, ON CARD)</label>
            <textarea id="note" value={note} onChange={(e) => setNote(e.target.value.slice(0, 90))} rows={2} placeholder="e.g. With love, Aarav & family — sada suhagan bho!" className="mt-1 w-full border rounded-xl px-3 py-2.5 text-sm bg-white outline-none focus:ring-2 focus:ring-brand-600 resize-none" />
          </div>
          <div>
            <p className="text-xs font-extrabold text-neutral-600 mb-1.5">VELVET BOX COLOUR</p>
            <div className="flex flex-wrap gap-2">
              {BOX_COLORS.map((b) => (
                <button key={b.name} onClick={() => setBox(b)} aria-pressed={box.name === b.name} className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border-2 bg-white text-xs font-bold ${box.name === b.name ? 'border-brand-600 text-brand-800' : 'border-neutral-200 text-neutral-600'}`}>
                  <span className="w-4 h-4 rounded-full border border-black/10" style={{ background: b.css }} />{b.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-extrabold text-neutral-600 mb-1.5">BANGLE SIZE</p>
            <div className="flex flex-wrap gap-1.5">
              {SIZES.map((s) => <button key={s} onClick={() => setSize(s)} aria-pressed={size === s} className={`px-3.5 py-2 rounded-xl border-2 text-sm font-extrabold ${size === s ? 'bg-brand-700 text-white border-brand-700' : 'bg-white border-neutral-200'}`}>{s}</button>)}
            </div>
          </div>
          {err && <p className="text-xs font-bold text-red-600" role="alert">{err}</p>}
          <button onClick={add} disabled={done} className="w-full py-3.5 rounded-xl bg-brand-700 hover:bg-brand-800 disabled:opacity-60 text-white font-extrabold focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
            {done ? 'Added with engraving ✓' : `Add personalised · ${inr(product.price)} + ${inr(ENGRAVING_FEE)}`}
          </button>
          <p className="text-[11px] text-center text-neutral-400">Engraving is proofed on WhatsApp/SMS before dispatch for custom boxes.</p>
        </div>
      </div>
    </div>
  );
}
