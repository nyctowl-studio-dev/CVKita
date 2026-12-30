import preact from '@preact/preset-vite'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite';
// https://vite.dev/config/
export default defineConfig({
  devtools: {
    // Remove this `apply` property to enable devtools for build as well
    apply: 'serve',
  },
  plugins: [preact(),tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:9292',
        changeOrigin: true,
      },
    },
  },
})
