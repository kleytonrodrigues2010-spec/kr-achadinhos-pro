import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
// Fallback SPA do GitHub Pages: rotas como /catalogo e /produto/:id
// são servidas pelo 404.html, que carrega o mesmo app.
copyFileSync(new URL('../dist/index.html', import.meta.url), new URL('../dist/404.html', import.meta.url))
console.log('dist/404.html criado (fallback SPA do GitHub Pages)')

// Área +18: somente configuração pública do projeto auditado, nunca credenciais privilegiadas.
const url=process.env.VITE_SUPABASE_URL?.trim()
const key=process.env.VITE_SUPABASE_ANON_KEY?.trim()
let publicKey=false
if(key?.startsWith('sb_publishable_')) publicKey=true
else if(key){try{publicKey=JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString()).role==='anon'}catch{/* inválida */}}
const connected=url==='https://olmgjuwhoofxvyypnmnp.supabase.co'&&publicKey
writeFileSync(new URL('../dist/area-18/config.json',import.meta.url),JSON.stringify({url:connected?url:null,key:connected?key:null}))

// Painel vazio e autossuficiente; nunca copiar exportações de conta para dist.
mkdirSync(new URL('../dist/growth-studio/',import.meta.url),{recursive:true})
copyFileSync(new URL('../growth-studio/studio.html',import.meta.url),new URL('../dist/growth-studio/studio.html',import.meta.url))


// Bridge consolidado, em demonstração por padrão. Só habilitar após revisão, SQL autorizado e configuração explícita em nova etapa.
const seedSource=readFileSync(new URL('../src/data/seed-products.ts',import.meta.url),'utf8')
const seedLinks=[...new Set([...seedSource.matchAll(/affiliateUrl:\s*['"]([^'"]+)['"]/g)].map(m=>m[1]))]
const bridgeEnabled=process.env.VITE_KR_BRIDGE_ENABLED==='true'&&connected
mkdirSync(new URL('../dist/bridge/',import.meta.url),{recursive:true})
writeFileSync(new URL('../dist/bridge/config.json',import.meta.url),JSON.stringify({url:bridgeEnabled?url:null,key:bridgeEnabled?key:null,seedLinks}))
