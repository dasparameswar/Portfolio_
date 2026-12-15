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
      '@data': '/src/data',
    },
  },
  build: {
    // Split vendors so a content edit does not invalidate the React/motion cache.
    // VITE_SINGLE collapses everything into one chunk, which the preview
    // bundler needs so it can inline the whole app into a single HTML file.
    rollupOptions: {
      output: process.env.VITE_SINGLE
        ? { inlineDynamicImports: true }
        : {
            manualChunks: {
              react: ['react', 'react-dom'],
              motion: ['framer-motion'],
            },
          },
    },
  },
  server: {
    port: 3004,
    host: true,
  },
})
