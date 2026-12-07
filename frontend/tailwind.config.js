/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        coolgrey: '#D5DCE2',
        lavendergrey: '#C3C5DE',
        black: '#080808',
        orange: '#FF5915',
        indigopurple: '#5550E9',
        charcoal: '#272A32',
        yellow: '#FFD044',
        white: '#FFFFFF',
        // Semantic color aliases
        brand: {
          grey: '#D5DCE2',
          lavender: '#C3C5DE',
          black: '#080808',
          orange: '#FF5915',
          indigo: '#5550E9',
          charcoal: '#272A32',
          yellow: '#FFD044',
          white: '#FFFFFF'
        },
        parkora: {
          coolgrey: '#D5DCE2',
          lavendergrey: '#C3C5DE',
          black: '#080808',
          orange: '#FF5915',
          indigo: '#5550E9',
          charcoal: '#272A32',
          yellow: '#FFD044',
          white: '#FFFFFF',
          border: 'rgba(39, 42, 50, 0.12)',
          glow: 'rgba(85, 80, 233, 0.25)'
        }
      },
      fontFamily: {
        oversized: ['Syne', 'sans-serif'],
        heading: ['"Space Grotesk"', 'sans-serif'],
        section: ['Manrope', 'sans-serif'],
        body: ['Manrope', 'sans-serif'],
        sans: ['Manrope', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        nav: ['Inter', 'sans-serif'],
        btn: ['Inter', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace']
      },
      animation: {
        'pulse-subtle': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'sweep': 'sweep 4s ease-in-out infinite',
      },
      keyframes: {
        sweep: {
          '0%': { transform: 'translateX(-100%)' },
          '50%, 100%': { transform: 'translateX(200%)' },
        }
      }
    },
  },
  plugins: [],
}
