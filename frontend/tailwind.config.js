/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#111113',
        gold: {
          50: '#FFFBEB',
          100: '#FEF3C7',
          200: '#FDE68A',
          300: '#FCD34D',
          400: '#FACC15',
          500: '#F59E0B',
          600: '#D97706',
          700: '#B45309',
          800: '#92400E',
          900: '#78350F',
        },
        coolgrey: '#E7E5E0',
        lavendergrey: '#D6D3CD',
        black: '#111113',
        orange: '#F59E0B',
        indigopurple: '#D97706',
        charcoal: '#57534E',
        yellow: '#FACC15',
        white: '#FFFFFF',
        brand: {
          grey: '#E7E5E0',
          slate: '#57534E',
          black: '#111113',
          gold: '#F59E0B',
          goldBright: '#FACC15',
          amberDark: '#B45309',
          white: '#FFFFFF'
        },
        parkora: {
          surface: '#FAF9F5',
          border: '#E7E5E0',
          ink: '#111113',
          muted: '#57534E',
          gold: '#F59E0B',
          goldBright: '#FACC15',
          white: '#FFFFFF',
          glow: 'rgba(245, 158, 11, 0.22)'
        }
      },
      fontFamily: {
        oversized: ['"Plus Jakarta Sans"', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'sans-serif'],
        section: ['"Plus Jakarta Sans"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        nav: ['Inter', 'sans-serif'],
        btn: ['Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace']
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
