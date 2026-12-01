/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        f1: {
          bg: '#0B0D12',
          card: '#151821',
          border: '#232836',
          red: '#E10600',
          purple: '#9B00E8',
        },
      },
      fontFamily: {
        display: ['"Titillium Web"', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};