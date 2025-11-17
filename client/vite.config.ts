// ПОЛНОСТЬЮ ЗАМЕНИТЕ СОДЕРЖИМОЕ ФАЙЛА: client/vite.config.ts

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000, // Клиент будет работать на порту 3000
    proxy: {
      // Все запросы, начинающиеся с /api, будут перенаправлены на сервер
      '/api': {
        target: 'http://localhost:5001', // Указываем новый порт нашего сервера
        changeOrigin: true, // Это важно для корректной работы прокси
      }
    }
  }
})