import type { Config } from 'tailwindcss';
// Khanak's own bridal identity: deep maroon + antique gold on warm cream.
// Intentionally NOT Blinkit's yellow/green combination.
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './data/**/*.{ts,tsx}', './store/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fdf3f5', 100: '#fbe5ea', 200: '#f6c3cf', 300: '#ee93a9',
          400: '#d95d7e', 500: '#bc3358', 600: '#9c2349', 700: '#7e1a3a',
          800: '#64162f', 900: '#470f22', 950: '#2e0815',
        },
        gold: { 50: '#fbf6e9', 100: '#f5e9c8', 200: '#ead08f', 300: '#ddb458', 400: '#cfa032', 500: '#b9861f', 600: '#966a1c', 700: '#78521a' },
        cream: '#fffaf0',
      },
      fontFamily: { sans: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Inter', 'Arial', 'sans-serif'] },
      boxShadow: { card: '0 1px 2px rgba(46,8,21,.06), 0 4px 14px rgba(46,8,21,.05)', pop: '0 12px 40px rgba(46,8,21,.22)' },
      keyframes: {
        slidein: { from: { transform: 'translateX(100%)' }, to: { transform: 'translateX(0)' } },
        fadein: { from: { opacity: '0' }, to: { opacity: '1' } },
        rise: { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        pop: { '0%': { transform: 'scale(.92)' }, '60%': { transform: 'scale(1.06)' }, '100%': { transform: 'scale(1)' } },
      },
      animation: { slidein: 'slidein .28s cubic-bezier(.32,.72,0,1)', fadein: 'fadein .2s ease', rise: 'rise .35s ease both', pop: 'pop .25s ease' },
    },
  },
  plugins: [],
};
export default config;
