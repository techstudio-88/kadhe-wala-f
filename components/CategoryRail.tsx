'use client';
import { LayoutGrid, Crown, CircleDot, Gem, Sparkles, Camera, Gift, Sun, PartyPopper, Heart } from 'lucide-react';
import { CATEGORIES, poolFor } from '@/data/catalog';
import { useStore } from '@/store/cartStore';
import { t, type Key } from '@/lib/i18n';

const ICONS: Record<string, React.ReactNode> = {
  all: <LayoutGrid size={19} />, bridal: <Crown size={19} />, kade: <CircleDot size={19} />,
  kangan: <Gem size={19} />, glass: <Sparkles size={19} />, custom: <Camera size={19} />,
  velvet: <Gift size={19} />, daily: <Sun size={19} />, festive: <PartyPopper size={19} />, gifting: <Heart size={19} />,
};

export default function CategoryRail({ onOpenShade }: { onOpenShade: () => void }) {
  const category = useStore((s) => s.category);
  const lang = useStore((s) => s.lang);
  const setCategory = useStore((s) => s.setCategory);
  const setMode = useStore((s) => s.setMode);
  return (
    <nav aria-label="Categories" className="sticky top-[104px] sm:top-[64px] z-30 bg-white/95 backdrop-blur border-b border-brand-100 shadow-[0_2px_10px_rgba(46,8,21,.04)]">
      <div className="max-w-7xl mx-auto px-2 sm:px-3 flex gap-0.5 sm:gap-1 overflow-x-auto no-scrollbar py-1.5 sm:py-2" role="tablist">
        {CATEGORIES.map((c) => {
          const active = category === c.id;
          return (
            <button key={c.id} role="tab" aria-selected={active} onClick={() => {
              setCategory(c.id);
              if (c.id === 'custom') onOpenShade();
              else setMode('instant');
              document.getElementById('grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }} className="relative flex flex-col items-center gap-1 min-w-[62px] sm:min-w-[84px] px-2 sm:px-3 py-1.5 sm:py-2 rounded-xl hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
              <span className={`relative w-9 h-9 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 transition-all duration-300 shrink-0 ${active ? 'border-brand-600 scale-110 shadow-card animate-pop' : 'border-brand-100 hover:scale-105'}`}>
                {c.id === 'all' ? <span className={`w-full h-full grid place-items-center ${active ? 'bg-brand-700 text-gold-200' : 'bg-cream text-brand-700'}`}>{ICONS.all}</span> : (<>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={poolFor(c.id)[0]} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" /></>)}
              </span>
              {c.id === 'custom' ? (<><span className={`sm:hidden text-[10px] leading-tight font-semibold text-center transition-colors ${active ? 'text-brand-800' : 'text-neutral-600'}`}>Lehenga Match</span><span className={`hidden sm:block text-[11px] leading-tight font-semibold text-center transition-colors ${active ? 'text-brand-800' : 'text-neutral-600'}`}>{t(lang, `cat_${c.id}` as Key)}</span></>) : (<span className={`text-[10px] sm:text-[11px] leading-tight font-semibold text-center transition-colors ${active ? 'text-brand-800' : 'text-neutral-600'}`}>{t(lang, `cat_${c.id}` as Key)}</span>)}
              {active && <span className="absolute -bottom-[9px] left-3 right-3 h-[3px] rounded-full bg-gold-400" aria-hidden />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
