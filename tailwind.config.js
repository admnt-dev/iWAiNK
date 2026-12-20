/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        hud: ['"Barlow Condensed"', '"Oswald"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        hud: {
          header: '#1f2029',
          headerDeep: '#14151c',
          plate: '#b8bcc4',
          plateLight: '#d5d8de',
          accent: '#f5b942',
          danger: '#e5484d',
          ok: '#30a46c',
        },
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)', opacity: '0' },
          '15%': { opacity: '0.85' },
          '85%': { opacity: '0.85' },
          '100%': { transform: 'translateY(100vh)', opacity: '0' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.95)', opacity: '0.9' },
          '50%': { transform: 'scale(1.06)', opacity: '0.45' },
          '100%': { transform: 'scale(0.95)', opacity: '0.9' },
        },
        slideUpCard: {
          '0%': { transform: 'translateY(28px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      animation: {
        scanline: 'scanline 2.2s ease-in-out infinite',
        pulseRing: 'pulseRing 1.8s ease-in-out infinite',
        slideUpCard: 'slideUpCard 260ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
      },
    },
  },
  plugins: [],
};
