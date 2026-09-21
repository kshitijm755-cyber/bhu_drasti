/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bhu: {
          dark: '#0f172a',
          card: '#1e293b',
          border: '#334155',
          gold: '#f59e0b',
          accent: '#38bdf8',
          danger: '#ef4444',
          success: '#10b981',
          warning: '#f97316',
        },
      },
    },
  },
  plugins: [],
};