import { copyFileSync, readFileSync, writeFileSync } from 'node:fs'
// Fallback SPA do GitHub Pages.
copyFileSync(new URL('../dist/index.html', import.meta.url), new URL('../dist/404.html', import.meta.url))
console.log('dist/404.html criado (fallback SPA do GitHub Pages)')
// Bridge: somente o catálogo auditado e a chave pública. Nunca publicar service_role.
const url = process.env.VITE_SUPABASE_URL?.trim()
const key = process.env.VITE_SUPABASE_ANON_KEY?.trim()
let publicKey = false
if (key?.startsWith('sb_publishable_')) publicKey = true
else if (key) {
  try { publicKey = JSON.parse(Buffer.from(key.split('.')[1], 'base64url').toString()).role === 'anon' } catch { /* invalid */ }
}
const source=readFileSync(new URL('../src/data/seed-products.ts', import.meta.url),'utf8')
const seedLinks=[...new Set([...source.matchAll(/affiliateUrl:\s*['"]([^'"]+)['"]/g)].map(m=>m[1]))]
const connected=url==='https://olmgjuwhoofxvyypnmnp.supabase.co' && publicKey
writeFileSync(new URL('../dist/bridge/config.json',import.meta.url),JSON.stringify({url:connected?url:null,key:connected?key:null,seedLinks}))
console.log('Bridge: '+(connected?'configuração pública do catálogo':'demonstração; configuração não reconhecida'))

// Área +18: só a configuração pública, nunca os produtos ou senhas.
writeFileSync(new URL('../dist/area-18/config.json',import.meta.url),JSON.stringify({url:connected?url:null,key:connected?key:null}))
