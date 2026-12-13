/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        vault: {
          bg: '#0B1120',
          panel: '#151F32',
          elevated: '#1B273F',
          border: '#23314D',
          accent: '#10B981',
          accentHover: '#059669',
          text: '#F8FAFC',
          muted: '#94A3B8',
          subtle: '#64748B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        panel: '0 4px 20px -2px rgba(2, 6, 23, 0.45)',
        elevated: '0 10px 30px -5px rgba(2, 6, 23, 0.65)',
      },
    },
  },
  plugins: [],
};
