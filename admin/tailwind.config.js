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
          500: '#8E1D31',
          600: '#6E1423',
          700: '#580F1B',
          800: '#420B14',
          900: '#2E070D',
        },
        forest: {
          50: '#EDF6F3',
          500: '#176B52',
          600: '#0F4C3A',
          700: '#0B3A2C',
        },
        gold: {
          50: '#FCF8EC',
          100: '#F7ECD0',
          300: '#E5C672',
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
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Gujarati"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
