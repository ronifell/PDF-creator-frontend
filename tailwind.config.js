/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#F8FAFC',
        fg: '#111827',
        card: '#FFFFFF',
        primary: {
          DEFAULT: '#163B5F',
          fg: '#FFFFFF',
          50: '#E6EEF6',
          100: '#C5D6E5',
          200: '#9AB6CE',
          300: '#5F87AF',
          400: '#2C5C8C',
          500: '#163B5F',
          600: '#12324F',
          700: '#0E283F',
          800: '#0A1F30',
          900: '#06141F',
        },
        secondary: '#F2F4F8',
        muted: { DEFAULT: '#EFF2F6', fg: '#6B7280' },
        accent: { DEFAULT: '#F5B400', fg: '#111827' },
        destructive: { DEFAULT: '#C72929', fg: '#FFFFFF' },
        border: '#D1D4DC',
        ring: '#2C5C8C',
        success: '#2F7F33',
        sidebar: {
          DEFAULT: '#163B5F',
          fg: '#FFFFFF',
          accent: '#254D74',
          border: '#254D74',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Menlo', 'Consolas', 'monospace'],
      },
      boxShadow: {
        soft: '0 1px 3px rgba(17, 24, 39, 0.06), 0 1px 2px rgba(17, 24, 39, 0.04)',
        card: '0 4px 14px rgba(22, 59, 95, 0.06), 0 1px 3px rgba(17, 24, 39, 0.04)',
      },
      borderRadius: {
        DEFAULT: '0.5rem',
      },
    },
  },
  plugins: [],
};
