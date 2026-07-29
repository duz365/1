/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        board: {
          brown: '#8B4513',
          lightblue: '#87CEEB',
          pink: '#FF69B4',
          orange: '#FFA500',
          red: '#FF0000',
          yellow: '#FFD700',
          green: '#008000',
          blue: '#0000FF',
        },
      },
    },
  },
  plugins: [],
};