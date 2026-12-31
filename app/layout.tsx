import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Khanak — Kade, Kangan & Bangles in Minutes | Blinkit-Style Quick Commerce',
  description: 'Khanak is the quick-commerce store for Firozabad kade, kangan and glass chudi. Instant hyperlocal delivery, lehenga photo shade-matching in 48H, engraved bridal velvet boxes, and direct karkhana sample packs for boutiques.',
  keywords: ['kade', 'kangan', 'glass bangles', 'chudi', 'bridal bangles', 'Firozabad', 'lehenga match', 'velvet box'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
