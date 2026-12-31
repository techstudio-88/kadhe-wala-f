import type { Metadata, Viewport } from 'next';
import './globals.css';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://khanak.in';
const TITLE = 'Khanak — Bangles, Kade & Kangan from Firozabad | Lehenga Shade-Match';
const DESCRIPTION =
  'Buy bridal bangle sets, glass chudi, kade and kangan direct from Firozabad karkhanas. Lehenga-photo shade-matching made in 3–5 days, engraved velvet gift boxes, 7-day breakage replacement, free size exchange (2-2 to 2-10), COD up to ₹49,999 and UPI. Delivery across India in 2–4 days.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: TITLE, template: '%s | Khanak' },
  description: DESCRIPTION,
  keywords: [
    'khanak', 'bangles', 'glass bangles', 'chudi', 'kade', 'kangan', 'bridal bangle set',
    'Firozabad bangles', 'lehenga matching bangles', 'shade match bangles', 'velvet box engraving',
    'glass chudi wholesale', 'bangle manufacturer', 'sell bangles online', 'karkhana Firozabad',
  ],
  authors: [{ name: 'Khanak' }],
  creator: 'Khanak',
  publisher: 'Khanak',
  category: 'shopping',
  alternates: { canonical: '/' },
  robots: {
    index: true, follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: SITE,
    siteName: 'Khanak',
    title: TITLE,
    description: DESCRIPTION,
    images: [{ url: '/images/bridal/01.jpg', width: 900, height: 900, alt: 'Khanak bridal bangle sets handmade in Firozabad' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
    images: ['/images/bridal/01.jpg'],
  },
  manifest: '/manifest.webmanifest',
  icons: { icon: '/icon-192.png', apple: '/apple-touch-icon.png' },
};

export const viewport: Viewport = {
  themeColor: '#4a0e24',
  width: 'device-width',
  initialScale: 1,
};

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Khanak',
  url: SITE,
  logo: `${SITE}/icon-512.png`,
  description:
    'Khanak is a direct-from-karkhana bangle store from Firozabad, Uttar Pradesh — bridal sets, glass chudi, kade, kangan, custom lehenga shade-matching and engraved velvet boxes, delivered across India in 2–4 days.',
  address: { '@type': 'PostalAddress', addressLocality: 'Firozabad', addressRegion: 'Uttar Pradesh', addressCountry: 'IN' },
  areaServed: 'IN',
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Khanak',
  url: SITE,
  inLanguage: ['en-IN', 'hi', 'mr', 'bn', 'ta', 'te', 'gu', 'kn', 'pa', 'ml'],
  potentialAction: {
    '@type': 'SearchAction',
    target: { '@type': 'EntryPoint', urlTemplate: `${SITE}/shop?q={search_term_string}` },
    'query-input': 'required name=search_term_string',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
        {children}
      </body>
    </html>
  );
}
