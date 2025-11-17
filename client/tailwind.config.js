// ЗАМЕНИТЕ СОДЕРЖИМОЕ: client/tailwind.config.js

/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // --- НАША НОВАЯ HI-TECH ПАЛИТРА ---
      colors: {
        background: '#0a092d', // Очень темный сине-фиолетовый фон
        primary: '#1e1a55',   // Основной цвет панелей, чуть светлее
        secondary: '#4a3f9d', // Фиолетовый для границ и акцентов
        accent: '#ff40a4',    // Яркий розово-малиновый акцент
        glow: '#ff40a4',      // Цвет для свечения
        'text-main': '#e0e0ff', // Основной текст (слегка фиолетовый)
        'text-muted': '#a0a0c0',// Приглушенный текст
      },
      // --- НАША НОВАЯ АНИМАЦИЯ ---
      keyframes: {
        glow: {
          '0%, 100%': { boxShadow: '0 0 5px #ff40a466, 0 0 10px #ff40a433' },
          '50%': { boxShadow: '0 0 15px #ff40a4, 0 0 20px #ff40a466' },
        }
      },
      animation: {
        'glow-slow': 'glow 4s ease-in-out infinite',
      }
    },
  },
  plugins: [],
}