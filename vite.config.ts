import { defineConfig } from 'vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages de repositório usa /<repo>/; defina VITE_BASE_PATH no deploy.
// Para domínio próprio ou site de usuário (user.github.io), use '/'.
const base = process.env.VITE_BASE_PATH || '/'

export default defineConfig({
  base,
  resolve: { tsconfigPaths: true },
  plugins: [
    tailwindcss(),
    tanstackRouter({ target: 'react', autoCodeSplitting: true }),
    viteReact(),
  ],
})
