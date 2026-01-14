import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src',
      '@components': '/src/components',
      '@sections': '/src/sections',
      '@context': '/src/context',
      '@hooks': '/src/hooks',
      '@data': '/src/data',
      '@assets': '/src/assets',
    },
  },
  server: {
    port: 5173,
    host: true,
    open: true,
  },
})
