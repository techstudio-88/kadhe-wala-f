'use client';
import { useEffect, useRef, useState } from 'react';
import { Camera, Check, Crown, Gem, ImagePlus, Loader2, Sparkles, Upload, X } from 'lucide-react';
import { PRODUCTS, SIZES, type BangleSize, type Product } from '@/data/catalog';
import { useStore } from '@/store/cartStore';
import { describeColor, inr, rgbCss, shade, toHex } from '@/lib/format';
import { primeMedia } from '@/lib/geo';
import BangleArt from './BangleArt';

interface Swatch { rgb: [number, number, number]; name: string; share: number }
export const FINISHES = [
  { id: 'matte', label: 'Matte Gold', note: 'Soft brushed-gold sheen', delta: 0 },
  { id: 'antique', label: 'Antique Oxidised', note: 'Vintage temple oxidised', delta: 100 },
  { id: 'glass-lac', label: 'Glass / Lac', note: 'Classic glass-lac shine', delta: 50 },
] as const;

function thumbFromImage(img: HTMLImageElement): string {
  const S = 160; const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d'); if (!ctx) return '';
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, S, S);
  return c.toDataURL('image/jpeg', 0.72);
}
function thumbFromRgb(rgb: [number, number, number]): string {
  const S = 160; const c = document.createElement('canvas'); c.width = S; c.height = S;
  const ctx = c.getContext('2d'); if (!ctx) return '';
  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, rgbCss(...rgb)); g.addColorStop(1, rgbCss(...shade(rgb, 0.55)));
  ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
  ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 7;
  [48, 70, 92].forEach((r) => { ctx.beginPath(); ctx.arc(S / 2, S / 2, r * 0.62, 0, Math.PI * 2); ctx.stroke(); });
  return c.toDataURL('image/jpeg', 0.72);
}

const STYLES = [
  { id: 'glass', label: 'Glass Chudi Set', price: 899, icon: <Sparkles size={18} />, note: '12–24 pcs' },
  { id: 'kada', label: 'Kada Pair Match', price: 1299, icon: <Crown size={18} />, note: '2 kade' },
  { id: 'kangan', label: 'Kangan Set', price: 1499, icon: <Gem size={18} />, note: '4 kangan' },
  { id: 'bridal', label: 'Full Bridal Combo', price: 2999, icon: <Crown size={18} />, note: '27 pcs + box option' },
] as const;

function extractColors(img: HTMLImageElement): Swatch[] {
  const size = 72;
  const canvas = document.createElement('canvas'); canvas.width = size; canvas.height = size;
  const ctx = canvas.getContext('2d'); if (!ctx) return [];
  ctx.drawImage(img, 0, 0, size, size);
  const data = ctx.getImageData(0, 0, size, size).data;
  const buckets = new Map<string, { rgb: [number, number, number]; n: number }>();
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
    if (a < 200) continue;
    const key = [r >> 5, g >> 5, b >> 5].join(',');
    const cur = buckets.get(key);
    if (cur) { cur.n++; cur.rgb = [Math.round((cur.rgb[0] * (cur.n - 1) + r) / cur.n), Math.round((cur.rgb[1] * (cur.n - 1) + g) / cur.n), Math.round((cur.rgb[2] * (cur.n - 1) + b) / cur.n)]; }
    else buckets.set(key, { rgb: [r, g, b], n: 1 });
  }
  const total = [...buckets.values()].reduce((a, v) => a + v.n, 0) || 1;
  return [...buckets.values()].sort((a, b) => b.n - a.n).slice(0, 5).map((v) => ({ rgb: v.rgb, name: describeColor(...v.rgb), share: Math.round((v.n / total) * 100) }));
}

const SAMPLES: { label: string; rgb: [number, number, number] }[] = [
  { label: 'Maroon lehenga', rgb: [126, 26, 58] },
  { label: 'Emerald outfit', rgb: [20, 83, 45] },
  { label: 'Pastel pink dupatta', rgb: [232, 167, 189] },
  { label: 'Royal blue saree', rgb: [30, 58, 138] },
];

export default function ShadeMatchModal({ open, onClose, onAdded }: { open: boolean; onClose: () => void; onAdded: () => void }) {
  const addItem = useStore((s) => s.addItem);
  const profile = useStore((s) => s.profile); const appUser = useStore((s) => s.user);
  const defaultSize = useStore((s) => s.defaultSize);
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [swatches, setSwatches] = useState<Swatch[]>([]);
  const [picked, setPicked] = useState<Swatch | null>(null);
  const [style, setStyle] = useState<(typeof STYLES)[number]>(STYLES[3]);
  const [finish, setFinish] = useState<(typeof FINISHES)[number]>(FINISHES[0]);
  const [thumb, setThumb] = useState('');
  const [size, setSize] = useState<BangleSize>(defaultSize);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [added, setAdded] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (open) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const analyze = (rgb: [number, number, number], label: string) => {
    const s: Swatch = { rgb, name: describeColor(...rgb), share: 100 };
    setSwatches([s]); setPicked(s); setFileName(label); setSuggestions([]); setThumb(thumbFromRgb(rgb));
  };

  const onFile = (file: File | undefined) => {
    // Camera/gallery permission is asked at use-time, not upfront.
    void primeMedia('video').catch(() => {});
    if (!file || !file.type.startsWith('image/')) return;
    const url = URL.createObjectURL(file);
    setPreview(url); setFileName(file.name); setBusy(true); setSuggestions([]);
    const img = new Image();
    img.onload = () => {
      const colors = extractColors(img);
      setSwatches(colors); setPicked(colors[0] || null); setBusy(false);
      try { setThumb(thumbFromImage(img)); } catch { /* thumb is best-effort */ }
    };
    img.onerror = () => setBusy(false);
    img.src = url;
  };

  const findMatches = async () => {
    if (!picked) return;
    setBusy(true);
    try {
      const res = await fetch('/api/shade-match', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ rgb: picked.rgb, style: style.id, size }),
      });
      const data = await res.json();
      setSuggestions(data.suggestions || []);
    } catch {
      setSuggestions(PRODUCTS.filter((p) => p.category === style.id || p.category === 'bridal').slice(0, 4));
    }
    setBusy(false);
  };

  const addCustom = () => {
    if (!picked) return;
    const price = style.price + finish.delta;
    // Persist the match request (Supabase when configured, else server book)
    // so the admin panel can review/proof it before the karkhana makes it.
    void fetch('/api/match-requests', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        customerName: appUser?.name || profile.name || '', email: appUser?.email || '', phone: profile.phone || '',
        shadeName: picked.name, shadeCss: rgbCss(...picked.rgb), style: style.label, finish: finish.label, size,
      }),
    }).catch(() => {});
    addItem({
      productId: 'custom-' + style.id, name: `${picked.name} ${style.label} — Lehenga Matched`,
      pack: `Custom made-to-shade · ${style.note}`, price, mrp: Math.round(price * 1.6),
      size, etaLabel: 'MADE IN 3-5 DAYS', instant: false, art: style.id === 'kada' ? 'kada' : style.id === 'kangan' ? 'kangan' : style.id === 'glass' ? 'glass' : 'bridal',
      colors: [toHex(picked.rgb), '#ddb458', toHex(shade(picked.rgb, 1.25))],
      custom: { shadeName: picked.name, shadeCss: rgbCss(...picked.rgb), style: style.label, finish: finish.label, photoThumb: thumb || undefined },
    });
    setAdded(true); setTimeout(() => { setAdded(false); onClose(); onAdded(); }, 850);
  };

  return (
    <div className="fixed inset-0 z-[65] bg-black/55 grid place-items-end sm:place-items-center sm:p-4 animate-fadein" role="dialog" aria-modal="true" aria-label="Lehenga shade match" onClick={onClose}>
      <div className="bg-cream w-full sm:max-w-2xl max-h-[94vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl animate-rise" onClick={(e) => e.stopPropagation()}>
        <header className="sticky top-0 bg-brand-900 text-white px-5 py-4 flex items-start gap-3 rounded-t-3xl z-10">
          <span className="w-11 h-11 rounded-2xl bg-gold-400 text-brand-950 grid place-items-center shrink-0"><Camera size={22} /></span>
          <div className="flex-1">
            <h2 className="font-extrabold text-lg leading-tight">Lehenga Shade Match</h2>
            <p className="text-xs text-brand-200">Upload your outfit photo — we extract its real shades and craft matching bangles at the Firozabad karkhana in 3-5 days.</p>
          </div>
          <button onClick={onClose} aria-label="Close shade match" className="p-2 rounded-full hover:bg-white/10"><X size={20} /></button>
        </header>

        <div className="p-4 sm:p-5 space-y-4">
          <div
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files?.[0]); }}
            className={`rounded-2xl border-2 border-dashed p-4 text-center transition ${drag ? 'border-brand-600 bg-brand-50' : 'border-brand-200 bg-white'}`}>
            {preview ? (
              <div className="flex flex-col sm:flex-row items-center gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Your uploaded outfit" className="w-36 h-36 object-cover rounded-2xl shadow-card" />
                <div className="text-left">
                  <p className="font-bold text-sm flex items-center gap-1.5"><Check size={15} className="text-emerald-600" /> {fileName}</p>
                  <p className="text-xs text-neutral-500 mt-1">{busy ? 'Reading colours from your photo…' : 'Photo ready. Pick the shade we should match below — or re-upload a closer crop of the fabric.'}</p>
                  <button onClick={() => fileRef.current?.click()} className="mt-2.5 px-3.5 py-2 rounded-lg border-2 border-brand-600 text-brand-700 text-xs font-extrabold hover:bg-brand-700 hover:text-white">Change photo</button>
                </div>
              </div>
            ) : (
              <>
                <Upload size={30} className="mx-auto text-brand-400" />
                <p className="font-bold mt-2 text-sm">Drop your lehenga / dupatta photo here</p>
                <p className="text-xs text-neutral-500">or</p>
                <button onClick={() => fileRef.current?.click()} className="mt-1 px-4 py-2.5 rounded-xl bg-brand-700 text-white text-sm font-bold hover:bg-brand-800 inline-flex items-center gap-2"><ImagePlus size={16} /> Upload outfit photo</button>
                <p className="text-[11px] text-neutral-400 mt-2">Your photo never leaves this device — colours are read locally in your browser.</p>
              </>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" aria-label="Upload lehenga photo" onChange={(e) => onFile(e.target.files?.[0])} />
          </div>

          <div>
            <p className="text-xs font-extrabold tracking-wide text-neutral-500 uppercase mb-1.5">No photo handy? Try a sample outfit</p>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLES.map((s) => (
                <button key={s.label} onClick={() => { setPreview(null); analyze(s.rgb, s.label); }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-xs font-bold ${picked && picked.name === describeColor(...s.rgb) && !preview ? 'border-brand-600 bg-brand-50 text-brand-800' : 'border-neutral-200 bg-white text-neutral-600 hover:border-brand-300'}`}>
                  <span className="w-3.5 h-3.5 rounded-full border border-black/10" style={{ background: rgbCss(...s.rgb) }} />{s.label}
                </button>
              ))}
            </div>
          </div>

          {busy && <p className="text-sm font-semibold text-brand-700 flex items-center gap-2"><Loader2 size={16} className="animate-spin" /> Analysing shades…</p>}

          {swatches.length > 0 && (
            <div className="animate-rise">
              <p className="text-sm font-extrabold mb-2">Matched shades from your outfit</p>
              <div className="flex flex-wrap gap-2">
                {swatches.map((s) => {
                  const active = picked?.rgb.join() === s.rgb.join();
                  return (
                    <button key={s.rgb.join() + s.name} onClick={() => setPicked(s)} aria-pressed={active}
                      className={`flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border-2 bg-white text-left ${active ? 'border-brand-600 shadow-card' : 'border-neutral-200 hover:border-brand-300'}`}>
                      <span className="w-8 h-8 rounded-full border border-black/10 grid place-items-center text-white" style={{ background: rgbCss(...s.rgb) }}>{active && <Check size={15} />}</span>
                      <span><span className="block text-xs font-extrabold leading-tight">{s.name}</span><span className="block text-[10px] text-neutral-400">{rgbCss(...s.rgb)} · {s.share}% of photo</span></span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div>
            <p className="text-sm font-extrabold mb-2">1 · Pick your style</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {STYLES.map((s) => (
                <button key={s.id} onClick={() => setStyle(s)} aria-pressed={style.id === s.id}
                  className={`p-3 rounded-2xl border-2 text-left bg-white ${style.id === s.id ? 'border-brand-600 shadow-card' : 'border-neutral-200 hover:border-brand-300'}`}>
                  <span className={style.id === s.id ? 'text-brand-700' : 'text-neutral-400'}>{s.icon}</span>
                  <span className="block text-xs font-extrabold mt-1.5 leading-tight">{s.label}</span>
                  <span className="block text-[11px] text-neutral-400">{s.note}</span>
                  <span className="block text-sm font-extrabold mt-1">{inr(s.price)}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-extrabold mb-2">2 · Wrist size</p>
            <div className="flex flex-wrap gap-1.5">
              {SIZES.map((s) => (
                <button key={s} onClick={() => setSize(s)} aria-pressed={size === s}
                  className={`px-3.5 py-2 rounded-xl border-2 text-sm font-extrabold ${size === s ? 'bg-brand-700 text-white border-brand-700' : 'bg-white border-neutral-200 hover:border-brand-300'}`}>{s}</button>
              ))}
            </div>
            <p className="text-[11px] text-neutral-400 mt-1.5">Not sure? Most brides wear 2-4 / 2-6. Free size exchange on custom orders.</p>
          </div>

          <div>
            <p className="text-sm font-extrabold mb-2">3 · Pick the finish</p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {FINISHES.map((f) => (
                <button key={f.id} onClick={() => setFinish(f)} aria-pressed={finish.id === f.id}
                  className={`p-3 rounded-2xl border-2 text-left bg-white transition-all active:scale-95 ${finish.id === f.id ? 'border-brand-600 shadow-card' : 'border-neutral-200 hover:border-brand-300'}`}>
                  <span className="block text-xs font-extrabold leading-tight">{f.label}</span>
                  <span className="block text-[11px] text-neutral-400 mt-0.5">{f.note}</span>
                  <span className="block text-xs font-bold text-brand-700 mt-1">{f.delta ? `+${inr(f.delta)}` : 'Included'}</span>
                </button>
              ))}
            </div>
          </div>

          {picked && (
            <div className="bg-white border border-brand-100 rounded-2xl p-3 flex items-center gap-3 animate-rise">
              <div className="w-16 h-16 rounded-xl shrink-0 overflow-hidden" style={{ background: rgbCss(...shade(picked.rgb, 1.2)) + '44' }}>
                <BangleArt colors={[toHex(picked.rgb), '#ddb458', toHex(shade(picked.rgb, 1.3))]} art={style.id === 'kada' ? 'kada' : style.id === 'glass' ? 'glass' : style.id === 'kangan' ? 'kangan' : 'bridal'} className="w-full h-full p-1" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-extrabold truncate">{picked.name} {style.label}</p>
                <p className="text-xs text-neutral-500">Size {size} · {finish.label} finish · Made in 3-5 days · {inr(style.price + finish.delta)} <s>{inr(Math.round((style.price + finish.delta) * 1.6))}</s></p>
              </div>
              <button onClick={findMatches} disabled={busy} className="text-xs font-extrabold text-brand-700 border-2 border-brand-600 rounded-lg px-3 py-2 hover:bg-brand-50 disabled:opacity-50 shrink-0">Find close matches</button>
            </div>
          )}

          {suggestions.length > 0 && (
            <div className="animate-rise">
              <p className="text-sm font-extrabold mb-2">Closest ready-to-ship matches</p>
              <div className="grid grid-cols-2 gap-2">
                {suggestions.map((p) => (
                  <div key={p.id} className="bg-white border border-brand-100 rounded-2xl p-2 flex items-center gap-2">
                    <span className="w-12 h-12 rounded-lg shrink-0 overflow-hidden bg-cream"><BangleArt colors={p.colors} art={p.art} className="w-full h-full" /></span>
                    <span className="flex-1 min-w-0"><span className="block text-xs font-bold leading-tight line-clamp-2">{p.name}</span><span className="text-xs font-extrabold text-brand-700">{inr(p.price)}</span> <span className="text-[10px] text-neutral-400">{p.etaLabel}</span></span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button onClick={addCustom} disabled={!picked || added}
            className="w-full py-3.5 rounded-xl bg-brand-700 hover:bg-brand-800 disabled:opacity-40 text-white font-extrabold focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
            {added ? 'Added to cart ✓' : picked ? `Add my ${picked.name} matched set · ${finish.label} · ${inr(style.price + finish.delta)}` : 'Upload a photo or pick a sample shade first'}
          </button>
        </div>
      </div>
    </div>
  );
}
