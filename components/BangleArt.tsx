import { useId } from 'react';
import type { ArtKind } from '@/data/catalog';

/** Zero-broken-image product rendering: crafted SVG bangle art per product.
 *  Uses the product's own shade trio (not a UI palette). */
export default function BangleArt({ colors, art, className = '' }: { colors: [string, string, string]; art: ArtKind | string; className?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const [c1, c2, c3] = colors;
  const sheen = 'rgba(255,255,255,.55)';
  const common = (
    <>
      <defs>
        <linearGradient id={'g' + uid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c3} /><stop offset="45%" stopColor={c1} /><stop offset="100%" stopColor={c2} />
        </linearGradient>
        <radialGradient id={'s' + uid} cx=".35" cy=".3" r=".9">
          <stop offset="0%" stopColor="#ffffff" stopOpacity=".35" /><stop offset="60%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="200" fill={`url(#s${uid})`} />
    </>
  );
  const ring = (cx: number, cy: number, r: number, stroke: string, w: number, dash?: string) => (
    <g key={`${cx}-${cy}-${r}-${stroke}`}>
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={stroke} strokeWidth={w} strokeDasharray={dash} />
      <circle cx={cx} cy={cy} r={r} fill="none" stroke={sheen} strokeWidth={Math.max(1, w * 0.22)} strokeDasharray={`0 ${2 * Math.PI * r}`} strokeLinecap="round" transform={`rotate(-40 ${cx} ${cy})`} strokeDashoffset={-2 * Math.PI * r * 0.18} />
    </g>
  );
  const dots = (cx: number, cy: number, r: number, n: number, fill: string) =>
    Array.from({ length: n }).map((_, i) => {
      const a = (i / n) * Math.PI * 2;
      return <circle key={i} cx={cx + r * Math.cos(a)} cy={cy + r * Math.sin(a)} r={3.4} fill={fill} />;
    });

  let body: React.ReactNode = null;
  if (art === 'box') {
    body = (
      <g>
        <rect x="34" y="34" width="132" height="52" rx="10" fill={c1} />
        <rect x="34" y="34" width="132" height="52" rx="10" fill="none" stroke={c2} strokeWidth="3" />
        <rect x="88" y="78" width="24" height="16" rx="3" fill={c2} />
        <rect x="30" y="90" width="140" height="66" rx="10" fill={c1} />
        <rect x="30" y="90" width="140" height="66" rx="10" fill="none" stroke={c2} strokeWidth="3" />
        <ellipse cx="100" cy="118" rx="56" ry="17" fill="none" stroke={c2} strokeWidth="5" />
        <ellipse cx="100" cy="118" rx="40" ry="11" fill="none" stroke={c3} strokeWidth="4" />
        <path d="M100 44 l4 8 9 1 -6.5 6 1.8 9 -8.3-4.6 -8.3 4.6 1.8-9 -6.5-6 9-1z" fill={c2} />
        <text x="100" y="58" textAnchor="middle" fontSize="10" fill={c2} fontFamily="Georgia,serif" fontStyle="italic">khanak</text>
      </g>
    );
  } else if (art === 'kada') {
    body = (
      <g>
        {ring(100, 104, 62, `url(#g${uid})`, 21)}
        {ring(100, 104, 62, c2, 21, '1 14')}
        {dots(100, 104, 62, 18, c2)}
        <circle cx="100" cy="42" r="8" fill={c2} stroke={c1} strokeWidth="2" />
        <path d="M52 150 q48 22 96 0" fill="none" stroke={c1} strokeWidth="4" strokeLinecap="round" opacity=".8" />
      </g>
    );
  } else if (art === 'kangan') {
    body = (
      <g>
        {ring(84, 96, 52, `url(#g${uid})`, 15)}
        {dots(84, 96, 52, 14, c2)}
        {ring(122, 112, 52, `url(#g${uid})`, 15)}
        {dots(122, 112, 52, 14, c3)}
        <path d="M84 32 l5 10 11 1.5 -8 7.5 2 11 -10-5.5 -10 5.5 2-11 -8-7.5 11-1.5z" fill={c2} />
      </g>
    );
  } else if (art === 'daily') {
    body = (
      <g>
        {ring(100, 100, 58, `url(#g${uid})`, 8)}
        {ring(100, 100, 44, c3, 7)}
        {ring(100, 100, 31, `url(#g${uid})`, 6)}
        {dots(100, 100, 44, 8, c2)}
      </g>
    );
  } else if (art === 'bridal') {
    body = (
      <g>
        {ring(78, 88, 46, `url(#g${uid})`, 13)}
        {dots(78, 88, 46, 12, c2)}
        {ring(128, 84, 38, c3, 10)}
        {ring(104, 124, 50, `url(#g${uid})`, 9)}
        {dots(104, 124, 50, 12, c1)}
        <path d="M100 22 l4 8 9 1 -6.5 6 1.8 9 -8.3-4.4 -8.3 4.4 1.8-9 -6.5-6 9-1z" fill={c2} />
      </g>
    );
  } else {
    // glass chudi stack — diagonal stack of thin bangles
    body = (
      <g transform="rotate(-18 100 100)">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <ellipse cx={100} cy={62 + i * 15} rx={i % 2 ? 60 : 64} ry={24} fill="none" stroke={i % 3 === 0 ? c2 : `url(#g${uid})`} strokeWidth={8} />
            <ellipse cx={100} cy={62 + i * 15} rx={i % 2 ? 60 : 64} ry={24} fill="none" stroke={sheen} strokeWidth={2} strokeDasharray="26 320" strokeLinecap="round" />
          </g>
        ))}
      </g>
    );
  }
  return <svg viewBox="0 0 200 200" className={className} role="img" aria-label="Product illustration" preserveAspectRatio="xMidYMid meet">{common}{body}</svg>;
}
