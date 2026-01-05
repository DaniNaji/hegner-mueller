import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: '0.0.0.0', // Erlaubt Zugriff von externen Geräten
    port: 5173,
    strictPort: false, // Erlaubt automatische Port-Suche wenn 5173 belegt ist
    open: true, // Öffnet Browser automatisch
    proxy: {
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true,
      },
    },
  },
  // Für Production Build
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
})

