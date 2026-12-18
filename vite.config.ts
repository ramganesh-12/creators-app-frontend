import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('react-day-picker') || id.includes('date-fns')) {
            return 'calendar-vendor'
          }
          if (id.includes('radix-ui') || id.includes('lucide-react')) {
            return 'ui-vendor'
          }
          return 'vendor'
        },
      },
    },
  },
})
