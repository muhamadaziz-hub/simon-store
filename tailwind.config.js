/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './*.html',
    './js/**/*.js',
  ],
  theme: {
    extend: {
      colors: {
        bg: '#0f0f1a',
        surface: '#1a1a2e',
        accent: '#6c5ce7',
        accentHover: '#7c6cf7',
        txt: '#e8e8f0',
        txtDim: '#8888a8',
      },
    },
  },
  plugins: [],
}
