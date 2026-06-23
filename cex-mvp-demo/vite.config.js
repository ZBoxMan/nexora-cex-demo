import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: '/nexora-cex-demo/',
  plugins: [react()],
  server: {
    port: 4173,
    allowedHosts: ['.loca.lt', '.trycloudflare.com'],
  },
})
