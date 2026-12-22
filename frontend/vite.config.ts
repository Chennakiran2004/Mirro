import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const apiTarget = 'http://localhost:4000'

const realtimeTarget = 'ws://localhost:1234'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': '/src',
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: apiTarget,
        changeOrigin: true,
      },
      '/collab': {
        target: realtimeTarget,
        ws: true,
        rewrite: (path) => path.replace(/^\/collab/, ''),
      },
    },
  },
})
