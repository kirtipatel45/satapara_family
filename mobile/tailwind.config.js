/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        maroon: {
          50: '#FBF1F3',
          600: '#6E1423',
          700: '#580F1B',
          800: '#420B14',
          900: '#2E070D',
        },
        forest: {
          50: '#EDF6F3',
          600: '#0F4C3A',
          700: '#0B3A2C',
        },
        gold: {
          100: '#F7ECD0',
          300: '#E5C672',
          500: '#C99A2E',
          600: '#A57B1C',
        },
        cream: {
          50: '#FFFDF9',
          100: '#FAF6F0',
          200: '#F3ECE2',
        },
      },
    },
  },
  plugins: [],
};
