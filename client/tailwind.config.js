/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#007BFF',
          dark: '#0056b3',
          light: '#E3F2FD',
        },
        accent: {
          DEFAULT: '#FF6B35',
          dark: '#E55A2B',
          light: '#FFE5DB',
        },
        background: {
          light: '#F8FAFC',
          soft: '#E3F2FD',
        },
      },
    },
  },
  plugins: [],
}


