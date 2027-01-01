/** Khanak brand mark — a designer "K" built from bangle rings:
 *  double gold ring, K stem + arms ending in gold bangle dots.
 *  `tone="light"` (white K) for dark backgrounds, `tone="brand"` on light. */
export default function LogoMark({ size = 36, tone = 'light', className = '' }: { size?: number; tone?: 'light' | 'brand'; className?: string }) {
  const kStroke = tone === 'light' ? '#ffffff' : '#7e1a3a';
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} role="img" aria-label="Khanak logo">
      <circle cx="32" cy="32" r="28.5" stroke="#ddb458" strokeWidth="3" />
      <circle cx="32" cy="32" r="23.5" stroke={kStroke} strokeOpacity="0.45" strokeWidth="1.4" />
      <path d="M25 17 V47" stroke={kStroke} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M41 17 L26.5 31.5" stroke={kStroke} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M29.5 34 L42 47" stroke={kStroke} strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="41" cy="17" r="3" fill="#ddb458" />
      <circle cx="42" cy="47" r="3" fill="#ddb458" />
      <circle cx="26.5" cy="31.5" r="2.6" fill="#ddb458" />
    </svg>
  );
}
