/* global URL, URLSearchParams, TextEncoder, crypto, fetch, Response, console */
const SHOPEE_ENDPOINT = 'https://open-api.affiliate.shopee.com.br/graphql'
const DISCOVERY_INTERVAL = 30 * 60 * 1000
const MAX_OFFER_AGE = 12 * 60 * 60 * 1000
const SEARCHES = [
  { keyword: 'jogo de len�ol', category: 'casa' },
  { keyword: 'escova secadora', category: 'beleza' },
  { keyword: 'garrafa t�rmica', category: 'academia' },
  { keyword: 'air fryer', category: 'cozinha' },
  { keyword: 'suporte celular moto', category: 'automotivo' },
  { keyword: 'fone bluetooth', category: 'tecnologia' },
]
const LINK_HOSTS = {
  shopee: ['shopee.com.br', 'shope.ee'],
  'mercado-livre': ['mercadolivre.com.br', 'mercadolivre.com', 'meli.la'],
  'tiktok-shop': ['tiktok.com', 'tiktokshop.com'],
}
const IMAGE_HOSTS = ['susercontent.com', 'mlstatic.com', 'ibyteimg.com', 'tiktokcdn.com', 'tiktokcdn-us.com']
const PLATFORM_LABEL = { shopee: 'Shopee', 'mercado-livre': 'Mercado Livre', 'tiktok-shop': 'TikTok Shop' }

function enabled(value) {
  return value === 'true'
}

function allowedHttps(value, hosts) {
  if (typeof value !== 'string') return false
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password && !url.port &&
      hosts.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`))
  } catch {
    return false
  }
}

function imageAllowed(value, supabaseOrigin) {
  if (allowedHttps(value, IMAGE_HOSTS)) return true
  try {
    const url = new URL(value)
    return url.origin === supabaseOrigin && !url.username && !url.password &&
      url.pathname.startsWith('/storage/v1/object/public/product-images/')
  } catch {
    return false
  }
}

function cents(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return null
  const normalized = String(value).trim()
  if (!/^\d+([.]\d{1,2})?$/.test(normalized)) return null
  const amount = Math.round(Number(normalized) * 100)
  return Number.isSafeInteger(amount) && amount > 0 && amount <= 2147483647 ? amount : null
}

export function normalizeShopeeOffer(node, search, now) {
  if (!node || typeof node !== 'object') return null
  const itemId = String(node.itemId ?? '')
  const shopId = String(node.shopId ?? '')
  if (!/^\d{1,20}$/.test(itemId) || !/^\d{1,20}$/.test(shopId)) return null
  if (typeof node.productName !== 'string' || !node.productName.trim()) return null
  const low = cents(node.priceMin)
  const high = cents(node.priceMax)
  // O cat�logo existente exibe um pre�o �nico. Importar uma faixa como pre�o
  // fixo poderia induzir o comprador ao erro.
  if (!low || low !== high) return null
  const discount = Number(node.priceDiscountRate)
  const commission = Number(node.commissionRate)
  if (!Number.isFinite(discount) || discount < 10 || discount > 100 ||
      !Number.isFinite(commission) || commission <= 0 || commission > 1) return null
  if (!allowedHttps(node.offerLink, LINK_HOSTS.shopee) || !allowedHttps(node.imageUrl, ['susercontent.com'])) return null
  const periodStart = Number(node.periodStartTime) * 1000
  const periodEnd = Number(node.periodEndTime) * 1000
  if (periodStart > now || (periodEnd > 0 && periodEnd <= now)) return null
  const expiresAt = Math.min(now + MAX_OFFER_AGE, periodEnd > 0 ? periodEnd : Infinity)
  return {
    id: `krbot-shopee-${shopId}-${itemId}`,
    name: node.productName.trim().slice(0, 240),
    category: search.category,
    price_cents: low,
    description: 'Oferta consultada na API de afiliados da Shopee. Confira o pre�o e a disponibilidade na loja.',
    tags: [search.keyword, 'oferta'],
    image_url: node.imageUrl,
    affiliate_url: node.offerLink,
    checked_at: new Date(now).toISOString(),
    expires_at: new Date(expiresAt).toISOString(),
    discount,
    commission,
  }
}

export async function shopeeAuthorization(appId, secret, body, timestamp) {
  const bytes = new TextEncoder().encode(`${appId}${timestamp}${body}${secret}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const signature = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `SHA256 Credential=${appId}, Timestamp=${timestamp}, Signature=${signature}`
}

async function jsonRequest(url, options, fetcher) {
  const response = await fetcher(url, { ...options, redirect: 'error' })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

export async function discoverShopee(env, now, fetcher = fetch) {
  const search = SEARCHES[Math.floor(now / DISCOVERY_INTERVAL) % SEARCHES.length]
  const body = JSON.stringify({
    query: `query { productOfferV2(keyword: ${JSON.stringify(search.keyword)}, sortType: 5, page: 1, limit: 12) { nodes { itemId shopId productName priceMin priceMax priceDiscountRate commissionRate imageUrl offerLink periodStartTime periodEndTime } } }`,
  })
  const timestamp = Math.floor(now / 1000)
  const authorization = await shopeeAuthorization(env.SHOPEE_APP_ID, env.SHOPEE_APP_SECRET, body, timestamp)
  const data = await jsonRequest(SHOPEE_ENDPOINT, {
    method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: authorization }, body,
  }, fetcher)
  if (data.errors?.length || !Array.isArray(data.data?.productOfferV2?.nodes)) throw new Error('Resposta da Shopee inv�lida ou acesso n�o autorizado')
  const byId = new Map()
  for (const node of data.data.productOfferV2.nodes) {
    const offer = normalizeShopeeOffer(node, search, now)
    if (offer) byId.set(offer.id, offer)
  }
  return [...byId.values()].sort((a, b) => b.commission - a.commission || b.discount - a.discount).slice(0, 5)
}

function database(env, fetcher) {
  const url = new URL(env.SUPABASE_URL)
  if (!allowedHttps(url.href, ['supabase.co']) || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('URL do Supabase inv�lida')
  }
  const origin = url.origin
  return {
    origin,
    async rpc(name, args = {}) {
      // A chave privilegia o c�digo no servidor. Nunca � enviada ao navegador.
      return jsonRequest(`${origin}/rest/v1/rpc/${name}`, {
        method: 'POST',
        headers: {
          apikey: env.SUPABASE_SERVICE_ROLE_KEY,
          Authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(args),
      }, fetcher)
    },
  }
}

export function instagramCaption(product) {
  const price = (product.price_cents / 100).toFixed(2).replace('.', ',')
  return [
    '? Achadinho do dia - KR Achadinhos PRO',
    product.name.slice(0, 240),
    `?? R$ ${price} � ${PLATFORM_LABEL[product.platform]}`,
    '?? Confira o produto no site, pelo link da bio.',
    '#publi � Link de afiliado: posso receber comiss�o pela compra. Pre�o e disponibilidade podem mudar.',
    '#KRAchadinhosPRO #achadinhos #promocao',
  ].join('\n\n')
}

function instagramApi(env, fetcher) {
  const version = env.INSTAGRAM_API_VERSION || 'v25.0'
  const userId = env.INSTAGRAM_USER_ID
  if (!/^v\d+[.]\d+$/.test(version) || !/^\d+$/.test(userId)) throw new Error('Configura��o do Instagram inv�lida')
  const base = `https://graph.instagram.com/${version}`
  const headers = { Authorization: `Bearer ${env.INSTAGRAM_ACCESS_TOKEN}` }
  return {
    async call(path, params, method = 'POST') {
      const query = new URLSearchParams(params)
      const url = `${base}/${path}`
      const result = await jsonRequest(method === 'GET' ? `${url}?${query}` : url, {
        method, headers, ...(method === 'POST' ? { body: query } : {}),
      }, fetcher)
      if (result.error) throw new Error('Instagram recusou a solicita��o')
      return result
    },
    userId,
  }
}

async function publishInstagram(env, db, fetcher, now) {
  const api = instagramApi(env, fetcher)
  const profile = await api.call(api.userId, { fields: 'id,username' }, 'GET')
  if (profile.username?.toLowerCase() !== 'krachadinhospro') throw new Error('Perfil do Instagram n�o confirmado')
  const limit = Math.max(1, Math.min(4, Number.parseInt(env.INSTAGRAM_MAX_PER_DAY || '3', 10) || 3))
  const jobs = await db.rpc('kr_bot_claim_instagram', { p_daily_limit: limit })
  const job = jobs?.[0]
  if (!job) return 'sem oferta eleg�vel'
  const update = (state, container = null, media = null) => db.rpc('kr_bot_update_instagram', {
    p_product_id: job.product_id,
    p_state: state,
    p_container_id: container,
    p_media_id: media,
  })
  if (!LINK_HOSTS[job.platform] || !allowedHttps(job.affiliate_url, LINK_HOSTS[job.platform]) ||
      !imageAllowed(job.image_url, db.origin) || !Number.isInteger(job.price_cents) || job.price_cents <= 0 ||
      (job.affiliate_link_expires_at && Date.parse(job.affiliate_link_expires_at) <= now)) {
    await update('review')
    return 'oferta requer revis�o'
  }
  let container = job.container_id
  try {
    if (!container) {
      // O formato de imagem aceito por esta publica��o � JPEG. Usar somente
      // a imagem p�blica oficial do produto evita gerar arte fict�cia.
      const photo = await fetcher(job.image_url, { method: 'HEAD', redirect: 'error' })
      if (!photo.ok || !/^image\/jpeg\b/i.test(photo.headers.get('content-type') || '')) {
        await update('review')
        return 'imagem precisa de revis�o'
      }
      const result = await api.call(`${api.userId}/media`, { image_url: job.image_url, caption: instagramCaption(job) })
      container = String(result.id ?? '')
      if (!/^\d+$/.test(container)) throw new Error('Instagram n�o retornou o cont�iner')
      await update('ready', container)
      return 'imagem enviada; aguardando processamento'
    }
    if (!/^\d+$/.test(container)) throw new Error('Cont�iner inv�lido')
    const result = await api.call(container, { fields: 'status_code' }, 'GET')
    if (result.status_code === 'IN_PROGRESS') {
      await update('ready', container)
      return 'aguardando processamento'
    }
    if (result.status_code !== 'FINISHED') {
      await update('review', container)
      return 'cont�iner requer revis�o'
    }
    // O trabalho j� foi reservado no banco. Uma resposta incerta nunca
    // volta para a fila automaticamente, evitando dois posts do mesmo produto.
    const published = await api.call(`${api.userId}/media_publish`, { creation_id: container })
    const mediaId = String(published.id ?? '')
    if (!/^\d+$/.test(mediaId)) throw new Error('Instagram n�o confirmou a publica��o')
    await update('published', container, mediaId)
    return 'publicado'
  } catch {
    await update('review', container || null)
    return 'publica��o requer revis�o'
  }
}

export function status(env) {
  return {
    bot: 'KR Achadinhos BOT PRO',
    enabled: enabled(env.BOT_ENABLED),
    storageConfigured: !!(env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY),
    shopeeConfigured: !!(env.SHOPEE_APP_ID && env.SHOPEE_APP_SECRET),
    instagramConfigured: !!(env.INSTAGRAM_USER_ID && env.INSTAGRAM_ACCESS_TOKEN),
    siteAutoPublish: enabled(env.AUTO_PUBLISH_SITE),
    instagramAutoPublish: enabled(env.AUTO_PUBLISH_INSTAGRAM),
    mercadoLivre: 'cadastro pelo painel',
    tiktokShop: 'aguardando valida��o de acesso',
  }
}

export async function run(env, now = Date.now(), fetcher = fetch) {
  const config = status(env)
  if (!config.enabled) return { status: 'pausado' }
  if (!config.storageConfigured) return { status: 'configura��o do banco pendente' }
  const db = database(env, fetcher)
  const results = {}
  // A limpeza n�o depende das APIs das lojas: ofertas antigas s�o ocultadas.
  results.expired = await db.rpc('kr_bot_expire_offers')
  if (config.shopeeConfigured) {
    try {
      const offers = await discoverShopee(env, now, fetcher)
      results.shopee = await db.rpc('kr_bot_ingest_shopee', {
        p_offers: offers,
        p_publish: config.siteAutoPublish,
      })
    } catch {
      results.shopee = 'falha na descoberta ou no armazenamento; confira as credenciais e o banco'
    }
  }
  if (config.instagramConfigured && config.instagramAutoPublish) {
    try {
      results.instagram = await publishInstagram(env, db, fetcher, now)
    } catch {
      results.instagram = 'fila indispon�vel; confira as credenciais e o banco'
    }
  }
  return results
}

export default {
  fetch(request, env) {
    const url = new URL(request.url)
    if (request.method !== 'GET' || url.pathname !== '/health') {
      return new Response('Not found', { status: 404 })
    }
    return Response.json(status(env), { headers: { 'Cache-Control': 'no-store' } })
  },
  scheduled(event, env, ctx) {
    ctx.waitUntil(run(env, event.scheduledTime).then((result) => console.log(JSON.stringify(result))).catch(() => {
      console.error('KR BOT: execu��o interrompida; confira o servi�o de banco e a configura��o.')
    }))
  },
}
