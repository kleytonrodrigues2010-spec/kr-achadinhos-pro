import { copyFileSync } from 'node:fs'
// Fallback SPA do GitHub Pages: rotas como /catalogo e /produto/:id
// são servidas pelo 404.html, que carrega o mesmo app.
copyFileSync(new URL('../dist/index.html', import.meta.url), new URL('../dist/404.html', import.meta.url))
console.log('dist/404.html criado (fallback SPA do GitHub Pages)')
