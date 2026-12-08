/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f2f6fb',
          100: '#e3ebf5',
          200: '#c6d5e8',
          300: '#9bb4d1',
          400: '#6b8db4',
          500: '#4a6f99',
          600: '#38577d',
          700: '#2d4665',
          800: '#22364e',
          900: '#162942',
          950: '#0b1b31',
        },
        teal: {
          50: '#effcf9',
          100: '#c9f7ee',
          200: '#93eedf',
          300: '#57ddca',
          400: '#26c4b2',
          500: '#0fa89a',
          600: '#0a867d',
          700: '#0c6b65',
          800: '#0d5552',
          900: '#0f4744',
          950: '#032a29',
        },
        sand: {
          50: '#fbf9f5',
          100: '#f5f1e8',
          200: '#eae2d1',
        },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['"Plus Jakarta Sans Variable"', '"Inter Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(11, 27, 49, 0.04), 0 8px 24px -12px rgba(11, 27, 49, 0.12)',
        lift: '0 2px 4px rgba(11, 27, 49, 0.05), 0 18px 40px -18px rgba(11, 27, 49, 0.28)',
        glow: '0 0 0 4px rgba(15, 168, 154, 0.14)',
      },
      borderRadius: {
        xl2: '1.125rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(.97) translateY(6px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'slide-in-right': {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up .45s cubic-bezier(.22,.61,.36,1) both',
        'fade-in': 'fade-in .3s ease both',
        'scale-in': 'scale-in .22s cubic-bezier(.22,.61,.36,1) both',
        'slide-in-right': 'slide-in-right .3s cubic-bezier(.22,.61,.36,1) both',
      },
    },
  },
  plugins: [],
}
