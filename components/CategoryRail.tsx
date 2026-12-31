'use client';
import { LayoutGrid, Crown, CircleDot, Gem, Sparkles, Camera, Gift, Sun, PartyPopper, Heart } from 'lucide-react';
import { CATEGORIES } from '@/data/catalog';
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
      <div className="max-w-7xl mx-auto px-3 flex gap-1 overflow-x-auto no-scrollbar py-2" role="tablist">
        {CATEGORIES.map((c) => {
          const active = category === c.id;
          return (
            <button key={c.id} role="tab" aria-selected={active} onClick={() => {
              setCategory(c.id);
              if (c.id === 'custom') onOpenShade();
              else setMode('instant');
              document.getElementById('grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }} className="relative flex flex-col items-center gap-1 min-w-[76px] px-3 py-1.5 rounded-xl hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">
              <span className={`w-11 h-11 rounded-full grid place-items-center border transition-all duration-300 ${active ? 'bg-brand-700 text-gold-200 border-brand-700 scale-110 shadow-card animate-pop' : 'bg-cream text-brand-700 border-brand-100 hover:scale-105'}`}>{ICONS[c.id]}</span>
              <span className={`text-[11px] leading-tight font-semibold text-center transition-colors ${active ? 'text-brand-800' : 'text-neutral-600'}`}>{t(lang, `cat_${c.id}` as Key)}</span>
              {active && <span className="absolute -bottom-[9px] left-3 right-3 h-[3px] rounded-full bg-gold-400" aria-hidden />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
