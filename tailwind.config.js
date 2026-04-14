/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          0: '#0a0a0a',
          50: '#1a1a1a',
          100: '#1a1a1a',
          200: '#2a2a2a',
          300: '#3a3a3a',
          400: '#4a4a4a',
          500: '#6b6b6b',
        },
        lime: {
          300: '#caff33',
          400: '#bfff00',
          500: '#a6d900',
          600: '#8cb300',
          700: '#738c00',
        },
        'signal-green': '#10b981',
        'sovereign-gold': '#f59e0b',
        'error-red': '#ef4444',
        'info-blue': '#3b82f6',
      },
      textColor: {
        primary: '#ffffff',
        secondary: '#a1a1aa',
        muted: '#6b6b6b',
        'dark-secondary': '#a1a1aa',
        'dark-tertiary': '#71717a',
        'dark-disabled': '#52525b',
      },
      backgroundColor: {
        'dark-0': '#0a0a0a',
        'dark-50': '#1a1a1a',
        'dark-100': '#1a1a1a',
        'dark-200': '#2a2a2a',
        'dark-300': '#3a3a3a',
      },
      borderColor: {
        'dark-200': '#2a2a2a',
        'dark-400': '#4a4a4a',
      },
      boxShadow: {
        'lime-sm': '0 0 10px rgba(199, 255, 107, 0.3)',
        'lime-md': '0 0 20px rgba(199, 255, 107, 0.4)',
        'lime-lg': '0 0 30px rgba(199, 255, 107, 0.5)',
        'lime': '0 0 20px rgba(191, 255, 0, 0.4)',
        'dark-sm': '0 2px 4px rgba(0, 0, 0, 0.5), 0 1px 2px rgba(0, 0, 0, 0.3)',
        'dark-md': '0 4px 6px rgba(0, 0, 0, 0.5), 0 2px 4px rgba(0, 0, 0, 0.3)',
        'dark-lg': '0 10px 15px rgba(0, 0, 0, 0.5), 0 4px 6px rgba(0, 0, 0, 0.3)',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Monaco', 'Consolas', 'monospace'],
      },
      fontSize: {
        xs: ['0.75rem', { lineHeight: '1rem' }],
        sm: ['0.875rem', { lineHeight: '1.25rem' }],
        base: ['1rem', { lineHeight: '1.5rem' }],
        lg: ['1.125rem', { lineHeight: '1.75rem' }],
        xl: ['1.25rem', { lineHeight: '1.75rem' }],
        '2xl': ['1.5rem', { lineHeight: '2rem' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem' }],
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'glow-pulse': {
          '0%, 100%': { opacity: '0.3' },
          '50%': { opacity: '0.5' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.6s ease-out',
        'glow-pulse': 'glow-pulse 8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
