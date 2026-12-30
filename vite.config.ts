import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'

export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    mode !== 'github' && nitro({ preset: 'cloudflare_module', serverDir: './server' }),
  ],
  base: mode === 'github' ? './' : '/',
  server: {
    port: 5173,
    host: '127.0.0.1',
  },
}))
