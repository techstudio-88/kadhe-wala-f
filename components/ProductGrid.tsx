'use client';
import type { Product } from '@/data/catalog';
import ProductCard from './ProductCard';

export default function ProductGrid({ title, subtitle, products, onPersonalise, onClear, emptyAction }: {
  title: string; subtitle?: string; products: Product[];
  onPersonalise: (p: Product) => void; onClear: () => void;
  emptyAction?: React.ReactNode;
}) {
  return (
    <section id="grid" className="scroll-mt-36">
      <div className="flex items-end justify-between gap-3 mb-3">
        <div>
          <h2 className="text-lg sm:text-2xl font-extrabold text-neutral-900">{title}</h2>
          {subtitle && <p className="text-xs sm:text-sm text-neutral-500">{subtitle}</p>}
        </div>
        <span className="text-xs font-bold text-brand-700 bg-brand-50 border border-brand-100 rounded-full px-3 py-1 shrink-0">{products.length} products</span>
      </div>
      {products.length === 0 ? (
        <div className="bg-white border border-dashed border-brand-200 rounded-2xl py-14 px-6 text-center animate-rise">
          <p className="text-4xl mb-2" aria-hidden>⌘</p>
          <h3 className="font-extrabold text-lg">Nothing matched that search</h3>
          <p className="text-sm text-neutral-500 mt-1">Try “kada”, “chudi” or ask our karkhana to make it to your lehenga shade.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button onClick={onClear} className="px-4 py-2 rounded-lg bg-brand-700 text-white font-bold text-sm hover:bg-brand-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600">Clear filters</button>
            {emptyAction}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2.5 sm:gap-3.5">
          {products.map((p, i) => (
            <div key={p.id} className="animate-rise" style={{ animationDelay: `${Math.min(i, 12) * 35}ms` }}>
              <ProductCard product={p} onPersonalise={onPersonalise} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
