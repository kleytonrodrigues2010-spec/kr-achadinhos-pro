/* global URL, URLSearchParams, TextEncoder, crypto, fetch, Response, console, AbortSignal */
import { collectGrowthInsights, InsightsDiagnosticError } from './growth-insights-core.mjs'

const SHOPEE_ENDPOINT = 'https://open-api.affiliate.shopee.com.br/graphql'
const DEDICATED_DB = 'https://askkhthpplwfzvmmsztj.supabase.co'
const REVISION = 'instagram-diagnostic-v3'
const RADAR_CAPTURE_REVISION = 'private-trace-v7.1'
// Requires an explicitly approved single UTC cron minute, never a public route.
// Missing flags are not treated as false for this additional write path.
function captureAllowed(env, scheduledTime) {
  if (env.BOT_STORAGE_MODE !== 'dedicated' || !dedicatedStorage(env) ||
      env.BOT_ENABLED !== 'false' || env.AUTO_PUBLISH_SITE !== 'false' ||
      env.AUTO_PUBLISH_INSTAGRAM !== 'false' || env.BOT_VALIDATE_INTEGRATIONS !== 'true' ||
      env.BOT_VALIDATE_INSTAGRAM_INSIGHTS !== 'false' || env.BOT_CAPTURE_PRIVATE !== 'true') return false
  if (!Number.isSafeInteger(scheduledTime)) return false
  const date = new Date(scheduledTime)
  if (!Number.isFinite(date.getTime()) || ![7, 37].includes(date.getUTCMinutes())) return false
  // Real Cloudflare logs show scheduledTime may include seconds. Bind to the
  // same minute only; canonical slot is used as the idempotency key.
  return env.BOT_CAPTURE_AT === new Date(Math.floor(scheduledTime / 60000) * 60000).toISOString()
}
function dedicatedStorage(env) {
  try { return new URL(env.SUPABASE_URL).origin === DEDICATED_DB } catch { return false }
}
// Cloudflare compatibility dates before 2026-12-22 may reject redirect:'error'.
// Manual mode never follows redirects, keeping credentials on the approved origin.
const runtimeFetch = (url, options) => globalThis.fetch(url, options)
const DISCOVERY_INTERVAL = 30 * 60 * 1000
const MAX_OFFER_AGE = 12 * 60 * 60 * 1000
const SEARCHES = [
  { keyword: 'jogo de lençol', category: 'casa' },
  { keyword: 'escova secadora', category: 'beleza' },
  { keyword: 'garrafa térmica', category: 'cozinha' },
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

// Candidate CDN documented in public integration examples on Shopee's own
// domain. Exact canonical URL, file key only: no arbitrary subdomains, path,
// query, fragment, credentials, explicit port, encoding or whitespace.
// This is NOT evidence of availability, image rights or permission to publish.
function shopeeCfImageAllowed(value) {
  if (typeof value !== 'string' || !/^https:\/\/cf\.shopee\.com\.br\/file\/[A-Za-z0-9_-]{12,180}$/.test(value)) return false
  try { return new URL(value).href === value } catch { return false }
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

function timestampSeconds(value) {
  if (value === undefined || value === null || value === 0 || value === '0') return 0
  if (typeof value !== 'string' && typeof value !== 'number') return NaN
  if (!/^\d{1,12}$/.test(String(value))) return NaN
  return Number(value) * 1000
}

function cents(value) {
  if (typeof value !== 'string' && typeof value !== 'number') return null
  const normalized = String(value).trim()
  if (!/^\d+([.]\d{1,2})?$/.test(normalized)) return null
  const amount = Math.round(Number(normalized) * 100)
  return Number.isSafeInteger(amount) && amount > 0 && amount <= 2147483647 ? amount : null
}

// Keep the numeric rate reported by the API; never infer a percent from a fraction,
// derive an old price, or interpret missing/null/blank/boolean values as zero.
function reportedNumber(value) {
  if (typeof value !== 'number' && typeof value !== 'string') return NaN
  if (typeof value === 'string' && !/^\d+(?:\.\d+)?$/.test(value)) return NaN
  return Number(value)
}

// Internal review classifications based on the API field, not public advertising.
export function shopeeRadarClass(rate) {
  if (!Number.isFinite(rate) || rate < 0 || rate > 100) return null
  if (rate >= 30) return 'superOffer'
  if (rate >= 10) return 'priorityOffer'
  if (rate >= 5) return 'reviewPick'
  return 'reviewOnly'
}

// First rejection only: stable, internal codes, never raw product data.
function assessShopeeOffer(node, search, now, allowReviewCandidates = false, inspectVariant = false) {
  if (!node || typeof node !== 'object') return { reason: 'invalidNode' }
  // IDs numéricos fora da precisão segura devem vir como strings da API.
  if ([node.itemId, node.shopId].some((id) => typeof id === 'number' && !Number.isSafeInteger(id))) return { reason: 'invalidId' }
  const itemId = String(node.itemId ?? '')
  const shopId = String(node.shopId ?? '')
  if (!/^\d{1,20}$/.test(itemId) || !/^\d{1,20}$/.test(shopId)) return { reason: 'invalidId' }
  if (typeof node.productName !== 'string' || !node.productName.trim()) return { reason: 'invalidName' }
  const low = cents(node.priceMin)
  const high = cents(node.priceMax)
  // O catálogo existente exibe um preço único. Importar uma faixa como preço
  // fixo poderia induzir o comprador ao erro.
  if (!low || !high) return { reason: 'invalidPrice' }
  if (low !== high && (!inspectVariant || low > high)) return { reason: 'priceRange' }
  const discount = reportedNumber(node.priceDiscountRate)
  const commission = reportedNumber(node.commissionRate)
  const radarClass = shopeeRadarClass(discount)
  if (!radarClass) return { reason: 'invalidDiscount' }
  // Only the isolated private review queue accepts lower rates.
  if (discount < 10 && !allowReviewCandidates) return { reason: 'discountBelowMinimum' }
  if (!Number.isFinite(commission) || commission <= 0 || commission > 1) return { reason: 'invalidCommission' }
  if (!allowedHttps(node.offerLink, LINK_HOSTS.shopee)) return { reason: 'invalidAffiliateLink' }
  // The supplemental host is only available to the isolated dedicated flow.
  // The legacy catalogue and Instagram publisher retain their existing allowlists.
  if (!allowedHttps(node.imageUrl, ['susercontent.com']) &&
      !(allowReviewCandidates && shopeeCfImageAllowed(node.imageUrl))) return { reason: 'invalidImage' }
  const periodStart = timestampSeconds(node.periodStartTime)
  const periodEnd = timestampSeconds(node.periodEndTime)
  if (!Number.isFinite(periodStart) || !Number.isFinite(periodEnd)) return { reason: 'invalidPeriod' }
  if (periodStart > now) return { reason: 'notStarted' }
  if (periodEnd > 0 && periodEnd < periodStart) return { reason: 'invalidPeriod' }
  if (periodEnd > 0 && periodEnd <= now) return { reason: 'expired' }
  // Diagnostic-only: an ascending range may pass all other field checks,
  // but can never become an offer, even in the private draft pipeline.
  if (low !== high) return { reason: 'priceRange', variantReview: true }
  const expiresAt = Math.min(now + MAX_OFFER_AGE, periodEnd > 0 ? periodEnd : Infinity)
  return { offer: {
    id: `krbot-shopee-${shopId}-${itemId}`,
    name: node.productName.trim().slice(0, 240),
    category: search.category,
    price_cents: low,
    description: discount < 10
      ? 'Produto para revisão privada, consultado na API de afiliados da Shopee. Confirme preço, desconto e disponibilidade na loja.'
      : 'Oferta consultada na API de afiliados da Shopee. Confira o preço e a disponibilidade na loja.',
    tags: [search.keyword, discount < 10 ? 'revisao' : 'oferta'],
    image_url: node.imageUrl,
    affiliate_url: node.offerLink,
    checked_at: new Date(now).toISOString(),
    expires_at: new Date(expiresAt).toISOString(),
    discount,
    commission,
  } }
}

// Independent field diagnostics: fixed counters only, no raw URLs, hosts,
// IDs or amounts. No image downloads or redirects.
function classifyShopeeImage(value) {
  if (value == null || (typeof value === 'string' && !value.trim())) return 'missing'
  if (typeof value !== 'string') return 'invalidType'
  let url
  try { url = new URL(value) } catch { return 'malformedUrl' }
  if (url.protocol !== 'https:') return 'nonHttps'
  if (url.username || url.password) return 'credentials'
  if (url.port) return 'nonDefaultPort'
  if (allowedHttps(value, ['susercontent.com'])) return 'approvedHost'
  if (url.hostname === 'cf.shopee.com.br') return shopeeCfImageAllowed(value) ? 'approvedShopeeCdn' : 'rejectedShopeeCdnPath'
  return 'unapprovedHost'
}

function diagnoseShopeeFields(nodes, search, now, allowReviewCandidates) {
  const images = { missing: 0, invalidType: 0, malformedUrl: 0, nonHttps: 0,
    credentials: 0, nonDefaultPort: 0, unapprovedHost: 0, approvedHost: 0, approvedShopeeCdn: 0, rejectedShopeeCdnPath: 0 }
  const prices = { invalidPrice: 0, singlePrice: 0, ascendingRange: 0, reversedRange: 0 }
  let skippedInvalidNodes = 0, variantReviewCandidates = 0
  for (const node of nodes) {
    if (!node || typeof node !== 'object' || Array.isArray(node)) {
      skippedInvalidNodes++
      continue
    }
    images[classifyShopeeImage(node.imageUrl)]++
    const low = cents(node.priceMin), high = cents(node.priceMax)
    if (!low || !high) prices.invalidPrice++
    else if (low === high) prices.singlePrice++
    else if (low > high) prices.reversedRange++
    else {
      prices.ascendingRange++
      // All other existing field checks must pass. This count is before
      // deduplication/ranking and is not a count of eligible or staged offers.
      if (assessShopeeOffer(node, search, now, allowReviewCandidates, true).variantReview)
        variantReviewCandidates++
    }
  }
  return { inspectedRows: nodes.length - skippedInvalidNodes, skippedInvalidNodes, images, prices, variantReviewCandidates }
}

export function normalizeShopeeOffer(node, search, now) {
  return assessShopeeOffer(node, search, now).offer ?? null
}

export async function shopeeAuthorization(appId, secret, body, timestamp) {
  const bytes = new TextEncoder().encode(`${appId}${timestamp}${body}${secret}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  const signature = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `SHA256 Credential=${appId}, Timestamp=${timestamp}, Signature=${signature}`
}

async function jsonRequest(url, options, fetcher) {
  const response = await fetcher(url, { ...options, redirect: 'manual', signal: AbortSignal.timeout(10000) })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return response.json()
}

// Preserve only bounded numeric API codes; never log remote messages, headers or payloads.
class ShopeeDiagnosticError extends Error {
  constructor(reason, response, data) {
    super('Shopee: ' + reason)
    this.diagnostic = { reason }
    if (Number.isInteger(response?.status) && response.status >= 100 && response.status <= 599) {
      this.diagnostic.httpStatus = response.status
    }
    const rawCode = data?.errors?.[0]?.extensions?.code ?? data?.errors?.[0]?.code ?? data?.code
    const code = typeof rawCode === 'string' && /^\d{1,7}$/.test(rawCode) ? Number(rawCode) : rawCode
    if (Number.isSafeInteger(code) && code >= 0 && code <= 9999999) this.diagnostic.apiCode = code
  }
}

async function shopeeRequest(options, fetcher) {
  let response
  try {
    response = await fetcher(SHOPEE_ENDPOINT, { ...options, redirect: 'manual', signal: AbortSignal.timeout(10000) })
  } catch (error) {
    throw new ShopeeDiagnosticError(error?.name === 'TimeoutError' || error?.name === 'AbortError'
      ? 'request_timeout' : 'request_failed')
  }
  if (response.status >= 300 && response.status < 400) throw new ShopeeDiagnosticError('redirect_blocked', response)
  let data
  try { data = await response.json() } catch {
    throw new ShopeeDiagnosticError(response.ok ? 'invalid_response' : 'http_rejected', response)
  }
  if (!response.ok) throw new ShopeeDiagnosticError('http_rejected', response, data)
  if (data?.errors?.length) throw new ShopeeDiagnosticError('graphql_rejected', response, data)
  if (!Array.isArray(data?.data?.productOfferV2?.nodes)) throw new ShopeeDiagnosticError('invalid_response', response, data)
  return data.data.productOfferV2.nodes
}

async function discoverShopeeBatch(env, now, fetcher, retrySystemError = false, allowReviewCandidates = false, attempts = null, capture = false) {
  // Defense in depth: low-rate candidates cannot enter the legacy/catalog workflow.
  allowReviewCandidates = allowReviewCandidates && dedicatedStorage(env)
  let search = SEARCHES[Math.floor(now / DISCOVERY_INTERVAL) % SEARCHES.length]
  const attempt = async (selected) => {
    // The query and signature are rebuilt together for each attempt, including fallback.
    const body = JSON.stringify({
      query: `query { productOfferV2(keyword: ${JSON.stringify(selected.keyword)}, sortType: 5, page: 1, limit: 12) { nodes { itemId shopId productName priceMin priceMax priceDiscountRate commissionRate imageUrl offerLink periodStartTime periodEndTime } } }`,
    })
    try {
      const timestamp = Math.floor(Date.now() / 1000)
      const authorization = await shopeeAuthorization(env.SHOPEE_APP_ID, env.SHOPEE_APP_SECRET, body, timestamp)
      const nodes = await shopeeRequest({
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: authorization }, body,
      }, fetcher)
      // Only predefined search terms, aggregate counts and safe diagnostic codes.
      attempts?.push({ keyword: selected.keyword, category: selected.category, outcome: 'connected', receivedOffers: nodes.length })
      return nodes
    } catch (error) {
      attempts?.push({ keyword: selected.keyword, category: selected.category, outcome: 'failed',
        ...(error instanceof ShopeeDiagnosticError ? error.diagnostic : { reason: 'unexpected_error' }) })
      throw error
    }
  }
  let nodes, retried = false
  try {
    nodes = await attempt(search)
  } catch (error) {
    // One extra read-only call, only during isolated validation, for the observed code.
    // Never repeat auth/permission, throttling, parsing or other failures.
    if (!retrySystemError || !allowReviewCandidates || !(error instanceof ShopeeDiagnosticError) ||
        error.diagnostic.reason !== 'graphql_rejected' || error.diagnostic.httpStatus !== 200 ||
        error.diagnostic.apiCode !== 10000) throw error
    retried = true
    await new Promise(resolve => setTimeout(resolve, 1500))
    // Both alternatives returned offers in earlier real cron runs. This is a fixed
    // recovery preference, not a prediction or guarantee of platform availability.
    // Choose a different category and query; do not retry the same search.
    search = search.category === 'casa' ? SEARCHES[2] : SEARCHES[0]
    try {
      nodes = await attempt(search)
    } catch (retryError) {
      if (retryError instanceof ShopeeDiagnosticError) retryError.diagnostic.retried = true
      throw retryError
    }
  }
  const normalized = [], rejectionCounts = {}, trace = []
  for (const node of nodes) {
    const { offer, reason } = assessShopeeOffer(node, search, now, allowReviewCandidates)
    if (offer) normalized.push(offer)
    else rejectionCounts[reason] = (rejectionCounts[reason] ?? 0) + 1
    if (capture && nodes.length <= 12) {
      // Only well-formed identifiers for rejected rows; no rejected raw payloads.
      const validId = (value) => (typeof value === 'string' || Number.isSafeInteger(value)) && /^\d{1,20}$/.test(String(value))
      const id = validId(node?.shopId) && validId(node?.itemId) ? `krbot-shopee-${node.shopId}-${node.itemId}` : null
      trace.push(offer ? { id: offer.id, offer } : { id, reason })
    }
  }
  const ranking = rankShopeeDetails(normalized)
  const offers = ranking.offers
  const selectedIds = new Map(offers.map((offer, index) => [offer.id, index + 1]))
  const seen = new Set()
  const privateTrace = capture && nodes.length <= 12 ? trace.map((row) => {
    if (!row.offer) return { id: row.id, status: 'rejected', reason: row.reason }
    if (ranking.conflicting.has(row.id)) return { id: row.id, status: 'rejected', reason: 'conflict' }
    if (seen.has(row.id)) return { id: row.id, status: 'rejected', reason: 'duplicate' }
    seen.add(row.id)
    const rank = selectedIds.get(row.id)
    if (!rank) return { id: row.id, status: 'rejected', reason: 'rankingLimit' }
    const { id, name, category, price_cents, image_url, affiliate_url, checked_at, expires_at, discount, commission } = row.offer
    return { id, status: 'selected', rank, offer: { id, name, category, price_cents, image_url, affiliate_url,
      checked_at, expires_at, discount, commission }, review: 'pending' }
  }) : null
  return { receivedOffers: nodes.length, normalizedOffers: normalized.length, offers, retried, rejectionCounts,
    ...(capture ? { privateTrace } : {}),
    // Only the dedicated, disabled-bot validation path supplies attempts.
    ...(attempts && retrySystemError && allowReviewCandidates
      ? { fieldDiagnostics: diagnoseShopeeFields(nodes, search, now, allowReviewCandidates) } : {}) }
}

export async function discoverShopee(env, now, fetcher = runtimeFetch) {
  return (await discoverShopeeBatch(env, now, fetcher)).offers
}

// Seleção conservadora: dados conflitantes ficam fora; economia antes da comissão.
function rankShopeeDetails(offers) {
  const byId = new Map(), conflicting = new Set(), linkOwners = new Map()
  const fields = ['name', 'price_cents', 'discount', 'commission', 'affiliate_url', 'image_url', 'expires_at']
  for (const offer of offers) {
    const link = new URL(offer.affiliate_url)
    link.hash = ''
    const key = link.href
    if (!linkOwners.has(key)) linkOwners.set(key, new Set())
    linkOwners.get(key).add(offer.id)
    const previous = byId.get(offer.id)
    if (previous && fields.some(field => previous[field] !== offer[field])) conflicting.add(offer.id)
    else if (!previous) byId.set(offer.id, offer)
  }
  for (const owners of linkOwners.values()) if (owners.size > 1) for (const id of owners) conflicting.add(id)
  const ranked = [...byId.values()].filter(offer => !conflicting.has(offer.id))
    .sort((a, b) => b.discount - a.discount || b.commission - a.commission || a.price_cents - b.price_cents || a.id.localeCompare(b.id))
    .slice(0, 5)
  return { offers: ranked, conflicting }
}

export function rankShopeeOffers(offers) {
  return rankShopeeDetails(offers).offers
}

function supabaseCredential(env) {
  const secret = typeof env.SUPABASE_SECRET_KEY === 'string' ? env.SUPABASE_SECRET_KEY.trim() : ''
  if (secret) return secret.startsWith('sb_secret_') ? { key: secret, legacy: false } : null
  // Compatibilidade temporária com instalações que ainda usam a chave JWT legada.
  const legacy = typeof env.SUPABASE_SERVICE_ROLE_KEY === 'string' ? env.SUPABASE_SERVICE_ROLE_KEY.trim() : ''
  if (!legacy || legacy.startsWith('sb_publishable_')) return null
  return { key: legacy, legacy: !legacy.startsWith('sb_secret_') }
}

function database(env, fetcher) {
  const url = new URL(String(env.SUPABASE_URL).trim())
  if (!allowedHttps(url.href, ['supabase.co']) || url.pathname !== '/' || url.search || url.hash) {
    throw new Error('URL do Supabase inválida')
  }
  const origin = url.origin
  if (env.BOT_STORAGE_MODE === 'dedicated' && origin !== DEDICATED_DB) {
    throw new Error('Projeto Supabase incompatível')
  }
  const credential = supabaseCredential(env)
  if (!credential || !/^[A-Za-z0-9._-]+$/.test(credential.key)) throw new Error('Credencial do Supabase ausente ou incompatível')
  const headers = {
    apikey: credential.key,
    'User-Agent': 'KR-Achadinhos-Bot/1.0',
    ...(credential.legacy ? { Authorization: `Bearer ${credential.key}` } : {}),
  }
  return {
    origin,
    async checkCatalog() {
      // GET com limit=0 verifica a API sem retornar registros nem gravar dados.
      // Distingue falhas de rede de respostas do gateway sem expor detalhes.
      const table = dedicatedStorage(env) ? 'kr_bot_drafts' : 'products'
      const response = await fetcher(`${origin}/rest/v1/${table}?select=id&limit=0`, {
        method: 'GET', headers, redirect: 'manual', signal: AbortSignal.timeout(10000),
      })
      if (response.ok) return 'connected'
      if (response.status >= 300 && response.status < 400) return 'unexpected_redirect'
      if (response.status === 401 || response.status === 403) return 'unauthorized'
      if (response.status === 404) return 'catalog_missing'
      if (response.status === 400) return 'catalog_incompatible'
      if (response.status === 429) return 'rate_limited'
      return 'unavailable'
    },
    async rpc(name, args = {}) {
      // A chave privilegia o código no servidor. Nunca é enviada ao navegador.
      return jsonRequest(`${origin}/rest/v1/rpc/${name}`, {
        method: 'POST',
        headers: {
          ...headers,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(args),
      }, fetcher)
    },
  }
}

export async function checkStorage(env, fetcher = runtimeFetch) {
  if (!status(env).storageConfigured) return 'not_configured'
  let db
  try { db = database(env, fetcher) } catch { return 'configuration_invalid' }
  try {
    return await db.checkCatalog()
  } catch (error) {
    return ['AbortError', 'TimeoutError'].includes(error?.name) ? 'request_timeout' : 'request_failed'
  }
}

export function instagramCaption(product) {
  const price = (product.price_cents / 100).toFixed(2).replace('.', ',')
  return [
    'Achadinho do dia - KR Achadinhos PRO',
    product.name.slice(0, 240),
    `R$ ${price} — ${PLATFORM_LABEL[product.platform]}`,
    'Confira o produto no site, pelo link da bio.',
    '#publi — Link de afiliado: posso receber comissão pela compra. Preço e disponibilidade podem mudar.',
    '#KRAchadinhosPRO #achadinhos #promocao',
  ].join('\n\n')
}

// Only allow official Meta hosts. Never follow redirects or log raw API messages.
class InstagramDiagnosticError extends Error {
  constructor(reason, response, data) {
    super('Instagram: ' + reason)
    this.diagnostic = { reason }
    if (Number.isInteger(response?.status)) this.diagnostic.httpStatus = response.status
    for (const [source, target] of [['code', 'metaCode'], ['error_subcode', 'metaSubcode']]) {
      const value = data?.error?.[source]
      if (Number.isSafeInteger(value) && value >= 0 && value <= 99999999) this.diagnostic[target] = value
    }
  }
}

function instagramApi(env, fetcher) {
  const version = env.INSTAGRAM_API_VERSION || 'v25.0'
  const userId = env.INSTAGRAM_USER_ID
  const host = env.INSTAGRAM_API_HOST || 'graph.instagram.com'
  if (!/^v\d+[.]\d+$/.test(version) || !/^\d+$/.test(userId) ||
      !['graph.instagram.com', 'graph.facebook.com'].includes(host)) {
    throw new InstagramDiagnosticError('configuration_invalid')
  }
  const base = `https://${host}/${version}`
  const headers = { Authorization: `Bearer ${env.INSTAGRAM_ACCESS_TOKEN}` }
  return {
    async call(path, params, method = 'POST') {
      const query = new URLSearchParams(params)
      const url = `${base}/${path}`
      let response
      try {
        response = await fetcher(method === 'GET' ? `${url}?${query}` : url, {
          method, headers, ...(method === 'POST' ? { body: query } : {}),
          redirect: 'manual', signal: AbortSignal.timeout(10000),
        })
      } catch {
        throw new InstagramDiagnosticError('request_failed')
      }
      if (response.status >= 300 && response.status < 400) throw new InstagramDiagnosticError('redirect_blocked', response)
      let result
      try { result = await response.json() } catch {
        throw new InstagramDiagnosticError('invalid_response', response)
      }
      if (!response.ok || result?.error) throw new InstagramDiagnosticError('api_rejected', response, result)
      return result
    },
    userId,
  }
}

async function verifiedInstagram(env, fetcher) {
  const api = instagramApi(env, fetcher)
  const profile = await api.call(api.userId, { fields: 'id,username' }, 'GET')
  if (String(profile?.id) !== api.userId || typeof profile?.username !== 'string' ||
      profile.username.toLowerCase() !== 'krachadinhospro') {
    throw new InstagramDiagnosticError('profile_mismatch')
  }
  return api
}

async function publishInstagram(env, db, fetcher, now) {
  const api = await verifiedInstagram(env, fetcher)
  const limit = Math.max(1, Math.min(4, Number.parseInt(env.INSTAGRAM_MAX_PER_DAY || '3', 10) || 3))
  const jobs = await db.rpc('kr_bot_claim_instagram', { p_daily_limit: limit })
  const job = jobs?.[0]
  if (!job) return 'sem oferta elegível'
  const update = async (state, container = null, media = null) => {
    const updated = await db.rpc('kr_bot_update_instagram', {
      p_product_id: job.product_id, p_state: state, p_container_id: container, p_media_id: media,
    })
    if (updated !== true) throw new Error('Reserva da fila não confirmada')
  }
  if (!LINK_HOSTS[job.platform] || !allowedHttps(job.affiliate_url, LINK_HOSTS[job.platform]) ||
      !imageAllowed(job.image_url, db.origin) || !Number.isInteger(job.price_cents) || job.price_cents <= 0 ||
      (job.affiliate_link_expires_at && Date.parse(job.affiliate_link_expires_at) <= now)) {
    await update('review')
    return 'oferta requer revisão'
  }
  let container = job.container_id
  try {
    if (!container) {
      // O formato de imagem aceito por esta publicação é JPEG. Usar somente
      // a imagem pública oficial do produto evita gerar arte fictícia.
      const photo = await fetcher(job.image_url, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(10000) })
      if (!photo.ok || !/^image\/jpeg\b/i.test(photo.headers.get('content-type') || '')) {
        await update('review')
        return 'imagem precisa de revisão'
      }
      const result = await api.call(`${api.userId}/media`, { image_url: job.image_url, caption: instagramCaption(job) })
      container = String(result.id ?? '')
      if (!/^\d+$/.test(container)) throw new Error('Instagram não retornou o contêiner')
      await update('ready', container)
      return 'imagem enviada; aguardando processamento'
    }
    if (!/^\d+$/.test(container)) throw new Error('Contêiner inválido')
    const result = await api.call(container, { fields: 'status_code' }, 'GET')
    if (result.status_code === 'IN_PROGRESS') {
      await update('ready', container)
      return 'aguardando processamento'
    }
    if (result.status_code !== 'FINISHED') {
      await update('review', container)
      return 'contêiner requer revisão'
    }
    // O trabalho já foi reservado no banco. Uma resposta incerta nunca
    // volta para a fila automaticamente, evitando dois posts do mesmo produto.
    const published = await api.call(`${api.userId}/media_publish`, { creation_id: container })
    const mediaId = String(published.id ?? '')
    if (!/^\d+$/.test(mediaId)) throw new Error('Instagram não confirmou a publicação')
    await update('published', container, mediaId)
    return 'publicado'
  } catch {
    await update('review', container || null)
    return 'publicação requer revisão'
  }
}

export function status(env) {
  return {
    bot: 'KR Achadinhos BOT PRO',
    revision: REVISION,
    storageMode: dedicatedStorage(env) ? 'dedicated' : env.BOT_STORAGE_MODE === 'dedicated' ? 'project_mismatch' : 'legacy_or_unconfigured',
    enabled: enabled(env.BOT_ENABLED),
    integrationValidationEnabled: !enabled(env.BOT_ENABLED) && enabled(env.BOT_VALIDATE_INTEGRATIONS),
    storageConfigured: !!(env.SUPABASE_URL && supabaseCredential(env)),
    shopeeConfigured: !!(env.SHOPEE_APP_ID && env.SHOPEE_APP_SECRET),
    shopeeDiagnosticRevision: 'image-connect-v7',
    privateRadarRevision: RADAR_CAPTURE_REVISION,
    instagramConfigured: !!(env.INSTAGRAM_USER_ID && env.INSTAGRAM_ACCESS_TOKEN),
    instagramInsightsRevision: 'eligibility-counts-v2',
    instagramInsightsConfigured: !!(env.INSTAGRAM_USER_ID && env.INSTAGRAM_INSIGHTS_ACCESS_TOKEN && env.INSTAGRAM_API_VERSION),
    siteAutoPublish: env.BOT_STORAGE_MODE !== 'dedicated' && !dedicatedStorage(env) && enabled(env.BOT_ENABLED) && enabled(env.AUTO_PUBLISH_SITE) && enabled(env.SHOPEE_VALIDATED),
    instagramAutoPublish: env.BOT_STORAGE_MODE !== 'dedicated' && !dedicatedStorage(env) && enabled(env.BOT_ENABLED) && enabled(env.AUTO_PUBLISH_INSTAGRAM) && enabled(env.INSTAGRAM_VALIDATED),
    mercadoLivre: 'cadastro pelo painel',
    tiktokShop: 'aguardando validação de acesso',
  }
}

// Only the scheduled event can opt into validation; never expose a public trigger.
export async function validateIntegrations(env, now = Date.now(), fetcher = runtimeFetch, scheduled = false) {
  const config = status(env)
  if (!config.integrationValidationEnabled || config.storageMode !== 'dedicated') return { status: 'validação desativada' }
  const capture = scheduled && captureAllowed(env, now)
  // A stale armed capture must not turn into a recurring remote diagnostic.
  if (enabled(env.BOT_CAPTURE_PRIVATE) && !capture) return { status: 'capture_window_closed' }
  const results = { status: 'validation_only', storage: await checkStorage(env, fetcher), shopee: 'not_configured', instagram: 'not_configured' }
  if (results.storage === 'connected') {
    try {
      // Empty validated batch: checks RPC authorization but cannot insert rows.
      results.storageRpc = await database(env, fetcher).rpc('kr_bot_stage_shopee', { p_offers: [] }) === 0 ? 'connected' : 'unexpected_response'
    } catch { results.storageRpc = 'failed' }
  }
  if (capture) results.privateCapture = 'storage_unavailable'
  if (config.shopeeConfigured) {
    results.shopeeAttempts = []
    try {
      const { offers, receivedOffers, normalizedOffers, retried, rejectionCounts, fieldDiagnostics, privateTrace } = await discoverShopeeBatch(env, now, fetcher, true, true, results.shopeeAttempts, capture && results.storageRpc === 'connected')
      const discountTiers = { superOffer: 0, priorityOffer: 0, reviewPick: 0, reviewOnly: 0 }
      for (const offer of offers) discountTiers[shopeeRadarClass(offer.discount)]++
      results.eligibleOffers = discountTiers.superOffer + discountTiers.priorityOffer
      results.reviewCandidates = discountTiers.reviewPick + discountTiers.reviewOnly
      results.radarSelected = offers.length
      results.discountTiers = discountTiers
      results.shopee = results.eligibleOffers ? 'offers_validated' : results.reviewCandidates ? 'review_candidates_found' : 'api_connected_no_eligible_offers'
      results.receivedOffers = receivedOffers
      results.normalizedOffers = normalizedOffers
      // Emit aggregate, fixed reason counts only; never product names, IDs, links or API fields.
      if (receivedOffers > normalizedOffers) results.shopeeRejections = rejectionCounts
      if (fieldDiagnostics) results.shopeeFieldDiagnostics = fieldDiagnostics
      if (retried) results.shopeeRetried = true
      if (capture && results.storageRpc === 'connected') {
        if (!privateTrace) results.privateCapture = 'batch_limit_exceeded'
        else {
          try {
            const saved = await database(env, fetcher).rpc('kr_bot_capture_radar_v71', {
              p_run_at: new Date(Math.floor(now / 60000) * 60000).toISOString(), p_rows: privateTrace,
            })
            results.privateCapture = saved === true ? 'saved' : saved === false ? 'already_saved' : 'unexpected_response'
          } catch { results.privateCapture = 'failed' }
        }
      }
    } catch (error) {
      results.shopee = 'validation_failed'
      if (capture) results.privateCapture = 'discovery_failed'
      results.shopeeDiagnostic = error instanceof ShopeeDiagnosticError
        ? error.diagnostic : { reason: 'unexpected_error' }
    }
  }
  if (config.instagramConfigured) {
    try {
      await verifiedInstagram(env, fetcher)
      results.instagram = 'profile_verified'
    } catch (error) {
      results.instagram = 'validation_failed'
      results.instagramDiagnostic = error instanceof InstagramDiagnosticError
        ? error.diagnostic : { reason: 'unexpected_error' }
    }
  }
  if (enabled(env.BOT_VALIDATE_INSTAGRAM_INSIGHTS)) {
    results.instagramInsights = 'not_configured'
    if (config.instagramInsightsConfigured) {
      try {
        const sample = await collectGrowthInsights(env, fetcher, now, 5)
        results.instagramInsights = sample.metrics.length ? 'insights_verified' : 'no_eligible_data'
        results.insightsSample = sample.metrics.length
        results.insightsEligibility = { ...sample.counts, moreMediaAvailable: sample.truncated }
      } catch (error) {
        results.instagramInsights = 'validation_failed'
        results.instagramInsightsDiagnostic = error instanceof InsightsDiagnosticError
          ? error.diagnostic : { reason: 'unexpected_error' }
      }
    }
  }
  return results
}

export async function run(env, now = Date.now(), fetcher = runtimeFetch) {
  const config = status(env)
  if (!config.enabled) return { status: 'pausado' }
  if (!config.storageConfigured) return { status: 'configuração do banco pendente' }
  let db
  try { db = database(env, fetcher) } catch { return { status: 'configuração do banco inválida' } }
  const results = {}
  if (dedicatedStorage(env)) {
    // O banco isolado só recebe rascunhos; nenhuma ação no catálogo ou Instagram.
    if (await db.checkCatalog() !== 'connected') return { status: 'armazenamento de rascunhos indisponível' }
    if (!config.shopeeConfigured) return { status: 'Shopee aguardando credenciais' }
    let batch
    try {
      // Keep the active scheduled path at one Shopee API request.
      batch = await discoverShopeeBatch(env, now, fetcher, false, true)
    } catch (error) {
      results.shopee = 'falha na descoberta ou armazenamento de rascunhos'
      results.shopeeDiagnostic = { stage: 'discovery',
        ...(error instanceof ShopeeDiagnosticError ? error.diagnostic : { reason: 'unexpected_error' }) }
      return results
    }
    try {
      // RPC is isolated; all rows remain private drafts, including lower-rate candidates.
      results.shopee = await db.rpc('kr_bot_stage_shopee', { p_offers: batch.offers })
    } catch {
      results.shopee = 'falha na descoberta ou armazenamento de rascunhos'
      results.shopeeDiagnostic = { stage: 'storage', reason: 'stage_failed' }
    }
    return results
  }
  // A limpeza não depende das APIs das lojas: ofertas antigas são ocultadas.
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
  if (config.instagramConfigured) {
    try {
      if (config.instagramAutoPublish) results.instagram = await publishInstagram(env, db, fetcher, now)
      else {
        await verifiedInstagram(env, fetcher)
        results.instagram = 'perfil confirmado; publicação bloqueada'
      }
    } catch {
      results.instagram = 'fila indisponível; confira as credenciais e o banco'
    }
  }
  return results
}

export default {
  fetch(request, env) {
    const url = new URL(request.url)
    // Diagnóstico temporário, somente durante a preparação, sem chamar o agendador.
    if (request.method === 'GET' && url.pathname === '/health/storage' && !enabled(env.BOT_ENABLED)) {
      return checkStorage(env).then(storageConnection => Response.json({
        ...status(env), storageConnection,
      }, { status: storageConnection === 'connected' ? 200 : 503, headers: { 'Cache-Control': 'no-store' } }))
    }
    if (request.method !== 'GET' || url.pathname !== '/health') {
      return new Response('Not found', { status: 404 })
    }
    return Response.json(status(env), { headers: { 'Cache-Control': 'no-store' } })
  },
  scheduled(event, env, ctx) {
    ctx.waitUntil((enabled(env.BOT_CAPTURE_PRIVATE) || status(env).integrationValidationEnabled ? validateIntegrations(env, event.scheduledTime, runtimeFetch, true) : run(env, event.scheduledTime)).then((result) => console.log(JSON.stringify(result))).catch(() => {
      console.error('KR BOT: execução interrompida; confira o serviço de banco e a configuração.')
    }))
  },
}


