/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Logistics SaaS theme: navy, muted blue, soft light-grays, green/orange indicators
        navy: {
          50: '#f4f6f8',
          100: '#e9ecf1',
          200: '#cbd4e1',
          300: '#9db0cb',
          400: '#6884af',
          500: '#466391',
          600: '#354d75',
          700: '#2c3e5f',
          800: '#1b263b',
          900: '#0d131f',
        },
        brand: {
          50: '#f2f7fc',
          100: '#e1eef9',
          200: '#caddf4',
          300: '#a7c6ec',
          400: '#7ba7e1',
          500: '#5c8ad5',
          600: '#466fc5',
          700: '#3b5cb4',
          800: '#344c92',
          900: '#2e4175',
          DEFAULT: '#3b5cb4'
        }
      }
    },
  },
  plugins: [],
}
