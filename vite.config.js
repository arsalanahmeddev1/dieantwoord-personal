import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// React SPA. Original design HTML lives in public/site and is loaded by React routes.
export default defineConfig({
  plugins: [react()],
})
