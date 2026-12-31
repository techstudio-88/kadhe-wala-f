'use client';
import { useEffect, useState } from 'react';
import QRCodeLib from 'qrcode';

/** Generates a scannable QR (order tracking link, gift-box card message,
 *  receipt) entirely client-side via the `qrcode` package. */
export default function QRCode({ value, size = 132, label }: { value: string; size?: number; label?: string }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    let alive = true;
    QRCodeLib.toDataURL(value, { width: size * 2, margin: 1, color: { dark: '#2e0815', light: '#ffffff' } })
      .then((url) => { if (alive) setSrc(url); })
      .catch(() => { if (alive) setSrc(''); });
    return () => { alive = false; };
  }, [value, size]);

  return (
    <figure className="inline-flex flex-col items-center gap-1.5">
      <span className="bg-white p-2 rounded-2xl border border-brand-100 shadow-card inline-block animate-pop">
        {src
          ? // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={`QR code: ${label || value}`} width={size} height={size} style={{ width: size, height: size }} />
          : <span className="skeleton block" style={{ width: size, height: size }} aria-label="Generating QR code" />}
      </span>
      {label && <figcaption className="text-[11px] font-bold text-neutral-500 max-w-[170px] text-center leading-tight">{label}</figcaption>}
    </figure>
  );
}
