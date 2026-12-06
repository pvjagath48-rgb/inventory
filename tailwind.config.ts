import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nexus: {
          bg: '#050505',
          secondary: '#0A0D0B',
          card: '#101510',
          elevated: '#141B14',
          green: '#B6FF00',
          emerald: '#00A86B',
          silver: '#C0C0C0',
          white: '#F5F5F5',
          muted: '#858B85',
          danger: '#FF3B5C',
          warning: '#FFB800',
        },
      },
      fontFamily: {
        display: ['Syne', 'Space Grotesk', 'sans-serif'],
        heading: ['Space Grotesk', 'Plus Jakarta Sans', 'sans-serif'],
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'nexus-radial': 'radial-gradient(circle at 50% 0%, rgba(182, 255, 0, 0.12), transparent 60%)',
        'nexus-grid': 'linear-gradient(to right, rgba(182, 255, 0, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(182, 255, 0, 0.04) 1px, transparent 1px)',
        'nexus-sheen': 'linear-gradient(135deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0) 45%, rgba(182,255,0,0.06) 100%)',
      },
      boxShadow: {
        'neon-sm': '0 0 18px rgba(182, 255, 0, 0.18)',
        'neon-md': '0 0 32px rgba(182, 255, 0, 0.28)',
        'neon-lg': '0 0 60px rgba(182, 255, 0, 0.35)',
        'glass': '0 20px 50px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scanline': 'scanline 8s linear infinite',
      },
      keyframes: {
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
