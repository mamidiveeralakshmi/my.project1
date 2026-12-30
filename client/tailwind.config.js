/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          950: '#050814',
          900: '#090F24',
          800: '#0F1836',
          700: '#17234B',
        },
        purpleglow: {
          400: '#A78BFA',
          500: '#8B5CF6',
          600: '#7C3AED',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        glass: '0 8px 32px rgba(5, 8, 20, 0.45)',
        glow: '0 0 40px rgba(139, 92, 246, 0.25)',
      },
    },
  },
  plugins: [],
};
