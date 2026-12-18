/* global Response, URL */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import worker, { discoverShopee, normalizeShopeeOffer, run, shopeeAuthorization, status, instagramCaption } from './worker.mjs'

const now = Date.parse('2026-12-18T15:07:00Z')
const search = { keyword: 'garrafa t�rmica', category: 'academia' }
const node = {
  itemId: 123, shopId: 456, productName: 'Garrafa t�rmica',
  priceMin: '30.99', priceMax: '30.99', priceDiscountRate: 15,
  commissionRate: '0.10', imageUrl: 'https://down-br.img.susercontent.com/test',
  offerLink: 'https://s.shopee.com.br/test', periodEndTime: now / 1000 + 3600,
}
const configured = {
  BOT_ENABLED: 'true', AUTO_PUBLISH_SITE: 'false', SUPABASE_URL: 'https://test.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'test-only', SHOPEE_APP_ID: '123', SHOPEE_APP_SECRET: 'test-only',
}

test('normaliza apenas uma oferta real com pre�o �nico, link da API e prazo', () => {
  const offer = normalizeShopeeOffer(node, search, now)
  assert.equal(offer.id, 'krbot-shopee-456-123')
  assert.equal(offer.price_cents, 3099)
  assert.equal(offer.affiliate_url, node.offerLink)
  assert.equal(offer.expires_at, new Date(now + 3600000).toISOString())
  for (const invalid of [
    { priceMax: '50' }, { priceDiscountRate: 0 }, { commissionRate: '0' },
    { offerLink: 'https://shopee.com.br.example.org/x' }, { offerLink: null },
    { imageUrl: 'https://unknown.example/image.jpg' }, { periodEndTime: now / 1000 - 1 },
    { periodStartTime: now / 1000 + 120 }, { priceMin: '30.99abc' },
  ]) assert.equal(normalizeShopeeOffer({ ...node, ...invalid }, search, now), null)
})

test('assinatura Shopee depende do corpo JSON exato, hor�rio e segredo', async () => {
  const body = '{"query":"teste"}'
  const signature = createHash('sha256').update(`123456${body}secret`).digest('hex')
  assert.equal(await shopeeAuthorization('123', 'secret', body, 456),
    `SHA256 Credential=123, Timestamp=456, Signature=${signature}`)
})

test('busca assinada elimina duplicatas e ofertas fora dos crit�rios', async () => {
  const offers = await discoverShopee(configured, now, async (url, options) => {
    assert.equal(url, 'https://open-api.affiliate.shopee.com.br/graphql')
    assert.match(options.headers.Authorization, /^SHA256 Credential=123,/)
    return Response.json({ data: { productOfferV2: { nodes: [node, node, { ...node, itemId: 124, commissionRate: 0 }] } } })
  })
  assert.equal(offers.length, 1)
  assert.equal(offers[0].affiliate_url, node.offerLink)
})

test('modo pausado n�o consulta nem publica; status p�blico omite segredos', async () => {
  const env = { ...configured, BOT_ENABLED: 'false', INSTAGRAM_ACCESS_TOKEN: 'sensitive' }
  const never = async () => { throw new Error('n�o deveria fazer chamada') }
  assert.deepEqual(await run(env, now, never), { status: 'pausado' })
  const result = JSON.stringify(status(env))
  assert.ok(!result.includes('sensitive') && !result.includes('test-only'))
  assert.equal(worker.fetch({ method: 'POST', url: 'https://bot.example/health' }, env).status, 404)
})

test('execu��o importa rascunhos sem enviar nada ao Instagram', async () => {
  const calls = []
  const result = await run(configured, now, async (url, options) => {
    calls.push(url)
    if (url.endsWith('graphql')) return Response.json({ data: { productOfferV2: { nodes: [node] } } })
    if (url.endsWith('kr_bot_expire_offers')) return Response.json(0)
    assert.ok(url.endsWith('kr_bot_ingest_shopee'))
    const body = JSON.parse(options.body)
    assert.equal(body.p_publish, false)
    assert.equal(body.p_offers.length, 1)
    return Response.json(1)
  })
  assert.deepEqual(result, { expired: 0, shopee: 1 })
  assert.equal(calls.length, 3)
})

test('legenda informa comiss�o, pre�o e destino no perfil', () => {
  const caption = instagramCaption({ platform: 'shopee', name: 'Garrafa', price_cents: 3099 })
  assert.match(caption, /R\$ 30,99/)
  assert.match(caption, /#publi/)
  assert.match(caption, /link da bio/)
})

test('Instagram confirma o perfil antes de reservar a fila', async () => {
  const env = { ...configured, SHOPEE_APP_ID: '', AUTO_PUBLISH_INSTAGRAM: 'true', INSTAGRAM_USER_ID: '123', INSTAGRAM_ACCESS_TOKEN: 'test-only' }
  const calls = []
  const result = await run(env, now, async (url) => {
    calls.push(url)
    if (url.endsWith('kr_bot_expire_offers')) return Response.json(0)
    const parsed = new URL(url)
    assert.equal(parsed.hostname, 'graph.instagram.com')
    return Response.json({ id: '123', username: 'outra_conta' })
  })
  assert.match(result.instagram, /indispon�vel/)
  assert.equal(calls.length, 2)
})
