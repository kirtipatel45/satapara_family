/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          50: '#FBF1F3',
          100: '#F5DFE3',
          200: '#E9BAC3',
          500: '#8E1D31',
          600: '#6E1423',
          700: '#580F1B',
          800: '#420B14',
          900: '#2E070D',
        },
        forest: {
          50: '#EDF6F3',
          100: '#D4EAE2',
          500: '#176B52',
          600: '#0F4C3A',
          700: '#0B3A2C',
          800: '#07271E',
        },
        gold: {
          50: '#FCF8EC',
          100: '#F7ECD0',
          200: '#EDD79D',
          400: '#D9B14C',
          500: '#C99A2E',
          600: '#A57B1C',
          700: '#825F14',
        },
        cream: {
          50: '#FFFDF9',
          100: '#FAF6F0',
          200: '#F3ECE2',
          300: '#E7DAC7',
        },
      },
      fontFamily: {
        display: ['"Playfair Display"', '"Noto Serif Gujarati"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Gujarati"', 'system-ui', 'sans-serif'],
        gu: ['"Noto Sans Gujarati"', '"Noto Serif Gujarati"', 'sans-serif'],
      },
      boxShadow: {
        heritage: '0 10px 30px -10px rgba(110, 20, 35, 0.12)',
        gold: '0 8px 24px -8px rgba(201, 154, 46, 0.3)',
      },
    },
  },
  plugins: [],
};
