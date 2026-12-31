import type { Config } from 'tailwindcss';
// Brand shades are CSS-variable driven (see lib/themes.ts + globals.css):
// tapping a category swaps the variables and the whole UI recolours smoothly.
// Khanak's own maroon+gold identity — not Blinkit's yellow/green.
const v = (name: string) => `rgb(var(--brand-${name}) / <alpha-value>)`;
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './data/**/*.{ts,tsx}', './store/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: { 50: v('50'), 100: v('100'), 200: v('200'), 300: v('300'), 400: v('400'), 500: v('500'), 600: v('600'), 700: v('700'), 800: v('800'), 900: v('900'), 950: v('950') },
        gold: { 50: '#fbf6e9', 100: '#f5e9c8', 200: '#ead08f', 300: '#ddb458', 400: '#cfa032', 500: '#b9861f', 600: '#966a1c', 700: '#78521a' },
        cream: '#fffaf0',
      },
      fontFamily: { sans: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Inter', 'Arial', 'sans-serif'] },
      boxShadow: { card: '0 1px 2px rgba(46,8,21,.06), 0 4px 14px rgba(46,8,21,.05)', pop: '0 12px 40px rgba(46,8,21,.22)' },
      keyframes: {
        slidein: { from: { transform: 'translateX(100%)' }, to: { transform: 'translateX(0)' } },
        fadein: { from: { opacity: '0' }, to: { opacity: '1' } },
        rise: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        pop: { '0%': { transform: 'scale(.9)' }, '60%': { transform: 'scale(1.08)' }, '100%': { transform: 'scale(1)' } },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
        floaty: { '0%,100%': { transform: 'translateY(0) rotate(0deg)' }, '50%': { transform: 'translateY(-10px) rotate(4deg)' } },
        ringpulse: { '0%': { transform: 'scale(.7)', opacity: '.9' }, '100%': { transform: 'scale(1.6)', opacity: '0' } },
        spinSlow: { from: { transform: 'rotate(0deg)' }, to: { transform: 'rotate(360deg)' } },
        confettiFall: { '0%': { transform: 'translateY(-10%) rotate(0deg)', opacity: '1' }, '100%': { transform: 'translateY(320px) rotate(540deg)', opacity: '0' } },
        shimmer: { from: { backgroundPosition: '-400px 0' }, to: { backgroundPosition: '400px 0' } },
        checkDraw: { '0%': { transform: 'scale(.4)', opacity: '0' }, '60%': { transform: 'scale(1.15)' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        bounceCart: { '0%': { transform: 'translateY(0) scale(1)' }, '35%': { transform: 'translateY(-5px) scale(1.12)' }, '70%': { transform: 'translateY(1px) scale(.97)' }, '100%': { transform: 'translateY(0) scale(1)' } },
        slideOffers: { from: { opacity: '0', transform: 'translateX(28px) scale(.98)' }, to: { opacity: '1', transform: 'translateX(0) scale(1)' } },
        wiggle: { '0%,100%': { transform: 'rotate(0deg)' }, '25%': { transform: 'rotate(-3deg)' }, '75%': { transform: 'rotate(3deg)' } },
      },
      animation: {
        slidein: 'slidein .32s cubic-bezier(.32,.72,0,1)', fadein: 'fadein .25s ease', rise: 'rise .45s cubic-bezier(.22,1,.36,1) both',
        pop: 'pop .3s ease', marquee: 'marquee 22s linear infinite', floaty: 'floaty 3.2s ease-in-out infinite',
        ringpulse: 'ringpulse 1.6s ease-out infinite', spinSlow: 'spinSlow 14s linear infinite',
        checkDraw: 'checkDraw .55s cubic-bezier(.34,1.56,.64,1) both', bounceCart: 'bounceCart .5s ease',
        slideOffers: 'slideOffers .5s cubic-bezier(.22,1,.36,1) both', wiggle: 'wiggle .5s ease',
      },
    },
  },
  plugins: [],
};
export default config;
