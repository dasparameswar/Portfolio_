import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ isSsrBuild, isPreview }) => ({
  plugins: [react()],
  // While developing, every address opens the app. The built site is separate pages, with a real 404.
  appType: isPreview ? 'mpa' : 'spa',
  build: {
    copyPublicDir: !isSsrBuild,
  },
  server: {
    port: 3004,
    host: true,
    watch: { ignored: ['**/design/**'] },
  },
}))
