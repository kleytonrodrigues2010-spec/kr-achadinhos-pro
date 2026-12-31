/* global Response, URL */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { test } from 'node:test'
import worker, { discoverShopee, normalizeShopeeOffer, run, shopeeAuthorization, status, instagramCaption, checkStorage, validateIntegrations, shopeeRadarClass } from './worker.mjs'

const now = Date.parse('2026-12-18T15:07:00Z')
const search = { keyword: 'garrafa térmica', category: 'academia' }
const node = {
  itemId: 123, shopId: 456, productName: 'Garrafa térmica',
  priceMin: '30.99', priceMax: '30.99', priceDiscountRate: 15,
  commissionRate: '0.10', imageUrl: 'https://down-br.img.susercontent.com/test',
  offerLink: 'https://s.shopee.com.br/test', periodEndTime: now / 1000 + 3600,
}
const configured = {
  BOT_ENABLED: 'true', AUTO_PUBLISH_SITE: 'false', SUPABASE_URL: 'https://test.supabase.co',
  SUPABASE_SERVICE_ROLE_KEY: 'test-only', SHOPEE_APP_ID: '123', SHOPEE_APP_SECRET: 'test-only',
}

test('normaliza apenas uma oferta real com preço único, link da API e prazo', () => {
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

test('assinatura Shopee depende do corpo JSON exato, horário e segredo', async () => {
  const body = '{"query":"teste"}'
  const signature = createHash('sha256').update(`123456${body}secret`).digest('hex')
  assert.equal(await shopeeAuthorization('123', 'secret', body, 456),
    `SHA256 Credential=123, Timestamp=456, Signature=${signature}`)
})

test('busca assinada elimina duplicatas e ofertas fora dos critérios', async () => {
  const offers = await discoverShopee(configured, now, async (url, options) => {
    assert.equal(url, 'https://open-api.affiliate.shopee.com.br/graphql')
    assert.match(options.headers.Authorization, /^SHA256 Credential=123,/)
    return Response.json({ data: { productOfferV2: { nodes: [node, node, { ...node, itemId: 124, commissionRate: 0 }] } } })
  })
  assert.equal(offers.length, 1)
  assert.equal(offers[0].affiliate_url, node.offerLink)
})

test('modo pausado não consulta nem publica; status público omite segredos', async () => {
  const env = { ...configured, BOT_ENABLED: 'false', INSTAGRAM_ACCESS_TOKEN: 'sensitive' }
  const never = async () => { throw new Error('não deveria fazer chamada') }
  assert.deepEqual(await run(env, now, never), { status: 'pausado' })
  const result = JSON.stringify(status(env))
  assert.ok(!result.includes('sensitive') && !result.includes('test-only'))
  assert.equal(worker.fetch({ method: 'POST', url: 'https://bot.example/health' }, env).status, 404)
})

test('execução importa rascunhos sem enviar nada ao Instagram', async () => {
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

test('legenda informa comissão, preço e destino no perfil', () => {
  const caption = instagramCaption({ platform: 'shopee', name: 'Garrafa', price_cents: 3099 })
  assert.match(caption, /R\$ 30,99/)
  assert.match(caption, /#publi/)
  assert.match(caption, /link da bio/)
})

test('Instagram confirma o perfil antes de reservar a fila', async () => {
  const env = { ...configured, SHOPEE_APP_ID: '', AUTO_PUBLISH_INSTAGRAM: 'true', INSTAGRAM_VALIDATED: 'true', INSTAGRAM_USER_ID: '123', INSTAGRAM_ACCESS_TOKEN: 'test-only' }
  const calls = []
  const result = await run(env, now, async (url) => {
    calls.push(url)
    if (url.endsWith('kr_bot_expire_offers')) return Response.json(0)
    const parsed = new URL(url)
    assert.equal(parsed.hostname, 'graph.instagram.com')
    return Response.json({ id: '123', username: 'outra_conta' })
  })
  assert.match(result.instagram, /indisponível/)
  assert.equal(calls.length, 2)
})

test('rejeita datas inválidas e identificadores numéricos imprecisos', () => {
  for (const invalid of [
    { periodEndTime: 'desconhecido' }, { periodStartTime: -1 },
    { itemId: Number.MAX_SAFE_INTEGER + 1 }, { periodEndTime: true },
  ]) assert.equal(normalizeShopeeOffer({ ...node, ...invalid }, search, now), null)
  assert.ok(normalizeShopeeOffer({ ...node, itemId: '12345678901234567890' }, search, now))
})

test('flags de publicação não bastam sem validação independente', async () => {
  const env = { ...configured, AUTO_PUBLISH_SITE: 'true', AUTO_PUBLISH_INSTAGRAM: 'true',
    INSTAGRAM_USER_ID: '123', INSTAGRAM_ACCESS_TOKEN: 'test-only' }
  assert.equal(status(env).siteAutoPublish, false)
  assert.equal(status(env).instagramAutoPublish, false)
  let profileChecked = false
  const result = await run(env, now, async (url, options) => {
    if (url.endsWith('graphql')) return Response.json({ data: { productOfferV2: { nodes: [node] } } })
    if (url.endsWith('kr_bot_expire_offers')) return Response.json(0)
    if (url.endsWith('kr_bot_ingest_shopee')) {
      assert.equal(JSON.parse(options.body).p_publish, false)
      return Response.json(1)
    }
    assert.equal(options.method, 'GET')
    assert.equal(new URL(url).hostname, 'graph.instagram.com')
    profileChecked = true
    return Response.json({ id: '123', username: 'krachadinhospro' })
  })
  assert.ok(profileChecked)
  assert.equal(result.instagram, 'perfil confirmado; publicação bloqueada')
})

test('modo pausado prevalece mesmo com todas as permissões configuradas', async () => {
  const env = { ...configured, BOT_ENABLED: 'false', AUTO_PUBLISH_SITE: 'true',
    AUTO_PUBLISH_INSTAGRAM: 'true', SHOPEE_VALIDATED: 'true', INSTAGRAM_VALIDATED: 'true' }
  assert.equal(status(env).siteAutoPublish, false)
  assert.equal(status(env).instagramAutoPublish, false)
  assert.deepEqual(await run(env, now, async () => assert.fail('chamada inesperada')), { status: 'pausado' })
})

test('Instagram recusa ID diferente mesmo com nome de perfil correto', async () => {
  const env = { ...configured, SHOPEE_APP_ID: '', AUTO_PUBLISH_INSTAGRAM: 'true',
    INSTAGRAM_VALIDATED: 'true', INSTAGRAM_USER_ID: '123', INSTAGRAM_ACCESS_TOKEN: 'test-only' }
  const calls = []
  const result = await run(env, now, async (url) => {
    calls.push(url)
    if (url.endsWith('kr_bot_expire_offers')) return Response.json(0)
    return Response.json({ id: '456', username: 'krachadinhospro' })
  })
  assert.match(result.instagram, /indisponível/)
  assert.equal(calls.length, 2)
})

test('configuração versionada mantém todas as permissões desligadas', async () => {
  const { readFile } = await import('node:fs/promises')
  const config = JSON.parse(await readFile(new URL('./wrangler.jsonc', import.meta.url), 'utf8'))
  for (const name of ['BOT_ENABLED', 'BOT_VALIDATE_INTEGRATIONS', 'BOT_VALIDATE_INSTAGRAM_INSIGHTS', 'AUTO_PUBLISH_SITE', 'AUTO_PUBLISH_INSTAGRAM', 'SHOPEE_VALIDATED', 'INSTAGRAM_VALIDATED']) {
    assert.equal(config.vars[name], 'false')
  }
  assert.deepEqual(config.triggers.crons, ['7,37 * * * *'])
  assert.equal(config.keep_vars, true)
  assert.equal(config.vars.SUPABASE_URL, 'https://askkhthpplwfzvmmsztj.supabase.co')
  assert.equal(config.vars.BOT_STORAGE_MODE, 'dedicated')
})

test('health reconhece a nova chave sem expor credenciais nem ativar o bot', async () => {
  const env = { SUPABASE_URL: 'https://test.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_mock_only', BOT_ENABLED: 'false' }
  const response = worker.fetch({ method: 'GET', url: 'https://bot.example/health' }, env)
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
  const result = await response.json()
  assert.equal(result.storageConfigured, true)
  assert.equal(result.enabled, false)
  assert.equal(result.siteAutoPublish, false)
  assert.equal(result.instagramAutoPublish, false)
  assert.ok(!JSON.stringify(result).includes(env.SUPABASE_SECRET_KEY))
  assert.deepEqual(await run(env, now, async () => assert.fail('chamada inesperada')), { status: 'pausado' })
})

test('chave nova tem prioridade e segue somente no cabeçalho apikey', async () => {
  const env = { ...configured, SHOPEE_APP_ID: '', SUPABASE_SECRET_KEY: 'sb_secret_mock_only' }
  const result = await run(env, now, async (url, options) => {
    assert.equal(url, 'https://test.supabase.co/rest/v1/rpc/kr_bot_expire_offers')
    assert.equal(options.headers.apikey, env.SUPABASE_SECRET_KEY)
    assert.equal(options.headers.Authorization, undefined)
    return Response.json(0)
  })
  assert.deepEqual(result, { expired: 0 })
})

test('fallback temporário mantém autenticação JWT legada', async () => {
  const env = { ...configured, SHOPEE_APP_ID: '' }
  assert.equal(status(env).storageConfigured, true)
  await run(env, now, async (url, options) => {
    assert.equal(options.headers.apikey, env.SUPABASE_SERVICE_ROLE_KEY)
    assert.equal(options.headers.Authorization, `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`)
    return Response.json(0)
  })
})

test('health rejeita chave publicável, configuração incompleta e nome novo inválido', () => {
  const env = { SUPABASE_URL: 'https://test.supabase.co' }
  assert.equal(status(env).storageConfigured, false)
  assert.equal(status({ SUPABASE_SECRET_KEY: 'sb_secret_mock_only' }).storageConfigured, false)
  assert.equal(status({ ...env, SUPABASE_SECRET_KEY: 'sb_publishable_mock' }).storageConfigured, false)
  assert.equal(status({ ...env, SUPABASE_SECRET_KEY: 'invalid', SUPABASE_SERVICE_ROLE_KEY: 'test-only' }).storageConfigured, false)
  assert.equal(status({ ...env, SUPABASE_SECRET_KEY: '  ' }).storageConfigured, false)
})



test('diagnóstico do catálogo confirma conexão sem alterar dados nem publicar', async () => {
  const env = { SUPABASE_URL: 'https://test.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_mock_only', BOT_ENABLED: 'false' }
  let calls = 0
  const result = await checkStorage(env, async (url, options) => {
    calls++
    assert.equal(url, 'https://test.supabase.co/rest/v1/products?select=id&limit=0')
    assert.equal(options.method, 'GET')
    assert.equal(options.body, undefined)
    assert.equal(options.headers.apikey, env.SUPABASE_SECRET_KEY)
    assert.equal(options.headers.Authorization, undefined)
    assert.equal(options.redirect, 'manual')
    return new Response(null, { status: 200 })
  })
  assert.equal(result, 'connected')
  assert.equal(calls, 1)
  assert.equal(status(env).siteAutoPublish, false)
  assert.equal(status(env).instagramAutoPublish, false)
})

test('diagnóstico diferencia credencial recusada, tabela ausente e falha de rede', async () => {
  const env = { SUPABASE_URL: 'https://test.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_mock_only' }
  for (const [http, expected] of [[302, 'unexpected_redirect'], [401, 'unauthorized'], [403, 'unauthorized'], [404, 'catalog_missing'], [400, 'catalog_incompatible'], [429, 'rate_limited'], [500, 'unavailable']]) {
    assert.equal(await checkStorage(env, async () => new Response(null, { status: http })), expected)
  }
  assert.equal(await checkStorage(env, async () => { throw new Error('segredo não deve aparecer') }), 'request_failed')
  assert.equal(await checkStorage({}, async () => assert.fail('chamada inesperada')), 'not_configured')
  assert.equal(await checkStorage({ ...env, SUPABASE_URL: 'https://other.example' }, async () => assert.fail('chamada inesperada')), 'configuration_invalid')
})

test('diagnóstico não oferece rota quando o robô está ativo', () => {
  const response = worker.fetch({ method: 'GET', url: 'https://bot.example/health/storage' }, { BOT_ENABLED: 'true' })
  assert.equal(response.status, 404)
})

test('Growth gera sete rascunhos educativos datados sem prometer alcance', async () => {
  const { createGrowthPlan } = await import('./growth.mjs')
  const plan = createGrowthPlan({ startDate: '2026-12-29' })
  assert.equal(plan.autoPublish, false)
  assert.equal(plan.days.length, 7)
  assert.equal(plan.days[0].date, '2026-12-29')
  assert.equal(plan.days[6].date, '2027-01-04')
  assert.equal(plan.analysis.strongestFormat, null)
  assert.equal(new Set(plan.days.map(x => x.category)).size, 7)
  for (const item of plan.days) {
    assert.equal(item.state, 'draft')
    assert.match(item.disclosure, /comissão/)
    assert.ok(item.review.length)
  }
})
test('Growth usa dados reais agregados e exige amostra de comparação', async () => {
  const { summarizeGrowth, createGrowthPlan } = await import('./growth.mjs')
  const sample = (format, i, saves) => ({ postId: format + i, format, reach: 100, saves, shares: 5, profileVisits: 3, linkClicks: 1 })
  const metrics = Array.from({ length: 3 }, (_, i) => [sample('carrossel', i, 20), sample('reel', i, 5)]).flat()
  assert.equal(summarizeGrowth(metrics.slice(0, 1)).strongestFormat, null)
  assert.equal(summarizeGrowth(metrics).strongestFormat, 'carrossel')
  assert.equal(createGrowthPlan({ startDate: '2026-12-19', metrics }).days[6].format, 'carrossel')
  assert.equal(summarizeGrowth([]).formats[0].interactionsPer100Reached, null)
  assert.throws(() => summarizeGrowth([metrics[0], metrics[0]]))
  assert.throws(() => summarizeGrowth([{ ...metrics[0], reach: -1 }]))
  assert.equal(summarizeGrowth([{ ...metrics[0], linkClicks: null }]).formats.find(x => x.format === metrics[0].format).linkClicks, null)
  assert.throws(() => summarizeGrowth([{ ...metrics[0], linkClicks: -1 }]))
  assert.throws(() => createGrowthPlan({ startDate: '2026-02-30' }))
})

test('Insights lê somente conta própria, mídia compatível e métricas inteiras', async () => {
  const { collectGrowthInsights } = await import('./growth-insights.mjs')
  const env = { INSTAGRAM_INSIGHTS_ACCESS_TOKEN: 'mock-only', INSTAGRAM_USER_ID: '123', INSTAGRAM_API_VERSION: 'v25.0' }
  const requests = []
  const result = await collectGrowthInsights(env, async (url, options) => {
    const u = new URL(url)
    requests.push(u.pathname)
    assert.equal(u.hostname, 'graph.instagram.com')
    assert.equal(options.method, 'GET')
    assert.equal(options.redirect, 'manual')
    assert.equal(options.headers.Authorization, 'Bearer mock-only')
    assert.ok(!url.includes('mock-only'))
    if (u.pathname.endsWith('/123')) return Response.json({ id: '123', username: 'krachadinhospro' })
    if (u.pathname.endsWith('/media')) return Response.json({ data: [
      { id: '456', media_type: 'VIDEO', media_product_type: 'REELS', timestamp: '2026-12-10T00:00:00Z' },
      { id: '789', media_type: 'CAROUSEL_ALBUM', media_product_type: 'FEED', timestamp: '2026-12-10T00:00:00Z' },
      { id: '999', media_type: 'VIDEO', media_product_type: 'STORY', timestamp: '2026-12-10T00:00:00Z' },
    ], paging: { next: 'https://other.example/secret' } })
    if (u.pathname.includes('/456/')) return Response.json({ data: [{ name: 'reach', values: [{value: 100}] }, { name: 'saved', values: [{value: 0}] }, { name: 'shares', values: [{value: 5}] }] })
    return Response.json({ data: [] })
  }, now)
  assert.deepEqual(requests, ['/v25.0/123', '/v25.0/123/media', '/v25.0/456/insights', '/v25.0/789/insights'])
  assert.deepEqual(result.metrics, [{ postId: '456', format: 'reel', reach: 100, saves: 0, shares: 5, profileVisits: null, linkClicks: null }])
  assert.equal(result.skipped, 2)
  assert.equal(result.truncated, true)
  const { summarizeGrowth } = await import('./growth.mjs')
  assert.equal(summarizeGrowth(result.metrics).formats[0].linkClicks, null)
})

test('Insights bloqueia configuração incompleta, conta divergente e erro de transporte', async () => {
  const { collectGrowthInsights } = await import('./growth-insights.mjs')
  const env = { INSTAGRAM_INSIGHTS_ACCESS_TOKEN: 'mock-only', INSTAGRAM_USER_ID: '123', INSTAGRAM_API_VERSION: 'v25.0' }
  await assert.rejects(collectGrowthInsights({}, async () => assert.fail('rede inesperada'), now), /Configuração/)
  let count = 0
  await assert.rejects(collectGrowthInsights(env, async () => { count++; return Response.json({ id: '123', username: 'other' }) }, now), /Conta Instagram/)
  assert.equal(count, 1)
  await assert.rejects(collectGrowthInsights(env, async () => { throw new Error('mock-only') }, now), /Falha de transporte/)
  await assert.rejects(collectGrowthInsights(env, async () => new Response(null, {status: 403}), now), /HTTP 403/)
})

test('banco isolado usa tabela de rascunhos e bloqueia ambas as publicações', async () => {
  const env = { SUPABASE_URL: 'https://askkhthpplwfzvmmsztj.supabase.co/', SUPABASE_SECRET_KEY: 'sb_secret_mock_only',
    BOT_ENABLED: 'true', AUTO_PUBLISH_SITE: 'true', SHOPEE_VALIDATED: 'true', AUTO_PUBLISH_INSTAGRAM: 'true', INSTAGRAM_VALIDATED: 'true',
    INSTAGRAM_USER_ID: '123', INSTAGRAM_ACCESS_TOKEN: 'mock-only' }
  assert.equal(status(env).siteAutoPublish, false)
  assert.equal(status(env).instagramAutoPublish, false)
  let calls = 0
  const fetcher = async (url, options) => {
    calls++
    assert.equal(url, 'https://askkhthpplwfzvmmsztj.supabase.co/rest/v1/kr_bot_drafts?select=id&limit=0')
    assert.equal(options.method, 'GET')
    return Response.json([])
  }
  assert.equal(await checkStorage(env, fetcher), 'connected')
  assert.deepEqual(await run(env, now, fetcher), { status: 'Shopee aguardando credenciais' })
  assert.equal(calls, 2)
})

test('radar isolado só armazena rascunhos e não chama APIs de publicação', async () => {
  const env = { SUPABASE_URL: 'https://askkhthpplwfzvmmsztj.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_mock_only',
    BOT_ENABLED:'true', SHOPEE_APP_ID:'mock', SHOPEE_APP_SECRET:'mock', AUTO_PUBLISH_SITE:'true', SHOPEE_VALIDATED:'true',
    AUTO_PUBLISH_INSTAGRAM:'true', INSTAGRAM_VALIDATED:'true', INSTAGRAM_USER_ID:'123', INSTAGRAM_ACCESS_TOKEN:'mock' }
  const paths = []
  const result = await run(env, now, async (url, options) => {
    const u = new URL(url)
    paths.push(u.pathname)
    if (u.pathname.endsWith('/kr_bot_drafts')) return Response.json([])
    if (u.hostname === 'open-api.affiliate.shopee.com.br') return Response.json({data:{productOfferV2:{nodes:[node]}}})
    if (u.pathname.endsWith('/kr_bot_stage_shopee')) {
      const body = JSON.parse(options.body)
      assert.equal(body.p_offers.length, 1)
      assert.equal(body.p_publish, undefined)
      return Response.json(1)
    }
    assert.fail('chamada inesperada')
  })
  assert.deepEqual(result, {shopee:1})
  assert.deepEqual(paths,['/rest/v1/kr_bot_drafts','/graphql','/rest/v1/rpc/kr_bot_stage_shopee'])
  assert.deepEqual(await run(env, now, async () => new Response(null,{status:401})), {status:'armazenamento de rascunhos indisponível'})
})


test('ambiente dedicado recusa destino incorreto antes de transmitir chave e bloqueia publicação', async () => {
  const env = { ...configured, BOT_STORAGE_MODE: 'dedicated', SUPABASE_URL: 'https://other.supabase.co',
    AUTO_PUBLISH_SITE: 'true', AUTO_PUBLISH_INSTAGRAM: 'true', SHOPEE_VALIDATED: 'true', INSTAGRAM_VALIDATED: 'true' }
  const never = async () => assert.fail('chamada inesperada')
  assert.equal(status(env).storageMode, 'project_mismatch')
  assert.equal(status(env).siteAutoPublish, false)
  assert.equal(status(env).instagramAutoPublish, false)
  assert.equal(await checkStorage(env, never), 'configuration_invalid')
  assert.deepEqual(await run(env, now, never), { status: 'configuração do banco inválida' })
})

test('diagnóstico distingue timeout, erro de cabeçalho e normaliza URL sem expor valores', async () => {
  const env = { BOT_STORAGE_MODE: 'dedicated', SUPABASE_URL: ' https://askkhthpplwfzvmmsztj.supabase.co/ ', SUPABASE_SECRET_KEY: 'sb_secret_mock_only' }
  assert.equal(await checkStorage(env, async (url, options) => {
    assert.equal(url, 'https://askkhthpplwfzvmmsztj.supabase.co/rest/v1/kr_bot_drafts?select=id&limit=0')
    assert.equal(options.headers['User-Agent'], 'KR-Achadinhos-Bot/1.0')
    return Response.json([])
  }), 'connected')
  assert.equal(await checkStorage(env, async () => { throw new DOMException('timeout', 'TimeoutError') }), 'request_timeout')
  assert.equal(await checkStorage({...env, SUPABASE_SECRET_KEY: 'sb_secret_bad\nkey'}, async () => assert.fail('chamada inesperada')), 'configuration_invalid')
  const result = await worker.fetch({method:'GET',url:'https://bot.example/health'}, env).json()
  assert.equal(result.revision,'instagram-diagnostic-v3')
  assert.equal(result.storageMode,'dedicated')
  assert.ok(!JSON.stringify(result).includes(env.SUPABASE_SECRET_KEY))
})


test('rota de saúde utiliza fetch compatível com Workers e não segue redirecionamentos', async () => {
  const original = globalThis.fetch
  const env = { BOT_STORAGE_MODE: 'dedicated', SUPABASE_URL: 'https://askkhthpplwfzvmmsztj.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_mock_only' }
  let calls = 0
  try {
    globalThis.fetch = async function(url, options) {
      assert.equal(this, globalThis)
      assert.equal(options.redirect, 'manual')
      assert.equal(new URL(url).origin, env.SUPABASE_URL)
      calls++
      return new Response(null, {status: 302, headers:{Location:'https://other.example/'}})
    }
    const response = await worker.fetch({method:'GET', url:'https://bot.example/health/storage'}, env)
    assert.equal(response.status, 503)
    const result = await response.json()
    assert.equal(result.storageConnection, 'unexpected_redirect')
    assert.equal(result.revision, 'instagram-diagnostic-v3')
    assert.equal(calls, 1)
    assert.ok(!JSON.stringify(result).includes(env.SUPABASE_SECRET_KEY))
    globalThis.fetch = async function(url, options) {
      assert.equal(this, globalThis)
      assert.equal(options.redirect, 'manual')
      return Response.json([])
    }
    const success = await worker.fetch({method:'GET', url:'https://bot.example/health/storage'}, env)
    assert.equal(success.status, 200)
    assert.equal((await success.json()).storageConnection, 'connected')
  } finally { globalThis.fetch = original }
})


test('validação programada pausada consulta somente perfil e ofertas, RPC vazio, sem publicar', async () => {
  const env = { BOT_STORAGE_MODE: 'dedicated', SUPABASE_URL: 'https://askkhthpplwfzvmmsztj.supabase.co',
    SUPABASE_SECRET_KEY: 'sb_secret_mock_only', BOT_ENABLED:'false', BOT_VALIDATE_INTEGRATIONS:'true',
    SHOPEE_APP_ID:'mock', SHOPEE_APP_SECRET:'mock', INSTAGRAM_USER_ID:'123', INSTAGRAM_ACCESS_TOKEN:'mock',
    AUTO_PUBLISH_SITE:'true', AUTO_PUBLISH_INSTAGRAM:'true', SHOPEE_VALIDATED:'true', INSTAGRAM_VALIDATED:'true' }
  const hits = []
  const result = await validateIntegrations(env, now, async (url, options) => {
    const u = new URL(url)
    hits.push(u.pathname)
    if (u.pathname.endsWith('/kr_bot_drafts')) { assert.equal(options.method,'GET'); return Response.json([]) }
    if (u.pathname.endsWith('/kr_bot_stage_shopee')) { assert.deepEqual(JSON.parse(options.body),{p_offers:[]}); return Response.json(0) }
    if (u.hostname === 'open-api.affiliate.shopee.com.br') return Response.json({data:{productOfferV2:{nodes:[node]}}})
    assert.equal(u.hostname,'graph.instagram.com'); assert.equal(options.method,'GET'); assert.ok(u.pathname.endsWith('/123'))
    return Response.json({id:'123',username:'krachadinhospro'})
  })
  assert.deepEqual(result,{status:'validation_only',storage:'connected',storageRpc:'connected',shopee:'offers_validated',shopeeAttempts:[{keyword:'jogo de lençol',category:'casa',outcome:'connected',receivedOffers:1}],receivedOffers:1,normalizedOffers:1,eligibleOffers:1,reviewCandidates:0,radarSelected:1,discountTiers:{superOffer:0,priorityOffer:1,reviewPick:0,reviewOnly:0},instagram:'profile_verified',shopeeFieldDiagnostics:{inspectedRows:1,skippedInvalidNodes:0,images:{missing:0,invalidType:0,malformedUrl:0,nonHttps:0,credentials:0,nonDefaultPort:0,unapprovedHost:0,approvedHost:1,approvedShopeeCdn:0,rejectedShopeeCdnPath:0},prices:{invalidPrice:0,singlePrice:1,ascendingRange:0,reversedRange:0},variantReviewCandidates:0}})
  assert.deepEqual(hits,['/rest/v1/kr_bot_drafts','/rest/v1/rpc/kr_bot_stage_shopee','/graphql','/v25.0/123'])
  assert.equal(status(env).siteAutoPublish,false)
  assert.equal(status(env).instagramAutoPublish,false)
  assert.deepEqual(await run(env,now,async()=>assert.fail('run não deve chamar API')),{status:'pausado'})
  assert.equal(worker.fetch({method:'GET',url:'https://bot.example/validate'},env).status,404)
})

test('validação não roda sem autorização explícita ou no banco incorreto', async () => {
  const never=async()=>assert.fail('chamada indevida')
  assert.deepEqual(await validateIntegrations({},now,never),{status:'validação desativada'})
  assert.deepEqual(await validateIntegrations({...configured,BOT_VALIDATE_INTEGRATIONS:'true'},now,never),{status:'validação desativada'})
  assert.deepEqual(await validateIntegrations({...configured,BOT_ENABLED:'false',BOT_VALIDATE_INTEGRATIONS:'true'},now,never),{status:'validação desativada'})
})

test('Growth cria roteiro e legenda por tema e formato, sem publicar', async () => {
  const { createGrowthPlan, renderGrowthMarkdown } = await import('./growth.mjs')
  const plan = createGrowthPlan({ startDate: '2026-12-21' })
  const kinds = { reel: 'cenas', carrossel: 'slides', stories: 'quadros' }
  for (const item of plan.days) {
    assert.equal(item.state, 'draft')
    assert.equal(item.creative.kind, kinds[item.format])
    assert.deepEqual(item.creative.steps.map(s => s.position), [1, 2, 3, 4, 5])
    assert.equal(item.creative.steps[0].text, item.hook)
    assert.ok(item.creative.caption.includes(item.hook))
    assert.match(item.creative.affiliateDisclosure, /comissão/)
    assert.match(item.creative.disclosureWhen, /caso/)
    assert.ok(item.creative.steps.every(s => s.text && s.visual))
  }
  assert.equal(new Set(plan.days.map(x => x.creative.caption)).size, 7)
  const markdown = renderGrowthMarkdown(plan)
  assert.equal((markdown.match(/^## 2026-/gm) || []).length, 7)
  assert.match(markdown, /nada foi publicado/)
  assert.match(markdown, /pessoas únicas/)
  assert.match(markdown, /compatibilidade/)
})

test('Growth separa alcance médio e soma sem inferir pessoas únicas', async () => {
  const { summarizeGrowth } = await import('./growth.mjs')
  const result = summarizeGrowth([
    { postId: 'one', format: 'reel', reach: 100, saves: 2, shares: 4 },
    { postId: 'two', format: 'reel', reach: 150, saves: 3, shares: 2 },
  ])
  assert.equal(result.formats[0].reach, 250)
  assert.equal(result.formats[0].averageReachPerPost, 125)
  assert.equal(result.formats[1].averageReachPerPost, null)
  assert.match(result.reachNote, /não equivale a pessoas únicas/)
  assert.equal(result.strongestFormat, null)
})

test('Painel Growth autônomo está sincronizado com núcleo testado e bloqueia rede', async () => {
  const { readFile } = await import('node:fs/promises')
  const read = name => readFile(new URL(name, import.meta.url), 'utf8')
  const [html, template, core] = await Promise.all(['./growth-panel.html','./growth-panel.template.html','./growth-core.mjs'].map(read))
  assert.equal(html, template.replace('/* GROWTH_CORE */', () => core))
  assert.match(html, /connect-src 'none'/)
  assert.match(html, /form-action 'none'/)
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+href=/i)
  assert.match(html, /modo manual/i)
  assert.match(html, /Exportar dados JSON/)
})

test('radar prioriza economia, limita cinco e exclui conflito de ID ou link', async () => {
  const mk = (id, discount, commission = 0.1) => ({ ...node, itemId: id, priceDiscountRate: discount, commissionRate: commission, offerLink: 'https://s.shopee.com.br/' + id })
  const nodes = [mk(1, 15, 0.9), mk(2, 40), mk(3, 35), mk(4, 30), mk(5, 25), mk(6, 20),
    mk(7, 99), {...mk(7, 99), priceMin:'20.00',priceMax:'20.00'},
    mk(8, 90), {...mk(9, 90),offerLink:mk(8, 90).offerLink + '#other'}, mk(2, 40)]
  const result = await discoverShopee(configured, now, async () => Response.json({data:{productOfferV2:{nodes}}}))
  assert.deepEqual(result.map(x => x.id), [2,3,4,5,6].map(i=>'krbot-shopee-456-'+i))
})

test('Insights agendado opt-in só lê até cinco mídias e registra apenas contagens', async () => {
  const env = { BOT_STORAGE_MODE:'dedicated', SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',
    BOT_ENABLED:'false', BOT_VALIDATE_INTEGRATIONS:'true', BOT_VALIDATE_INSTAGRAM_INSIGHTS:'true',
    INSTAGRAM_USER_ID:'123', INSTAGRAM_API_VERSION:'v25.0', INSTAGRAM_INSIGHTS_ACCESS_TOKEN:'mock-insights' }
  let calls = 0
  const fetcher = async (url, options) => {
    calls++
    const u = new URL(url)
    assert.equal(u.hostname,'graph.instagram.com')
    assert.equal(options.method,'GET')
    assert.equal(options.redirect,'manual')
    assert.equal(options.headers.Authorization,'Bearer mock-insights')
    if (u.pathname.endsWith('/123')) return Response.json({id:'123',username:'krachadinhospro'})
    if (u.pathname.endsWith('/media')) {
      assert.equal(u.searchParams.get('limit'),'5')
      return Response.json({data:[{id:'456', media_type:'VIDEO',media_product_type:'REELS',timestamp:'2026-12-10T00:00:00Z'}]})
    }
    assert.ok(u.pathname.endsWith('/456/insights'))
    return Response.json({data:['reach','saved','shares'].map(name=>({name,values:[{value:5}]}))})
  }
  const result = await validateIntegrations(env,now,fetcher)
  assert.equal(result.instagramInsights,'insights_verified')
  assert.equal(result.insightsSample,1)
  assert.deepEqual(result.insightsEligibility, {listed:1,eligible:1,unsupportedFormat:0,invalidMetadata:0,duplicate:0,tooRecent:0,tooOld:0,incompleteMetrics:0,missingReach:0,missingSaved:0,missingShares:0,moreMediaAvailable:false})
  assert.equal(calls,3)
  assert.ok(!JSON.stringify(result).includes('456') && !JSON.stringify(result).includes('mock-insights'))
  const never = async () => assert.fail('rede inesperada')
  assert.equal((await validateIntegrations({...env,BOT_VALIDATE_INSTAGRAM_INSIGHTS:'false'},now,never)).instagramInsights,undefined)
  assert.equal((await validateIntegrations({...env,BOT_ENABLED:'true'},now,never)).status,'validação desativada')
  assert.equal((await validateIntegrations({...env,INSTAGRAM_INSIGHTS_ACCESS_TOKEN:''},now,never)).instagramInsights,'not_configured')
  assert.equal((await validateIntegrations(env,now,async()=>new Response(null,{status:302,headers:{Location:'https://other.example/'}}))).instagramInsights,'validation_failed')
  assert.equal((await validateIntegrations(env,now,async(url)=>url.endsWith('/123?fields=id%2Cusername')?Response.json({id:'123',username:'krachadinhospro'}):Response.json({data:[]}))).instagramInsights,'no_eligible_data')
})


test('login unificado consulta somente host Meta configurado e verifica perfil', async () => {
  const env = { BOT_STORAGE_MODE:'dedicated', SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',
    BOT_ENABLED:'false', BOT_VALIDATE_INTEGRATIONS:'true', INSTAGRAM_API_HOST:'graph.facebook.com',
    INSTAGRAM_USER_ID:'123', INSTAGRAM_ACCESS_TOKEN:'mock-only' }
  const result = await validateIntegrations(env, now, async (url, options) => {
    const u = new URL(url)
    assert.equal(u.hostname,'graph.facebook.com')
    assert.equal(u.pathname,'/v25.0/123')
    assert.equal(u.searchParams.get('fields'),'id,username')
    assert.equal(u.searchParams.has('access_token'),false)
    assert.equal(options.method,'GET')
    assert.equal(options.redirect,'manual')
    assert.equal(options.headers.Authorization,'Bearer mock-only')
    return Response.json({id:'123',username:'krachadinhospro'})
  })
  assert.equal(result.instagram,'profile_verified')
  assert.equal(result.instagramDiagnostic,undefined)
  assert.equal(status(env).instagramAutoPublish,false)
})

test('diagnóstico do Instagram não vaza mensagens, credenciais ou redirects', async () => {
  const env = { BOT_STORAGE_MODE:'dedicated', SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',
    BOT_ENABLED:'false', BOT_VALIDATE_INTEGRATIONS:'true', INSTAGRAM_API_HOST:'graph.facebook.com',
    INSTAGRAM_USER_ID:'123', INSTAGRAM_ACCESS_TOKEN:'mock-secret' }
  const check = async (response) => validateIntegrations(env, now, async () => response)
  const rejected = await check(Response.json({error:{message:'mock-secret', code:190, error_subcode:463}}, {status:400}))
  assert.equal(rejected.instagram,'validation_failed')
  assert.deepEqual(rejected.instagramDiagnostic,{reason:'api_rejected',httpStatus:400,metaCode:190,metaSubcode:463})
  assert.ok(!JSON.stringify(rejected).includes('mock-secret'))
  assert.deepEqual((await check(new Response(null,{status:302,headers:{Location:'https://evil.example/'}}))).instagramDiagnostic,
    {reason:'redirect_blocked',httpStatus:302})
  assert.deepEqual((await check(Response.json({id:'999',username:'krachadinhospro'}))).instagramDiagnostic,{reason:'profile_mismatch'})
  assert.deepEqual((await validateIntegrations({...env,INSTAGRAM_API_HOST:'evil.example'},now,async()=>assert.fail('host proibido'))).instagramDiagnostic,
    {reason:'configuration_invalid'})
  assert.deepEqual((await validateIntegrations(env,now,async()=>{throw new Error('mock-secret')})).instagramDiagnostic,
    {reason:'request_failed'})
})

test('Insights unificado usa somente o host oficial configurado e o token separado', async () => {
  const { collectGrowthInsights } = await import('./growth-insights.mjs')
  const env = {INSTAGRAM_INSIGHTS_ACCESS_TOKEN:'mock-insights', INSTAGRAM_ACCESS_TOKEN:'mock-publish',
    INSTAGRAM_API_HOST:'graph.facebook.com', INSTAGRAM_USER_ID:'123', INSTAGRAM_API_VERSION:'v25.0'}
  let calls = 0
  const sample = await collectGrowthInsights(env, async (url, opts) => {
    const u = new URL(url)
    calls++
    assert.equal(u.hostname, 'graph.facebook.com')
    assert.equal(opts.method, 'GET')
    assert.equal(opts.redirect, 'manual')
    assert.equal(opts.headers.Authorization, 'Bearer mock-insights')
    assert.ok(!url.includes('mock-insights'))
    if (u.pathname.endsWith('/123')) return Response.json({id:'123',username:'krachadinhospro'})
    if (u.pathname.endsWith('/media')) return Response.json({data:[{id:'456', media_type:'VIDEO',media_product_type:'REELS',timestamp:'2026-12-10T00:00:00Z'}]})
    assert.ok(u.pathname.endsWith('/456/insights'))
    return Response.json({data:['reach','saved','shares'].map(name=>({name,values:[{value:5}]}))})
  }, now, 5)
  assert.equal(calls,3)
  assert.equal(sample.metrics.length,1)
  await assert.rejects(collectGrowthInsights({...env,INSTAGRAM_INSIGHTS_API_HOST:'evil.example'},async()=>assert.fail('host proibido'),now),/Configuração/)
})

test('Insights agendado produz diagnóstico sanitizado e mantém publicação bloqueada', async () => {
  const env = {BOT_STORAGE_MODE:'dedicated',SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',
    BOT_ENABLED:'false',BOT_VALIDATE_INTEGRATIONS:'true',BOT_VALIDATE_INSTAGRAM_INSIGHTS:'true',
    INSTAGRAM_API_HOST:'graph.facebook.com',INSTAGRAM_USER_ID:'123',INSTAGRAM_API_VERSION:'v25.0',INSTAGRAM_INSIGHTS_ACCESS_TOKEN:'mock-insights'}
  const result = await validateIntegrations(env,now,async()=>Response.json({error:{message:'mock-insights must never leak',code:190,error_subcode:463}},{status:400}))
  assert.equal(result.instagramInsights,'validation_failed')
  assert.deepEqual(result.instagramInsightsDiagnostic,{reason:'api_rejected',stage:'profile',httpStatus:400,metaCode:190,metaSubcode:463})
  assert.ok(!JSON.stringify(result).includes('mock-insights'))
  assert.equal(status(env).instagramAutoPublish,false)
  assert.equal(status(env).instagramInsightsRevision,'eligibility-counts-v2')
  const redirect = await validateIntegrations(env,now,async()=>new Response(null,{status:302,headers:{Location:'https://evil.example'}}))
  assert.deepEqual(redirect.instagramInsightsDiagnostic,{reason:'redirect_blocked',stage:'profile',httpStatus:302})
})

test('Insights distingue idade, formato, dados ausentes e paginação sem registrar IDs', async () => {
  const env = { BOT_STORAGE_MODE:'dedicated', SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',
    BOT_ENABLED:'false', BOT_VALIDATE_INTEGRATIONS:'true', BOT_VALIDATE_INSTAGRAM_INSIGHTS:'true',
    INSTAGRAM_USER_ID:'123', INSTAGRAM_API_VERSION:'v25.0', INSTAGRAM_INSIGHTS_ACCESS_TOKEN:'mock-insights' }
  const reel = (id, age) => ({id, media_type:'VIDEO', media_product_type:'REELS', timestamp:new Date(now-age*86400000).toISOString()})
  const result = await validateIntegrations(env,now,async url => {
    const u = new URL(url)
    if (u.pathname.endsWith('/123')) return Response.json({id:'123',username:'krachadinhospro'})
    if (u.pathname.endsWith('/media')) return Response.json({data:[
      reel('987654321',1), reel('987654322',31),
      {...reel('987654323',5),media_product_type:'STORY'},
      {...reel('987654324',5),timestamp:'invalid'},
      reel('987654325',5)
    ],paging:{next:'https://other.example/secret'}})
    assert.ok(u.pathname.endsWith('/987654325/insights'))
    return Response.json({data:[{name:'reach',values:[{value:75}]},{name:'shares',values:[{value:1}]}]})
  })
  assert.equal(result.instagramInsights,'no_eligible_data')
  assert.equal(result.insightsSample,0)
  assert.deepEqual(result.insightsEligibility,{listed:5,eligible:1,unsupportedFormat:1,invalidMetadata:1,duplicate:0,tooRecent:1,tooOld:1,incompleteMetrics:1,missingReach:0,missingSaved:1,missingShares:0,moreMediaAvailable:true})
  assert.ok(!JSON.stringify(result).includes('987654325') && !JSON.stringify(result).includes('other.example') && !JSON.stringify(result).includes('mock-insights'))
})

test('radar recusa o preço mínimo de uma variante como se fosse o preço do kit inteiro', async () => {
  // Caso comercial reproduzido com identificadores, credenciais e links fictícios.
  const ranged = { ...node, itemId: 901, productName: 'Organizador de cabos (kit de 3 peças)',
    priceMin: '12.30', priceMax: '16.30', offerLink: 'https://s.shopee.com.br/test-range' }
  const fixed = { ...node, itemId: 902, productName: 'Organizador de cabos (variante única)',
    priceMin: '16.30', priceMax: '16.30', offerLink: 'https://s.shopee.com.br/test-fixed' }
  assert.equal(normalizeShopeeOffer(ranged, search, now), null)
  assert.equal(normalizeShopeeOffer(fixed, search, now).price_cents, 1630)
  const offers = await discoverShopee(configured, now, async (_url, options) => {
    const payload = JSON.parse(options.body)
    assert.match(payload.query, /productOfferV2/)
    assert.match(payload.query, /priceMin priceMax/)
    assert.doesNotMatch(payload.query, /\bprice\b/)
    return Response.json({data:{productOfferV2:{nodes:[ranged,fixed]}}})
  })
  assert.deepEqual(offers.map(x=>[x.id,x.price_cents]), [['krbot-shopee-456-902',1630]])
})

test('Shopee distingue lote vazio de ofertas descartadas sem relaxar filtros', async () => {
  const env = { BOT_STORAGE_MODE:'dedicated', SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',
    BOT_ENABLED:'false', BOT_VALIDATE_INTEGRATIONS:'true', SHOPEE_APP_ID:'123', SHOPEE_APP_SECRET:'mock-secret' }
  const check = nodes => validateIntegrations(env, now, async (url, opts) => {
    assert.equal(url, 'https://open-api.affiliate.shopee.com.br/graphql')
    assert.equal(opts.redirect, 'manual')
    return Response.json({data:{productOfferV2:{nodes}}})
  })
  const empty = await check([])
  assert.equal(empty.shopee,'api_connected_no_eligible_offers')
  assert.equal(empty.receivedOffers,0)
  assert.equal(empty.normalizedOffers,0)
  assert.equal(empty.eligibleOffers,0)
  const filtered = await check([{...node,priceMax:'99.99'}, {...node,commissionRate:0}])
  assert.equal(filtered.shopee,'api_connected_no_eligible_offers')
  assert.equal(filtered.receivedOffers,2)
  assert.equal(filtered.normalizedOffers,0)
  assert.equal(filtered.eligibleOffers,0)
  assert.deepEqual(filtered.shopeeRejections,{priceRange:1,invalidCommission:1})
  assert.equal(empty.shopeeRejections,undefined)
  assert.equal(status(env).shopeeDiagnosticRevision,'image-connect-v7')
  assert.equal(status(env).siteAutoPublish,false)
  assert.equal(status(env).instagramAutoPublish,false)
})

test('Shopee registra apenas códigos seguros de erros HTTP e GraphQL', async () => {
  const env = { BOT_STORAGE_MODE:'dedicated', SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',
    BOT_ENABLED:'false', BOT_VALIDATE_INTEGRATIONS:'true', SHOPEE_APP_ID:'123', SHOPEE_APP_SECRET:'mock-secret' }
  const check = fetcher => validateIntegrations(env, now, fetcher)
  const http = await check(async () => Response.json({errors:[{message:'mock-secret',extensions:{code:10020}}]},{status:403}))
  assert.equal(http.shopee,'validation_failed')
  assert.deepEqual(http.shopeeDiagnostic,{reason:'http_rejected',httpStatus:403,apiCode:10020})
  assert.ok(!JSON.stringify(http).includes('mock-secret'))
  const graphql = await check(async () => Response.json({errors:[{message:'mock-secret',extensions:{code:'10010'}}]}))
  assert.equal(graphql.shopee,'validation_failed')
  assert.deepEqual(graphql.shopeeDiagnostic,{reason:'graphql_rejected',httpStatus:200,apiCode:10010})
  const unsafe = await check(async () => Response.json({errors:[{message:'mock-secret',extensions:{code:'mock-secret'}}]}))
  assert.deepEqual(unsafe.shopeeDiagnostic,{reason:'graphql_rejected',httpStatus:200})
  assert.ok(!JSON.stringify([graphql,unsafe]).includes('mock-secret'))
  assert.deepEqual((await check(async()=>new Response('mock-secret',{status:502}))).shopeeDiagnostic,
    {reason:'http_rejected',httpStatus:502})
  assert.deepEqual((await check(async()=>new Response('mock-secret',{status:200}))).shopeeDiagnostic,
    {reason:'invalid_response',httpStatus:200})
  assert.deepEqual((await check(async()=>Response.json(null))).shopeeDiagnostic,{reason:'invalid_response',httpStatus:200})
  assert.deepEqual((await check(async()=>new Response(null,{status:302,headers:{Location:'https://evil.example/'}}))).shopeeDiagnostic,
    {reason:'redirect_blocked',httpStatus:302})
  assert.deepEqual((await check(async()=>{ throw new Error('mock-secret') })).shopeeDiagnostic,{reason:'request_failed'})
  assert.deepEqual((await check(async()=>{ throw new DOMException('mock-secret','TimeoutError') })).shopeeDiagnostic,{reason:'request_timeout'})
})

test('Shopee em validação troca a categoria uma única vez para erro 10000 e reassina o novo corpo', async () => {
  const env = { BOT_STORAGE_MODE:'dedicated', SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',
    BOT_ENABLED:'false', BOT_VALIDATE_INTEGRATIONS:'true', SHOPEE_APP_ID:'123', SHOPEE_APP_SECRET:'mock-secret' }
  const timestamps = [], bodies = []
  const result = await validateIntegrations(env, now, async (url, opts) => {
    assert.equal(url, 'https://open-api.affiliate.shopee.com.br/graphql')
    const ts = Number(opts.headers.Authorization.match(/Timestamp=(\d+)/)[1])
    timestamps.push(ts)
    bodies.push(JSON.parse(opts.body).query)
    assert.equal(opts.headers.Authorization, await shopeeAuthorization('123','mock-secret',opts.body,ts))
    assert.equal(opts.redirect,'manual')
    return timestamps.length === 1
      ? Response.json({errors:[{message:'mock-secret',extensions:{code:10000}}]})
      : Response.json({data:{productOfferV2:{nodes:[node]}}})
  })
  assert.equal(timestamps.length,2)
  assert.match(bodies[0], /keyword: "jogo de lençol"/)
  assert.match(bodies[1], /keyword: "garrafa térmica"/)
  assert.ok(bodies.every(query=>query.includes('limit: 12')))
  assert.notEqual(bodies[0],bodies[1])
  assert.deepEqual(result.shopeeAttempts,[
    {keyword:'jogo de lençol',category:'casa',outcome:'failed',reason:'graphql_rejected',httpStatus:200,apiCode:10000},
    {keyword:'garrafa térmica',category:'cozinha',outcome:'connected',receivedOffers:1}
  ])
  assert.ok(timestamps[1] >= timestamps[0])
  assert.equal(result.shopee,'offers_validated')
  assert.equal(result.shopeeRetried,true)
  assert.equal(result.eligibleOffers,1)
  assert.ok(!JSON.stringify(result).includes('mock-secret'))
})

test('Shopee para após segunda falha de sistema e não repete outros erros', async () => {
  const env = { BOT_STORAGE_MODE:'dedicated', SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',
    BOT_ENABLED:'false', BOT_VALIDATE_INTEGRATIONS:'true', SHOPEE_APP_ID:'123', SHOPEE_APP_SECRET:'mock-secret' }
  let calls = 0
  const fail10000 = () => Response.json({errors:[{extensions:{code:10000}}]})
  const failed = await validateIntegrations(env, now, async () => { calls++; return fail10000() })
  assert.equal(calls,2)
  assert.deepEqual(failed.shopeeDiagnostic,{reason:'graphql_rejected',httpStatus:200,apiCode:10000,retried:true})
  assert.deepEqual(failed.shopeeAttempts,[
    {keyword:'jogo de lençol',category:'casa',outcome:'failed',reason:'graphql_rejected',httpStatus:200,apiCode:10000},
    {keyword:'garrafa térmica',category:'cozinha',outcome:'failed',reason:'graphql_rejected',httpStatus:200,apiCode:10000}
  ])
  for (const code of [10010,10020,10030,10031,10035,11001]) {
    calls = 0
    const result = await validateIntegrations(env,now,async()=>{ calls++; return Response.json({errors:[{extensions:{code}}]}) })
    assert.equal(calls,1)
    assert.equal(result.shopeeDiagnostic.apiCode,code)
    assert.equal(result.shopeeDiagnostic.retried,undefined)
    assert.equal(result.shopeeAttempts.length,1)
  }
  calls = 0
  await assert.rejects(discoverShopee(configured,now,async()=>{ calls++; return fail10000() }),/graphql_rejected/)
  assert.equal(calls,1)
})


test('Shopee diagnostica individualmente os motivos sem expor dados e sem novas chamadas', async () => {
  const env = { BOT_STORAGE_MODE:'dedicated', SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',
    BOT_ENABLED:'false', BOT_VALIDATE_INTEGRATIONS:'true', SHOPEE_APP_ID:'123', SHOPEE_APP_SECRET:'mock-secret' }
  const cases = [
    [null, 'invalidNode'],
    [{...node, itemId:'not-an-id'}, 'invalidId'],
    [{...node, shopId:Number.MAX_SAFE_INTEGER+1}, 'invalidId'],
    [{...node, productName:'  '}, 'invalidName'],
    [{...node, priceMax:'30.9999'}, 'invalidPrice'],
    [{...node, priceMax:'50.00'}, 'priceRange'],
    [{...node, priceDiscountRate:'invalid'}, 'invalidDiscount'],
    [{...node, priceDiscountRate:-1}, 'invalidDiscount'],
    [{...node, commissionRate:0}, 'invalidCommission'],
    [{...node, offerLink:'https://bad.example/private-url'}, 'invalidAffiliateLink'],
    [{...node, imageUrl:'https://bad.example/private-image'}, 'invalidImage'],
    [{...node, periodEndTime:'malformed'}, 'invalidPeriod'],
    [{...node, periodStartTime:now/1000+120}, 'notStarted'],
    [{...node, periodEndTime:now/1000-1}, 'expired'],
  ]
  // Each simulated query stays within the documented batch used by the bot.
  for (const part of [cases.slice(0, 8), cases.slice(8)]) {
    const bad = part.map(([candidate]) => candidate && {...candidate, ...(candidate.productName.trim() ? {productName:'private-product'} : {})})
    const nodes = [...bad, node]
    const expected = {}
    for (const [, reason] of part) expected[reason] = (expected[reason] ?? 0) + 1
    let calls = 0
    const result = await validateIntegrations(env, now, async (url, opts) => {
      assert.equal(url,'https://open-api.affiliate.shopee.com.br/graphql')
      assert.equal(opts.method,'POST')
      calls++
      return Response.json({data:{productOfferV2:{nodes}}})
    })
    assert.equal(calls,1)
    assert.equal(result.shopee,'offers_validated')
    assert.equal(result.receivedOffers,nodes.length)
    assert.equal(result.normalizedOffers,1)
    assert.equal(result.eligibleOffers,1)
    assert.deepEqual(result.shopeeRejections,expected)
    assert.equal(Object.values(result.shopeeRejections).reduce((a,b)=>a+b,0),nodes.length-1)
    for (const forbidden of ['private-product','private-url','private-image','mock-secret',node.offerLink,node.imageUrl])
      assert.ok(!JSON.stringify(result).includes(forbidden))
    for (const candidate of bad) assert.equal(normalizeShopeeOffer(candidate,search,now),null)
  }
})

test('radar classifica os limites sem inferir escala ou preço anterior', () => {
  const cases = [[0,'reviewOnly'],[0.25,'reviewOnly'],[4.99,'reviewOnly'],[5,'reviewPick'],[9.99,'reviewPick'],[10,'priorityOffer'],[29.99,'priorityOffer'],[30,'superOffer'],[100,'superOffer']]
  for (const [value,expected] of cases) assert.equal(shopeeRadarClass(value),expected)
  for (const invalid of [undefined,null,NaN,Infinity,-1,101,'10',true]) assert.equal(shopeeRadarClass(invalid),null)
})

test('radar privado classifica 12 ofertas e mantém limite de cinco candidatos sem gravar na validação', async () => {
  const env={BOT_STORAGE_MODE:'dedicated',SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',SUPABASE_SECRET_KEY:'sb_secret_mock_only',
    BOT_ENABLED:'false',BOT_VALIDATE_INTEGRATIONS:'true',SHOPEE_APP_ID:'123',SHOPEE_APP_SECRET:'mock-secret',AUTO_PUBLISH_SITE:'true',
    AUTO_PUBLISH_INSTAGRAM:'true',SHOPEE_VALIDATED:'true',INSTAGRAM_VALIDATED:'true'}
  const unique=(discount,i)=>({...node,itemId:900+i,offerLink:'https://s.shopee.com.br/private-'+i,productName:'private-product',priceDiscountRate:discount})
  const input=[30,20,10,9,5,4,0,'',null,undefined,true,101].map(unique)
  const calls=[]
  const result=await validateIntegrations(env,now,async(url,options)=>{
    const u=new URL(url); calls.push(u.pathname)
    if(u.pathname.endsWith('/kr_bot_drafts')) return Response.json([])
    if(u.pathname.endsWith('/kr_bot_stage_shopee')) {assert.deepEqual(JSON.parse(options.body),{p_offers:[]});return Response.json(0)}
    assert.equal(u.hostname,'open-api.affiliate.shopee.com.br')
    return Response.json({data:{productOfferV2:{nodes:input}}})
  })
  assert.equal(result.shopee,'offers_validated')
  assert.equal(result.receivedOffers,12)
  assert.equal(result.normalizedOffers,7)
  assert.equal(result.eligibleOffers,3)
  assert.equal(result.reviewCandidates,2)
  assert.equal(result.radarSelected,5)
  assert.deepEqual(result.discountTiers,{superOffer:1,priorityOffer:2,reviewPick:2,reviewOnly:0})
  assert.deepEqual(result.shopeeRejections,{invalidDiscount:5})
  assert.deepEqual(calls,['/rest/v1/kr_bot_drafts','/rest/v1/rpc/kr_bot_stage_shopee','/graphql'])
  assert.ok(!JSON.stringify(result).includes('private-product')&&!JSON.stringify(result).includes('private-')&&!JSON.stringify(result).includes('mock-secret'))
  assert.equal(status(env).siteAutoPublish,false)
  assert.equal(status(env).instagramAutoPublish,false)
})

test('radar só aceita descontos baixos no fluxo dedicado e envia somente rascunhos; zero explícito não é desconto inventado',async()=>{
  const candidates=[{...node,itemId:901,priceDiscountRate:0,offerLink:'https://s.shopee.com.br/zero'},
    {...node,itemId:902,priceDiscountRate:'0.25',offerLink:'https://s.shopee.com.br/fraction'},
    {...node,itemId:903,priceDiscountRate:5,offerLink:'https://s.shopee.com.br/five'},
    {...node,itemId:904,priceDiscountRate:7,offerLink:'https://bad.example/not-allowed'},
    {...node,itemId:905,priceDiscountRate:8,commissionRate:true,offerLink:'https://s.shopee.com.br/no'}]
  const response=()=>Response.json({data:{productOfferV2:{nodes:candidates}}})
  assert.deepEqual(await discoverShopee(configured,now,async()=>response()),[])
  for(const candidate of candidates) assert.equal(normalizeShopeeOffer(candidate,search,now),null)
  const env={BOT_STORAGE_MODE:'dedicated',SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',SUPABASE_SECRET_KEY:'sb_secret_mock_only',
    BOT_ENABLED:'false',BOT_VALIDATE_INTEGRATIONS:'true',SHOPEE_APP_ID:'123',SHOPEE_APP_SECRET:'mock-secret'}
  const result=await validateIntegrations(env,now,async(url,options)=>{
    const u=new URL(url)
    if(u.pathname.endsWith('/kr_bot_drafts')) return Response.json([])
    if(u.pathname.endsWith('/kr_bot_stage_shopee')) {assert.deepEqual(JSON.parse(options.body),{p_offers:[]});return Response.json(0)}
    assert.equal(u.hostname,'open-api.affiliate.shopee.com.br');return response()
  })
  assert.equal(result.shopee,'review_candidates_found')
  assert.equal(result.eligibleOffers,0)
  assert.equal(result.reviewCandidates,3)
  assert.deepEqual(result.discountTiers,{superOffer:0,priorityOffer:0,reviewPick:1,reviewOnly:2})
  assert.deepEqual(result.shopeeRejections,{invalidAffiliateLink:1,invalidCommission:1})
  const active={...env,BOT_ENABLED:'true',AUTO_PUBLISH_SITE:'true',SHOPEE_VALIDATED:'true',AUTO_PUBLISH_INSTAGRAM:'true',INSTAGRAM_VALIDATED:'true',INSTAGRAM_USER_ID:'123',INSTAGRAM_ACCESS_TOKEN:'mock'}
  const paths=[]
  const staged=await run(active,now,async(url,options)=>{
    const u=new URL(url);paths.push(u.pathname)
    if(u.pathname.endsWith('/kr_bot_drafts')) return Response.json([])
    if(u.hostname==='open-api.affiliate.shopee.com.br') return response()
    if(u.pathname.endsWith('/kr_bot_stage_shopee')){
      const body=JSON.parse(options.body)
      assert.deepEqual(Object.keys(body),['p_offers'])
      assert.deepEqual(body.p_offers.map(x=>x.discount),[5,0.25,0])
      assert.ok(body.p_offers.every(x=>x.tags.includes('revisao')&&!x.tags.includes('oferta')))
      assert.ok(body.p_offers.every(x=>x.price_cents===3099&&x.commission===0.1))
      return Response.json(3)
    }
    assert.fail('chamada inesperada')
  })
  assert.deepEqual(staged,{shopee:3})
  assert.deepEqual(paths,['/rest/v1/kr_bot_drafts','/graphql','/rest/v1/rpc/kr_bot_stage_shopee'])
})


test('radar adaptativo usa casa como alternativa de outra categoria e preserva revisão privada', async () => {
  const env = { BOT_STORAGE_MODE:'dedicated', SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',
    SUPABASE_SECRET_KEY:'sb_secret_mock_only', BOT_ENABLED:'false', BOT_VALIDATE_INTEGRATIONS:'true',
    SHOPEE_APP_ID:'123', SHOPEE_APP_SECRET:'mock-secret', AUTO_PUBLISH_SITE:'true', AUTO_PUBLISH_INSTAGRAM:'true',
    SHOPEE_VALIDATED:'true', INSTAGRAM_VALIDATED:'true' }
  const queries=[], paths=[]
  // Next scheduled slot: escova secadora (beleza).
  const result=await validateIntegrations(env,now+1800000,async(url,opts)=>{
    const u=new URL(url); paths.push(u.pathname)
    if (u.pathname.endsWith('/kr_bot_drafts')) {assert.equal(opts.method,'GET'); return Response.json([])}
    if (u.pathname.endsWith('/kr_bot_stage_shopee')) {assert.deepEqual(JSON.parse(opts.body),{p_offers:[]});return Response.json(0)}
    assert.equal(u.hostname,'open-api.affiliate.shopee.com.br')
    queries.push(JSON.parse(opts.body).query)
    if(queries.length===1) return Response.json({errors:[{extensions:{code:'10000'},message:'private-error'}]})
    return Response.json({data:{productOfferV2:{nodes:[{...node,priceDiscountRate:5,productName:'private-product'}]}}})
  })
  assert.equal(queries.length,2)
  assert.match(queries[0], /keyword: "escova secadora"/)
  assert.match(queries[1], /keyword: "jogo de lençol"/)
  assert.equal(result.shopee,'review_candidates_found')
  assert.equal(result.reviewCandidates,1)
  assert.equal(result.eligibleOffers,0)
  assert.equal(result.radarSelected,1)
  assert.deepEqual(result.shopeeAttempts,[
    {keyword:'escova secadora',category:'beleza',outcome:'failed',reason:'graphql_rejected',httpStatus:200,apiCode:10000},
    {keyword:'jogo de lençol',category:'casa',outcome:'connected',receivedOffers:1}
  ])
  assert.deepEqual(paths,['/rest/v1/kr_bot_drafts','/rest/v1/rpc/kr_bot_stage_shopee','/graphql','/graphql'])
  for(const forbidden of ['mock-secret','private-error','private-product',node.offerLink,node.imageUrl]) assert.ok(!JSON.stringify(result).includes(forbidden))
  assert.equal(status(env).siteAutoPublish,false)
  assert.equal(status(env).instagramAutoPublish,false)
})

test('radar não amplia consultas se a resposta for válida sem candidatos ou HTTP 429/503',async()=>{
  const env = { BOT_STORAGE_MODE:'dedicated', SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',
    BOT_ENABLED:'false', BOT_VALIDATE_INTEGRATIONS:'true', SHOPEE_APP_ID:'123', SHOPEE_APP_SECRET:'mock-secret' }
  for(const httpStatus of [429,503]) {
    let calls=0
    const result=await validateIntegrations(env,now,async()=>{calls++;return Response.json({errors:[{extensions:{code:10000}}]},{status:httpStatus})})
    assert.equal(calls,1)
    assert.equal(result.shopee,'validation_failed')
    assert.equal(result.shopeeDiagnostic.retried,undefined)
    assert.deepEqual(result.shopeeAttempts,[{keyword:'jogo de lençol',category:'casa',outcome:'failed',reason:'http_rejected',httpStatus,apiCode:10000}])
  }
  let calls=0
  const result=await validateIntegrations(env,now,async()=>{calls++;return Response.json({data:{productOfferV2:{nodes:[]}}})})
  assert.equal(calls,1)
  assert.equal(result.shopee,'api_connected_no_eligible_offers')
  assert.deepEqual(result.shopeeAttempts,[{keyword:'jogo de lençol',category:'casa',outcome:'connected',receivedOffers:0}])
})

test('radar adaptativo não faz nova tentativa no modo de rascunhos ativo',async()=>{
  const env = { BOT_STORAGE_MODE:'dedicated', SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',
    SUPABASE_SECRET_KEY:'sb_secret_mock_only', BOT_ENABLED:'true', BOT_VALIDATE_INTEGRATIONS:'true',
    SHOPEE_APP_ID:'123', SHOPEE_APP_SECRET:'mock-secret',AUTO_PUBLISH_SITE:'true',AUTO_PUBLISH_INSTAGRAM:'true' }
  const paths=[]
  const result=await run(env,now,async(url)=>{
    const u=new URL(url);paths.push(u.pathname)
    if(u.pathname.endsWith('/kr_bot_drafts')) return Response.json([])
    assert.equal(u.hostname,'open-api.affiliate.shopee.com.br')
    return Response.json({errors:[{extensions:{code:10000}}]})
  })
  assert.deepEqual(paths,['/rest/v1/kr_bot_drafts','/graphql'])
  assert.equal(result.shopee,'falha na descoberta ou armazenamento de rascunhos')
  assert.deepEqual(result.shopeeDiagnostic,{stage:'discovery',reason:'graphql_rejected',httpStatus:200,apiCode:10000})
  assert.equal(status(env).siteAutoPublish,false)
  assert.equal(status(env).instagramAutoPublish,false)
})

const v6Env = { BOT_STORAGE_MODE:'dedicated', SUPABASE_URL:'https://askkhthpplwfzvmmsztj.supabase.co',
  SUPABASE_SECRET_KEY:'sb_secret_mock_only', BOT_ENABLED:'false', BOT_VALIDATE_INTEGRATIONS:'true',
  SHOPEE_APP_ID:'123', SHOPEE_APP_SECRET:'mock-secret' }

async function v6Validation(nodes, env = v6Env) {
  const paths=[]
  const result=await validateIntegrations(env,now,async(url,options)=>{
    const u=new URL(url); paths.push(u.pathname)
    if(u.pathname.endsWith('/kr_bot_drafts')) {assert.equal(options.method,'GET');return Response.json([])}
    if(u.pathname.endsWith('/kr_bot_stage_shopee')) {assert.deepEqual(JSON.parse(options.body),{p_offers:[]});return Response.json(0)}
    assert.equal(u.hostname,'open-api.affiliate.shopee.com.br')
    return Response.json({data:{productOfferV2:{nodes}}})
  })
  return {result,paths}
}

test('V6 classifica imagens independentemente do primeiro bloqueio e nunca busca imagens',async()=>{
  const values=[null,'  ',42,'cdn-image-key','http://down-br.img.susercontent.com/private',
    'https://private-user:private-password@down-br.img.susercontent.com/x',
    'https://down-br.img.susercontent.com:8443/x','https://susercontent.com.private-host.example/x',
    'https://mlstatic.com/x','https://down-br.img.susercontent.com/x', 'https://susercontent.com:443/x']
  const nodes=values.map((imageUrl,i)=>({...node,itemId:1000+i,imageUrl,priceMax:'50.00'}))
  nodes.push(null)
  const {result,paths}=await v6Validation(nodes)
  assert.deepEqual(result.shopeeRejections,{priceRange:11,invalidNode:1})
  assert.deepEqual(result.shopeeFieldDiagnostics,{
    inspectedRows:11,skippedInvalidNodes:1,
    images:{missing:2,invalidType:1,malformedUrl:1,nonHttps:1,credentials:1,nonDefaultPort:1,unapprovedHost:2,approvedHost:2,approvedShopeeCdn:0,rejectedShopeeCdnPath:0},
    prices:{invalidPrice:0,singlePrice:0,ascendingRange:11,reversedRange:0},
    variantReviewCandidates:2
  })
  assert.equal(result.normalizedOffers,0)
  assert.equal(result.eligibleOffers,0)
  assert.equal(result.reviewCandidates,0)
  assert.deepEqual(paths,['/rest/v1/kr_bot_drafts','/rest/v1/rpc/kr_bot_stage_shopee','/graphql'])
  for(const secret of ['private-user','private-password','private-host','cdn-image-key','50.00','mock-secret',node.offerLink])
    assert.ok(!JSON.stringify(result).includes(secret))
})

test('V6 separa faixas válidas, invertidas e preços inválidos, sem inferir preço ou comissão',async()=>{
  const cases=[{}, {priceMax:'50.00'}, {priceMin:'50.00'}, {priceMax:'0'},
    {priceMin:'30.999'}, {priceMax:null}, {priceMax:'50.00',commissionRate:0},
    {priceMax:'50.00',offerLink:'https://not-shopee.example/x'},
    {priceMax:'50.00',periodEndTime:now/1000-1}, {priceMax:'50.00',priceDiscountRate:0},
    {priceMax:'50.00',itemId:'invalid'}, {priceMax:'50.00',priceDiscountRate:101}]
  const nodes=cases.map((changes,i)=>({...node,itemId:2000+i,...changes}))
  const {result}=await v6Validation(nodes)
  assert.deepEqual(result.shopeeFieldDiagnostics.prices,{invalidPrice:3,singlePrice:1,ascendingRange:7,reversedRange:1})
  assert.equal(result.shopeeFieldDiagnostics.variantReviewCandidates,2)
  assert.equal(result.eligibleOffers,1)
  assert.equal(result.radarSelected,1)
  assert.equal(result.reviewCandidates,0)
  for(const n of nodes.slice(1)) assert.equal(normalizeShopeeOffer(n,search,now),null)
})

test('V6 mantém todos os preços variáveis fora do RPC mesmo com bot dedicado ativo',async()=>{
  const nodes=[{...node,priceMax:'50.00'}, {...node,itemId:2002,priceMin:'99.99'},
    {...node,itemId:2003,priceMax:'50.00',priceDiscountRate:0}]
  assert.deepEqual(await discoverShopee(configured,now,async()=>Response.json({data:{productOfferV2:{nodes}}})),[])
  const env={...v6Env,BOT_ENABLED:'true',AUTO_PUBLISH_SITE:'true',AUTO_PUBLISH_INSTAGRAM:'true',SHOPEE_VALIDATED:'true',INSTAGRAM_VALIDATED:'true'}
  const paths=[]
  const result=await run(env,now,async(url,options)=>{
    const u=new URL(url);paths.push(u.pathname)
    if(u.pathname.endsWith('/kr_bot_drafts')) return Response.json([])
    if(u.hostname==='open-api.affiliate.shopee.com.br') return Response.json({data:{productOfferV2:{nodes}}})
    if(u.pathname.endsWith('/kr_bot_stage_shopee')) {assert.deepEqual(JSON.parse(options.body),{p_offers:[]});return Response.json(0)}
    assert.fail('unexpected outbound call')
  })
  assert.deepEqual(result,{shopee:0})
  assert.ok(paths.every(p=>['/rest/v1/kr_bot_drafts','/graphql','/rest/v1/rpc/kr_bot_stage_shopee'].includes(p)))
  assert.equal(status(env).siteAutoPublish,false)
  assert.equal(status(env).instagramAutoPublish,false)
})

test('V6 diagnóstico desligado ou bot ativo não faz nenhuma chamada',async()=>{
  for(const env of [{...v6Env,BOT_VALIDATE_INTEGRATIONS:'false'},{...v6Env,BOT_ENABLED:'true'},
    {...v6Env,SUPABASE_URL:'https://other.supabase.co'}]) {
    const result=await validateIntegrations(env,now,async()=>assert.fail('unexpected call'))
    assert.deepEqual(result,{status:'validação desativada'})
  }
})

test('V6 relatório vazio tem contadores zero, sem consultas adicionais',async()=>{
  const {result,paths}=await v6Validation([])
  const d=result.shopeeFieldDiagnostics
  assert.equal(d.inspectedRows,0)
  assert.equal(d.skippedInvalidNodes,0)
  assert.equal(d.variantReviewCandidates,0)
  assert.ok(Object.values(d.images).every(n=>n===0))
  assert.ok(Object.values(d.prices).every(n=>n===0))
  assert.equal(paths.filter(p=>p==='/graphql').length,1)
})


const cfFixture = 'https://cf.shopee.com.br/file/br-test-image-123456'

test('V7 reavalia lote de 12 URLs no CDN candidato, preserva preço único e seleciona no máximo cinco',async()=>{
  // All fixture IDs, links, prices and images are simulated; no network download.
  const nodes=Array.from({length:12},(_,i)=>({...node,itemId:3000+i,offerLink:'https://s.shopee.com.br/mock-v7-'+i,
    imageUrl:cfFixture+'-'+i,priceMax:i<10?'30.99':'50.00',priceDiscountRate:i<5?15:5}))
  const {result,paths}=await v6Validation(nodes)
  assert.equal(result.receivedOffers,12)
  assert.equal(result.normalizedOffers,10)
  assert.equal(result.eligibleOffers,5)
  assert.equal(result.radarSelected,5)
  assert.deepEqual(result.shopeeRejections,{priceRange:2})
  assert.equal(result.shopeeFieldDiagnostics.images.approvedShopeeCdn,12)
  assert.equal(result.shopeeFieldDiagnostics.images.approvedHost,0)
  assert.equal(result.shopeeFieldDiagnostics.images.unapprovedHost,0)
  assert.equal(result.shopeeFieldDiagnostics.variantReviewCandidates,2)
  assert.deepEqual(paths,['/rest/v1/kr_bot_drafts','/rest/v1/rpc/kr_bot_stage_shopee','/graphql'])
  for(const forbidden of [cfFixture,'mock-v7-','mock-secret',node.productName,'30.99']) assert.ok(!JSON.stringify(result).includes(forbidden))
})

test('V7 não aceita hosts parecidos, URLs não canônicas, caminhos arbitrários ou URLs com dados adicionais',async()=>{
  const values=[
    'https://cf.shopee.com.br.evil.example/file/br-test-image-123456',
    'https://sub.cf.shopee.com.br/file/br-test-image-123456',
    'https://cf.shopee.com.br:8443/file/br-test-image-123456',
    'https://cf.shopee.com.br:443/file/br-test-image-123456',
    'https://user:pass@cf.shopee.com.br/file/br-test-image-123456',
    'http://cf.shopee.com.br/file/br-test-image-123456',
    'https://cf.shopee.com.br/redirect/br-test-image-123456',
    cfFixture+'?private-key=mock',cfFixture+'#private-fragment',cfFixture+'\n',
    'https://cf.shopee.com.br/file/../file/br-test-image-123456',
    'https://cf.shopee.com.br/file/br-test%2Fimage-123456'
  ]
  const nodes=values.map((imageUrl,i)=>({...node,itemId:3100+i,imageUrl}))
  const {result,paths}=await v6Validation(nodes)
  assert.equal(result.normalizedOffers,0)
  assert.equal(result.radarSelected,0)
  assert.deepEqual(result.shopeeRejections,{invalidImage:12})
  assert.deepEqual(result.shopeeFieldDiagnostics.images,{missing:0,invalidType:0,malformedUrl:0,nonHttps:1,
    credentials:1,nonDefaultPort:1,unapprovedHost:2,approvedHost:0,approvedShopeeCdn:0,rejectedShopeeCdnPath:7})
  assert.equal(paths.filter(x=>x==='/graphql').length,1)
  for(const forbidden of ['evil.example','private-key','private-fragment','user:pass','mock-secret']) assert.ok(!JSON.stringify(result).includes(forbidden))
})

test('V7 preserva comissão, links, desconto, validade, preço e revisões manuais',async()=>{
  const changes=[{priceDiscountRate:0},{commissionRate:0},{priceMax:'40.00'},
    {priceDiscountRate:101},{offerLink:'https://fake.example/x'},{periodEndTime:now/1000-1}]
  const nodes=changes.map((change,i)=>({...node,itemId:3200+i,imageUrl:cfFixture,...change}))
  const {result}=await v6Validation(nodes)
  assert.equal(result.shopee,'review_candidates_found')
  assert.equal(result.normalizedOffers,1)
  assert.equal(result.reviewCandidates,1)
  assert.equal(result.eligibleOffers,0)
  assert.equal(result.shopeeFieldDiagnostics.images.approvedShopeeCdn,6)
  assert.equal(result.shopeeFieldDiagnostics.variantReviewCandidates,1)
  assert.deepEqual(result.shopeeRejections,{invalidCommission:1,priceRange:1,invalidDiscount:1,invalidAffiliateLink:1,expired:1})
})

test('V7 deixa CDN novo fora do fluxo legado e preserva rascunho privado sem publicar',async()=>{
  const cfNode={...node,imageUrl:cfFixture}
  assert.equal(normalizeShopeeOffer(cfNode,search,now),null)
  assert.deepEqual(await discoverShopee(configured,now,async()=>Response.json({data:{productOfferV2:{nodes:[cfNode]}}})),[])
  const env={...v6Env,BOT_ENABLED:'true',AUTO_PUBLISH_SITE:'true',AUTO_PUBLISH_INSTAGRAM:'true',SHOPEE_VALIDATED:'true',INSTAGRAM_VALIDATED:'true'}
  const paths=[]
  const result=await run(env,now,async(url,opts)=>{
    const u=new URL(url);paths.push(u.pathname)
    if(u.pathname.endsWith('/kr_bot_drafts')) return Response.json([])
    if(u.hostname==='open-api.affiliate.shopee.com.br') return Response.json({data:{productOfferV2:{nodes:[cfNode]}}})
    if(u.pathname.endsWith('/kr_bot_stage_shopee')){
      const body=JSON.parse(opts.body)
      assert.equal(body.p_offers.length,1)
      assert.equal(body.p_offers[0].image_url,cfFixture)
      assert.equal(body.p_offers[0].affiliate_url,node.offerLink)
      assert.equal(body.p_offers[0].price_cents,3099)
      assert.equal(body.p_offers[0].commission,0.1)
      return Response.json(1)
    }
    assert.fail('unexpected outbound call')
  })
  assert.deepEqual(result,{shopee:1})
  assert.deepEqual(paths,['/rest/v1/kr_bot_drafts','/graphql','/rest/v1/rpc/kr_bot_stage_shopee'])
  assert.equal(status(env).siteAutoPublish,false)
  assert.equal(status(env).instagramAutoPublish,false)
})

const captureAt=Date.parse('2026-12-18T15:07:00.000Z')
const captureEnv={...v6Env,BOT_STORAGE_MODE:'dedicated',BOT_ENABLED:'false',AUTO_PUBLISH_SITE:'false',
  AUTO_PUBLISH_INSTAGRAM:'false',BOT_VALIDATE_INTEGRATIONS:'true',BOT_VALIDATE_INSTAGRAM_INSIGHTS:'false',
  BOT_CAPTURE_PRIVATE:'true',BOT_CAPTURE_AT:new Date(captureAt).toISOString()}
async function captureFixture(nodes,env=captureEnv,scheduled=true,options={}) {
  const calls=[],payloads=[]
  const result=await validateIntegrations(env,options.now??captureAt,async(url,opts)=>{
    const u=new URL(url); calls.push(u.pathname)
    if(u.pathname==='/rest/v1/kr_bot_drafts') return Response.json([], {status:options.storageFail?403:200})
    if(u.pathname.endsWith('/kr_bot_stage_shopee')) { assert.deepEqual(JSON.parse(opts.body),{p_offers:[]});return Response.json(0) }
    if(u.pathname==='/graphql') return Response.json({data:{productOfferV2:{nodes}}})
    if(u.pathname.endsWith('/kr_bot_capture_radar_v71')) {
      payloads.push(JSON.parse(opts.body))
      return Response.json(options.saved??true,{status:options.writeFail?403:200})
    }
    assert.fail('unexpected network')
  },scheduled)
  return {result,calls,payloads}
}
test('V7.1 captura privada registra seleção exata e todos os motivos sem expor ao log',async()=>{
  const offer=i=>({...node,itemId:5000+i,offerLink:'https://s.shopee.com.br/test-private-'+i, imageUrl:cfFixture,priceDiscountRate:30-i})
  const a=offer(0), b=offer(1), c=offer(2)
  const nodes=[a,a,b,{...b,priceMin:'31.00',priceMax:'31.00'},c,{...offer(3),offerLink:c.offerLink},
    ...[4,5,6,7,8,9].map(offer)]
  const {result,payloads,calls}=await captureFixture(nodes)
  assert.equal(result.privateCapture,'saved'); assert.equal(payloads.length,1)
  const rows=payloads[0].p_rows
  assert.equal(rows.length,12)
  assert.deepEqual(rows.filter(r=>r.status==='selected').map(r=>r.offer.id),[a,...[4,5,6,7].map(offer)].map(n=>'krbot-shopee-456-'+n.itemId))
  assert.deepEqual(rows.filter(r=>r.status==='rejected').map(r=>r.reason),['duplicate','conflict','conflict','conflict','conflict','rankingLimit','rankingLimit'])
  assert.equal(rows[0].offer.affiliate_url,a.offerLink)
  assert.equal(rows[0].review,'pending')
  assert.equal(rows[0].offer.commission,0.1)
  assert.equal(rows[0].offer.price_cents,3099)
  assert.equal(rows[0].offer.image_url,cfFixture)
  assert.equal(result.radarSelected,5)
  assert.equal(calls.filter(p=>p==='/graphql').length,1)
  for(const secret of [a.offerLink,a.productName,'krbot-shopee-',cfFixture,'test-private-']) assert.ok(!JSON.stringify(result).includes(secret))
})
test('V7.1 rejeições não guardam dados brutos ou faixas de preço',async()=>{
  const {payloads}=await captureFixture([{...node,priceMax:'50.00'},{...node,itemId:'<invalido>',offerLink:'https://fake.example/secret'},null])
  assert.deepEqual(payloads[0].p_rows,[{id:'krbot-shopee-456-123',status:'rejected',reason:'priceRange'},{id:null,status:'rejected',reason:'invalidId'},{id:null,status:'rejected',reason:'invalidNode'}])
})
test('V7.1 só grava com cron exato, opt-in e flags explicitamente desligadas',async()=>{
  for(const change of [{BOT_CAPTURE_PRIVATE:'false'},{BOT_CAPTURE_AT:'2026-12-18T15:37:00.000Z'},{AUTO_PUBLISH_SITE:'true'},
    {AUTO_PUBLISH_INSTAGRAM:undefined},{BOT_VALIDATE_INSTAGRAM_INSIGHTS:'true'},{BOT_STORAGE_MODE:undefined},{BOT_ENABLED:'true'}]){
    const {payloads}=await captureFixture([node],{...captureEnv,...change})
    assert.equal(payloads.length,0)
  }
  assert.equal((await captureFixture([node],captureEnv,false)).payloads.length,0)
  assert.equal((await captureFixture([node],captureEnv,true,{storageFail:true})).payloads.length,0)
})
test('V7.1 limita lotes, trata idempotência e falha privada sem retornar dados',async()=>{
  assert.equal((await captureFixture(Array(13).fill(node))).result.privateCapture,'batch_limit_exceeded')
  assert.equal((await captureFixture([node],captureEnv,true,{saved:false})).result.privateCapture,'already_saved')
  assert.equal((await captureFixture([node],captureEnv,true,{writeFail:true})).result.privateCapture,'failed')
  assert.equal((await captureFixture([])).payloads[0].p_rows.length,0)
})
test('V7.1 não oferece endpoint público de captura',async()=>{
  for(const path of ['/radar','/capture','/health/capture']){
    const response=await worker.fetch(new Request('https://worker.example'+path),captureEnv)
    assert.equal(response.status,404)
  }
  const response=await worker.fetch(new Request('https://worker.example/health'),captureEnv)
  const health=await response.json()
  assert.equal(health.privateRadarRevision,'private-trace-v7.1')
  assert.ok(!JSON.stringify(health).includes(captureEnv.BOT_CAPTURE_AT))
})

test('V7.1 aceita segundos reais dentro do minuto autorizado, mantendo chave canônica e horário real',async()=>{
  const actual=captureAt+37912
  const {result,payloads}=await captureFixture([node],captureEnv,true,{now:actual})
  assert.equal(result.privateCapture,'saved')
  assert.equal(payloads[0].p_run_at,new Date(captureAt).toISOString())
  assert.equal(payloads[0].p_rows[0].offer.checked_at,new Date(actual).toISOString())
  for (const offset of [-1,60000,1800000]) {
    const attempt=await captureFixture([node],captureEnv,true,{now:captureAt+offset})
    assert.deepEqual(attempt.result,{status:'capture_window_closed'})
    assert.equal(attempt.calls.length,0)
  }
})
test('V7.1 captura armada com bot ativo impede qualquer atividade no cron',async()=>{
  const old=globalThis.fetch
  try {
    globalThis.fetch=async()=>assert.fail('network forbidden')
    let promise
    worker.scheduled({scheduledTime:captureAt},{...captureEnv,BOT_ENABLED:'true'},{waitUntil:p=>promise=p})
    await promise
  }finally{globalThis.fetch=old}
})

test('cron dedicado distingue falha de armazenamento sem repetir RPC nem expor dados',async()=>{
  const env={...v6Env,BOT_ENABLED:'true',AUTO_PUBLISH_SITE:'true',AUTO_PUBLISH_INSTAGRAM:'true'}
  const paths=[]
  const result=await run(env,now,async(url)=>{
    const u=new URL(url);paths.push(u.pathname)
    if(u.pathname.endsWith('/kr_bot_drafts')) return Response.json([])
    if(u.pathname==='/graphql') return Response.json({data:{productOfferV2:{nodes:[]}}})
    if(u.pathname.endsWith('/kr_bot_stage_shopee')) return Response.json({message:'SENSITIVE-MOCK-DATA'},{status:500})
    assert.fail('chamada inesperada')
  })
  assert.deepEqual(paths,['/rest/v1/kr_bot_drafts','/graphql','/rest/v1/rpc/kr_bot_stage_shopee'])
  assert.deepEqual(result.shopeeDiagnostic,{stage:'storage',reason:'stage_failed'})
  assert.ok(!JSON.stringify(result).includes('SENSITIVE-MOCK-DATA'))
  assert.equal(status(env).siteAutoPublish,false)
  assert.equal(status(env).instagramAutoPublish,false)
})

test('cron dedicado não replica mensagem ou segredo de erro da Shopee',async()=>{
  const env={...v6Env,BOT_ENABLED:'true'}
  const calls=[]
  const result=await run(env,now,async(url)=>{
    const u=new URL(url);calls.push(u.pathname)
    if(u.pathname.endsWith('/kr_bot_drafts')) return Response.json([])
    return Response.json({errors:[{message:'SENSITIVE-MOCK-DATA',extensions:{code:'not-a-number'}}]}, {status:403})
  })
  assert.deepEqual(calls,['/rest/v1/kr_bot_drafts','/graphql'])
  assert.deepEqual(result.shopeeDiagnostic,{stage:'discovery',reason:'http_rejected',httpStatus:403})
  assert.ok(!JSON.stringify(result).includes('SENSITIVE-MOCK-DATA'))
})
