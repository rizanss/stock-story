import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: 'class',
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        base: '#05080F',
        surface: '#0A0D16',
        'surface-2': '#0E1220',
        border: '#1A2035',
        'border-bright': '#1E2D4A',
        primary: '#E8EDF5',
        secondary: '#5A6A8A',
        accent: '#7B8FAD',
        brand: {
          DEFAULT: '#00BFFF',
          dim: '#007AAA',
          glow: 'rgba(0, 191, 255, 0.2)',
        },
        spike: {
          DEFAULT: '#00E676',
          muted: 'rgba(0, 230, 118, 0.12)',
          glow: 'rgba(0, 230, 118, 0.3)',
        },
        drop: {
          DEFAULT: '#FF1744',
          muted: 'rgba(255, 23, 68, 0.12)',
          glow: 'rgba(255, 23, 68, 0.3)',
        },
        chart: {
          line: '#00BFFF',
          grid: '#0D1525',
          crosshair: '#1A2D4A',
        },
      },
      fontFamily: {
        sans: ['var(--font-chakra)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-jetbrains)', 'monospace'],
        display: ['var(--font-chakra)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: '0.6' },
          '50%': { opacity: '1' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        blink: 'blink 1s step-end infinite',
        'glow-pulse': 'glow-pulse 3s ease-in-out infinite',
        'fade-up': 'fade-up 0.5s ease forwards',
        'fade-in': 'fade-in 0.4s ease forwards',
      },
      boxShadow: {
        'cyan-glow': '0 0 20px rgba(0, 191, 255, 0.3), 0 0 40px rgba(0, 191, 255, 0.1)',
        'cyan-sm': '0 0 8px rgba(0, 191, 255, 0.4)',
        'spike-glow': '0 0 12px rgba(0, 230, 118, 0.6), 0 0 24px rgba(0, 230, 118, 0.3)',
        'drop-glow': '0 0 12px rgba(255, 23, 68, 0.6), 0 0 24px rgba(255, 23, 68, 0.3)',
      },
    },
  },
  plugins: [],
}

export default config
