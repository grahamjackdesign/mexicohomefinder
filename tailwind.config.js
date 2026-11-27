/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2b2a28',
          light: '#3a3835',
          dark: '#1f1e1c',
        },
        secondary: {
          DEFAULT: '#5c5750',
          light: '#77716a',
          dark: '#3a3835',
        },
      },
      fontFamily: {
        sans: ['Jost', 'system-ui', 'sans-serif'],
        display: ['Jost', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
