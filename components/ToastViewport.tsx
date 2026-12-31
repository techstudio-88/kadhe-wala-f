'use client';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useStore } from '@/store/cartStore';

/** Stacked toast notifications (top-centre, mobile-safe). Driven by the
 *  store's pushToast() so any page/component can fire one. */
export default function ToastViewport() {
  const toasts = useStore((s) => s.toasts);
  const dismiss = useStore((s) => s.dismissToast);
  if (!toasts.length) return null;
  const icon = (k: string) => k === 'err' ? <AlertTriangle size={17} /> : k === 'info' ? <Info size={17} /> : <CheckCircle2 size={17} />;
  const cls = (k: string) => k === 'err' ? 'bg-red-600' : k === 'info' ? 'bg-brand-900' : 'bg-emerald-700';
  return (
    <div className="fixed top-3 inset-x-3 sm:inset-x-auto sm:right-5 sm:top-5 z-[95] flex flex-col items-center sm:items-end gap-2 pointer-events-none" aria-live="polite">
      {toasts.map((x) => (
        <div key={x.id} role="status" className={`pointer-events-auto ${cls(x.kind)} text-white text-sm font-bold pl-3.5 pr-2 py-3 rounded-2xl shadow-pop flex items-center gap-2.5 max-w-[94vw] sm:max-w-sm animate-rise`}>
          {icon(x.kind)}
          <span className="leading-snug">{x.msg}</span>
          <button onClick={() => dismiss(x.id)} aria-label="Dismiss notification" className="p-1 rounded-full hover:bg-white/20 shrink-0"><X size={15} /></button>
        </div>
      ))}
    </div>
  );
}
