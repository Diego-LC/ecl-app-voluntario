/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        customPurple: {
          lightest: '#b99dd8', // Más claro
          lighter: '#8c44d3',  // Un poco más claro
          default: '#6a32ae',  // Color predeterminado
          darker: '#48236f',   // Un poco más oscuro
          darkest: '#2c1544',  // Más oscuro
          background: '#11081a' // Fondo más oscuro
        },
        customBlue: {
          lightest: '#93c5fd', // blue-300
          lighter: '#60a5fa',  // blue-400
          default: '#2563eb',  // blue-600
          darker: '#1d4ed8',   // blue-700
          darkest: '#1e3a8a',  // blue-900
        },
        customRed: {
          default: '#e3342f',
          hover: '#cc1f1a'
        }
      },
    },
  },
  plugins: [],
}