import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

// Two static entry points: French at the root, English under /en/.
// base './' keeps every asset path relative so the build runs from any folder or host.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  // '@/…' points at src/, the convention shadcn components are written against
  resolve: { alias: { '@': resolve(import.meta.dirname, 'src') } },
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        fr: resolve(import.meta.dirname, 'index.html'),
        en: resolve(import.meta.dirname, 'en/index.html'),
      },
    },
  },
})
