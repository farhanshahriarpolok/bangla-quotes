import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { vercelDevApi } from './vite-plugins/vercel-dev-api.ts'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), vercelDevApi()],
})
