import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  base: process.env.GITHUB_PAGES === 'true' ? '/intelligent-supervision-detail/' : '/',
  plugins: [vue()],
  server: {
    port: 5173,
    host: '127.0.0.1',
  },
})
