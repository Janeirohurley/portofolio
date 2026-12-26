import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// Le nouveau site est dans site/. L'ancien reste dans src/ et se lance avec "npm run dev:ancien".
export default defineConfig({
  root: 'site',
  base: './',
  plugins: [react()],
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    target: 'es2020',
    cssTarget: ['chrome80', 'safari13.1', 'firefox78'],
    assetsInlineLimit: 0,
  },
})
