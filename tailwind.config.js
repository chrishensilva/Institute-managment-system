/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  '#f0f5ff',
          100: '#e0ebff',
          200: '#c7d9fe',
          300: '#a4bffc',
          400: '#7e9ff8',
          500: '#5a7cf1',
          600: '#3d5ae5',
          700: '#2f45cc',
          800: '#2a3aa5',
          900: '#283583',
          950: '#1c2150',
        },
        surface: {
          50:  '#f8f9fb',
          100: '#f1f3f6',
          200: '#e5e8ee',
          300: '#d2d7e0',
          400: '#b0b8c7',
          500: '#8e99ae',
          600: '#6e7a90',
          700: '#5a6476',
          800: '#4c5463',
          900: '#424854',
          950: '#282c35',
        },
        success: '#22c55e',
        warning: '#f59e0b',
        danger:  '#ef4444',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 1px 3px 0 rgba(0,0,0,0.04), 0 1px 2px -1px rgba(0,0,0,0.04)',
        'card-hover': '0 4px 12px 0 rgba(0,0,0,0.08), 0 2px 4px -2px rgba(0,0,0,0.04)',
        'modal': '0 20px 60px -12px rgba(0,0,0,0.15)',
      },
    },
  },
  plugins: [],
};
