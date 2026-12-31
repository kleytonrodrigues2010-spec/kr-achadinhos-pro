import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { catalogMediaStatus, catalogMediaReview, catalogMediaLabel } from '../src/lib/catalog-media.ts'

test('missing media is not a registered photo', () => {
  for (const src of [null, undefined, '', '   ']) assert.equal(catalogMediaStatus(src), 'missing')
})
test('all legacy placeholder addresses still fail closed', () => {
  for (const src of [
    'https://www.tiktok.com/shop/images/brinquedo-educativo.jpg',
    'https://cf.shopee.com.br/file/br-11134207-7r98o1d4e5f6',
    'https://cf.shopee.com.br/file/br-11134207-7r98o1z2x3y4',
    'https://http2.mlstatic.com/D_NQ_NP_2X_fone-tws.webp',
    'https://http2.mlstatic.com/D_NQ_NP_2X_garrafa-termica-1l.webp',
    'https://http2.mlstatic.com/D_NQ_NP_2X_kit-ferramentas.webp',
    'https://www.amazon.com.br/images/I/lampada-led-inteligente.jpg',
    'https://cf.shopee.com.br/file/br-11134207-7r98o1a1b2c3',
    'https://www.tiktok.com/shop/images/serum-vitamina-c.jpg',
    'https://www.amazon.com.br/images/I/tenis-corrida-leve.jpg',
  ]) assert.equal(catalogMediaStatus(src), 'legacy-placeholder')
})
test('registered compatible official CDN and uploaded media remain available', () => {
  for (const src of [
    'https://down-br.img.susercontent.com/file/fixture',
    'https://http2.mlstatic.com/fixture.webp',
    'https://p16-latam-linkshare-image-sg.tiktokcdn.com/fixture.png',
    'https://p16-oec-sg.ibyteimg.com/fixture.jpg',
    'https://catalog-fixture.supabase.co/storage/v1/object/public/product-images/fixture.webp',
    'https://cf.shopee.com.br/file/br-11134207-81z1k-mgjfh9test',
  ]) assert.equal(catalogMediaStatus(src), 'registered')
})
test('unsafe URLs, spoofed hosts, invalid paths and explicit ports are unsupported', () => {
  for (const src of [
    'javascript:alert(1)', 'data:image/png;base64,x', '/imagens/old.png',
    'http://down-br.img.susercontent.com/img', 'https://susercontent.com.evil.test/x',
    'https://attacker.test/x', 'https://alice@p16.tiktokcdn.com/a',
    'https://p16.tiktokcdn.com:443/a', 'https://p16.tiktokcdn.com:444/a',
    'https://cf.shopee.com.br/file/aaaaaaaaaaaa?x=1', 'https://catalog-fixture.supabase.co/other/path',
    'https://p16.tiktokcdn.com/a ', 'https://cf.shopee.com.br/other-path/aaaaaaaaaaaa',
  ]) assert.equal(catalogMediaStatus(src), 'unsupported', src)
})
test('review queue includes only published pending products and changes no source fields', () => {
  const base = { platform: 'tiktok-shop', affiliateUrl: 'https://vt.tiktok.com/fixture', priceCents: 999 }
  const products = [
    { ...base, id:'b', name:'Beta', imageUrl:null, published:true },
    { ...base, id:'a', name:'Alfa', imageUrl:'https://evil.test/file', published:true },
    { ...base, id:'c', name:'Gama', imageUrl:'https://p16.tiktokcdn.com/fixture', published:true },
    { ...base, id:'d', name:'Draft', imageUrl:null, published:false },
  ]
  const before = JSON.stringify(products)
  const result = catalogMediaReview(products)
  assert.equal(result.published,3)
  assert.equal(result.registered,1)
  assert.deepEqual(result.pending.map(x=>[x.product.id,x.status]),[['a','unsupported'],['b','missing']])
  assert.equal(JSON.stringify(products),before)
  assert.doesNotMatch(catalogMediaLabel.registered,/verificad|confirmad/i)
})
test('real products always use neutral fallback before old demo-specific cover matching', () => {
  const file=readFileSync(new URL('../src/components/product-visual.tsx',import.meta.url),'utf8')
  const render=file.slice(file.indexOf('export function ProductVisual'))
  assert.match(render,/src && photoRegistered && !failedPhoto/)
  assert.match(render,/if \(!product\.isDemo\)\s+return <GenericCover/)
  assert.ok(render.indexOf('return <GenericCover') < render.indexOf('coverFor(product)'))
  const fallback=file.slice(file.indexOf('function GenericCover'),file.indexOf('export function ProductVisual'))
  assert.match(fallback,/Foto ainda não disponível/)
  assert.doesNotMatch(fallback,/Camiseta Meme|cantor Belo|os mais vendidos|<img|<svg|<path/)
})
test('admin queue offers edit only, no data changes and wording is not a verification claim', () => {
  const file=readFileSync(new URL('../src/routes/admin.index.tsx',import.meta.url),'utf8')
  const block=file.slice(file.indexOf('<section aria-labelledby="midia-pendente"'),file.indexOf('<section aria-labelledby="por-plataforma"'))
  assert.match(file,/catalogMediaReview\(products\)/)
  assert.match(block,/Conferir foto/)
  assert.match(block,/params=\{\{ id: product\.id \}\}/)
  assert.match(block,/não significa foto conferida/)
  assert.doesNotMatch(block,/fetch\(|saveProduct\(|\.insert\(|\.update\(/)
})
