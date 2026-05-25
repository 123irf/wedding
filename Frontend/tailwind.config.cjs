/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          ivory: '#FAF6EC',
          ink: '#2A2418',
          accent: '#A37B2E'
        }
      },
      fontFamily: {
        heading: ['Georgia', 'Times New Roman', 'serif']
      }
    }
  },
  plugins: []
}
