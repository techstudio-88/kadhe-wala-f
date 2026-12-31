'use client';
import { Bike, Check, Package, Truck } from 'lucide-react';
import { TRACKING_STEPS, trackingStep, type Order } from '@/store/cartStore';

const STATUS_INDEX: Record<string, number> = {
  CONFIRMED: 0, PACKED: 1, SHIPPED: 2, DISPATCHED: 2, OUT_FOR_DELIVERY: 3, DELIVERED: 4, CANCELLED: -1,
};

/** Visual status tracker shared by the account modal, /my-orders and /order/[id].
 *  Uses the admin-set status when present, else the demo time-based step. */
export default function OrderTimeline({ order, now = Date.now(), compact = false }: { order: Order; now?: number; compact?: boolean }) {
  const adminIdx = order.status ? STATUS_INDEX[order.status.toUpperCase()] : undefined;
  const step = adminIdx !== undefined && adminIdx >= 0 ? adminIdx : trackingStep(order, now);
  const notes = [
    new Date(order.createdAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }),
    step >= 1 ? order.hub : 'Waiting for hub confirmation',
    step >= 2 ? 'Handed to courier partner · tracking on SMS' : 'Courier pickup once packed',
    step >= 3 ? 'Out for delivery today' : 'Coming up next',
    step >= 4 ? 'Delivered. Enjoy your bangles!' : order.hasCustom ? 'Made to order · arrives in 4-6 days' : `Arriving ${order.etaLabel}`,
  ];
  const icons = [<Check key="c" size={14} />, <Package key="p" size={14} />, <Truck key="t" size={14} />, <Bike key="b" size={14} />, <Check key="d" size={14} />];

  if (compact) {
    return (
      <div aria-label="Order progress">
        <div className="flex items-center gap-1">
          {TRACKING_STEPS.map((label, i) => (
            <span key={label} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i <= step ? 'bg-emerald-500' : 'bg-neutral-200'}`} />
          ))}
        </div>
        <p className="text-[11px] font-bold text-brand-800 mt-1.5">{TRACKING_STEPS[step]}</p>
      </div>
    );
  }

  return (
    <ol className="relative mt-3 space-y-4" aria-label="Order status timeline">
      {TRACKING_STEPS.map((label, i) => {
        const done = i < step, current = i === step;
        return (
          <li key={label} className="flex gap-3 relative animate-rise" style={{ animationDelay: `${i * 90}ms` }}>
            {i < TRACKING_STEPS.length - 1 && <span className={`absolute left-[13px] top-7 w-[3px] h-6 rounded transition-colors duration-700 ${i < step ? 'bg-emerald-500' : 'bg-neutral-200'}`} aria-hidden />}
            <span className={`relative z-10 w-7 h-7 rounded-full grid place-items-center shrink-0 border-2 transition-all duration-500 ${done ? 'bg-emerald-500 border-emerald-500 text-white' : current ? 'bg-brand-700 border-brand-700 text-white animate-pulse' : 'bg-white border-neutral-300 text-neutral-300'}`}>
              {done ? icons[i] : current ? icons[i] : <span className="w-2 h-2 rounded-full bg-current" />}
            </span>
            <span>
              <span className={`block text-sm font-bold ${i <= step ? 'text-neutral-900' : 'text-neutral-400'}`}>{label}</span>
              <span className="block text-[11px] text-neutral-400">{notes[i]}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
