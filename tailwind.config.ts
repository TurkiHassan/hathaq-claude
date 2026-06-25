import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          base:    '#060c18',
          surface: '#0b1525',
          card:    '#0f1d30',
          elevated:'#152538',
        },
        border: {
          dim:    '#172740',
          DEFAULT:'#1d3050',
          bright: '#254870',
        },
        txt: {
          primary:   '#cfe0f5',
          secondary: '#6b8db5',
          dim:       '#3a5878',
        },
        green:  { DEFAULT: '#00d98b', dim: '#00432e' },
        threat: { DEFAULT: '#ff3a45', dim: '#6a0f14' },
        blue:   { DEFAULT: '#3d9eff', dim: '#0e2e5a' },
        amber:  { DEFAULT: '#ffb800', dim: '#4a3400' },
        cyan:   { DEFAULT: '#00e5ff', dim: '#003a42' },
      },
      fontFamily: {
        arabic: ['var(--font-arabic)', 'Noto Sans Arabic', 'sans-serif'],
        mono:   ['var(--font-mono)', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan': 'scan 4s linear infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        glow: {
          '0%': { boxShadow: '0 0 4px rgba(0,217,139,0.3)' },
          '100%': { boxShadow: '0 0 16px rgba(0,217,139,0.7)' },
        },
      },
      backgroundImage: {
        'grid-dim': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Cpath d='M 40 0 L 0 0 0 40' fill='none' stroke='%231d3050' stroke-width='0.5'/%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
}
export default config
