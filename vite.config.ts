import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// VITE_BASE=/video-duo/ for GitHub Pages; default '/' for local + Cursor publish.
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
})
