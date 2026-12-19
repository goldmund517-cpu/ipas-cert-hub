import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 使用相對路徑 './' 以確保部署至 GitHub Pages 子路徑或根目錄皆可正常運作
export default defineConfig({
  plugins: [react()],
  base: './',
});
