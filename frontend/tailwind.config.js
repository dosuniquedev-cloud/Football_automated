/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: { from: '#050714', mid: '#090d1f', to: '#0d0b1e' },
        glass: 'rgba(255,255,255,0.04)',
        'glass-border': 'rgba(255,255,255,0.08)',
        premier: { from: '#7c3aed', to: '#4f46e5' },
        laliga:  { from: '#ef4444', to: '#f97316' },
        ucl:     { from: '#3b82f6', to: '#06b6d4' },
        seriea:  { from: '#10b981', to: '#14b8a6' },
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(to bottom, rgba(5,7,20,0) 0%, rgba(5,7,20,0.7) 60%, rgba(5,7,20,1) 100%)',
        'glass-shine':  'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, transparent 60%)',
        'premier-grad': 'linear-gradient(135deg, #7c3aed, #4f46e5)',
        'laliga-grad':  'linear-gradient(135deg, #ef4444, #f97316)',
        'ucl-grad':     'linear-gradient(135deg, #3b82f6, #06b6d4)',
        'seriea-grad':  'linear-gradient(135deg, #10b981, #14b8a6)',
      },
      boxShadow: {
        'glow-purple': '0 0 30px rgba(124,58,237,0.35)',
        'glow-red':    '0 0 30px rgba(239,68,68,0.35)',
        'glow-blue':   '0 0 30px rgba(59,130,246,0.35)',
        'glow-teal':   '0 0 30px rgba(16,185,129,0.35)',
        'card':        '0 8px 32px rgba(0,0,0,0.4)',
        'card-hover':  '0 20px 60px rgba(0,0,0,0.6)',
      },
      animation: {
        'pulse-red':  'pulse-red 1.5s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'float':      'float 4s ease-in-out infinite',
        'zoom-in':    'zoom-in 20s ease-in-out infinite alternate',
        'slide-up':   'slide-up 0.6s ease-out forwards',
        'spin-slow':  'spin 8s linear infinite',
      },
      keyframes: {
        'pulse-red':  { '0%,100%': { opacity: 1 }, '50%': { opacity: 0.3 } },
        'pulse-glow': { '0%,100%': { boxShadow: '0 0 10px rgba(124,58,237,0.3)' }, '50%': { boxShadow: '0 0 30px rgba(124,58,237,0.7)' } },
        'float':      { '0%,100%': { transform: 'translateY(0px)' }, '50%': { transform: 'translateY(-8px)' } },
        'zoom-in':    { from: { transform: 'scale(1)' }, to: { transform: 'scale(1.15)' } },
        'slide-up':   { from: { opacity: 0, transform: 'translateY(30px)' }, to: { opacity: 1, transform: 'translateY(0)' } },
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      backdropBlur: { xs: '2px' },
    },
  },
  plugins: [],
}
