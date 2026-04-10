import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // CSS-variable-backed so they flip between dark and light mode automatically
        white: 'rgb(var(--white) / <alpha-value>)',
        surface: {
          900: 'rgb(var(--surface-900) / <alpha-value>)',
          800: 'rgb(var(--surface-800) / <alpha-value>)',
          700: 'rgb(var(--surface-700) / <alpha-value>)',
          600: 'rgb(var(--surface-600) / <alpha-value>)',
          500: 'rgb(var(--surface-500) / <alpha-value>)',
        },
        brand: {
          blue: '#4D61EF',
          lime: '#D2F880',
          dark: '#191919',
          yellow: '#FFD12C',
          // brand-white is always pure white (e.g. text on colored buttons)
          white: '#FFFFFF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #4D61EF 0%, #D2F880 100%)',
        'gradient-dark': 'linear-gradient(180deg, #0f0f0f 0%, #191919 100%)',
      },
      animation: {
        float: 'float 6s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
        flicker: 'flicker 3s linear infinite',
        'slide-up': 'slideUp 0.6s ease-out forwards',
        'fade-in': 'fadeIn 0.8s ease-out forwards',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        flicker: {
          '0%, 19%, 21%, 23%, 25%, 54%, 56%, 100%': { opacity: '1' },
          '20%, 24%, 55%': { opacity: '0.4' },
        },
        slideUp: {
          from: { opacity: '0', transform: 'translateY(30px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(77,97,239,0.4)' },
          '50%': { boxShadow: '0 0 40px rgba(77,97,239,0.8), 0 0 80px rgba(77,97,239,0.3)' },
        },
      },
      boxShadow: {
        'glow-blue': '0 0 30px rgba(77,97,239,0.4)',
        'glow-lime': '0 0 30px rgba(210,248,128,0.4)',
        'glow-yellow': '0 0 30px rgba(255,209,44,0.4)',
        card: '0 4px 24px rgba(0,0,0,0.15)',
        'card-hover': '0 8px 40px rgba(0,0,0,0.25)',
      },
    },
  },
  plugins: [],
} satisfies Config
