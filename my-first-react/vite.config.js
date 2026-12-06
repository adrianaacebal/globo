import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Hooks lab, Step 17 (optional): pass every request that starts with /api to our
  // Practice 1 API (the globo project, `npm start`, port 3000). Its routes already
  // start with /api, so no rewrite is needed.
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
