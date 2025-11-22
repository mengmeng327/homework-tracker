import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/homework-tracker/', // 注意：这里的名字必须和你在 GitHub 建立的仓库名一致！
})