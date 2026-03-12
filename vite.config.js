import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // GitHub Pages expects the repo name as the base path when hosting on username.github.io/repo-name
  base: '/adwithya-dashboard/'
})
