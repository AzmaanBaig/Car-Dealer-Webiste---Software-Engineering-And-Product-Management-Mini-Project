/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      // Moody palette: warm near-black, bone-white text, brushed brass accent.
      colors: {
        ink: '#0b0a09', soft: '#151310', line: '#2a2620', bone: '#ece6da', accent: '#b89b5e',
        neutral: { 300: '#d3cbbb', 400: '#b0a794', 500: '#938a78', 600: '#bdb4a2', 700: '#3a352c', 900: '#14120f' },
      },
      fontFamily: {
        sans: ['Inter', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        serif: ['"Cormorant Garamond"', 'Georgia', '"Times New Roman"', 'serif'],
      },
      letterSpacing: { logo: '.38em' },
    },
  },
  plugins: [],
};
