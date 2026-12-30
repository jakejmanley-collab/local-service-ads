import type { Config } from 'tailwindcss'
import typography from '@tailwindcss/typography' // <-- We import it here instead

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-body)', 'system-ui', 'sans-serif'],
      },
      // One calm set of weights: headings and buttons stay strong without shouting.
      fontWeight: { bold: '600', extrabold: '700', black: '700' },
      colors: {
        // Aretifi blue: a deeper pen-ink blue than the Tailwind default.
        blue: {
          50: '#eff4ff', 100: '#dfe8ff', 200: '#c2d2ff', 300: '#97b1fc', 400: '#6585f2', 500: '#3f61e3',
          600: '#2447ca', 700: '#1c39a4', 800: '#1a3083', 900: '#182a67', 950: '#101a42',
        },
        slate: {
          50: '#f6f7f9', 100: '#edeff3', 200: '#dde1e8', 300: '#c4cad5', 400: '#939cac', 500: '#667084',
          600: '#4b5566', 700: '#363f50', 800: '#222938', 900: '#141b28', 950: '#0c111b',
        },
      },
      boxShadow: {
        sheet: '0 1px 2px rgba(16,26,66,.06), 0 12px 32px -12px rgba(16,26,66,.18)',
      },
    },
  },
  plugins: [
    typography, // <-- And use it here
  ],
}
export default config
