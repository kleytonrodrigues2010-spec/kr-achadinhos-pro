const ACCOUNT = 'krachadinhospro'
const ID = /^\d{1,30}$/
const DAY = 86400000
const HOSTS = ['graph.instagram.com', 'graph.facebook.com']
const validMetric = value => Number.isSafeInteger(value) && value >= 0 && value <= 100_000_000

// Somente códigos numéricos e rótulos controlados podem chegar aos logs.
export class InsightsDiagnosticError extends Error {
  constructor(message, reason, stage, response, result) {
    super(message)
    this.diagnostic = { reason, stage }
    if (Number.isInteger(response?.status)) this.diagnostic.httpStatus = response.status
    for (const [source, target] of [['code', 'metaCode'], ['error_subcode', 'metaSubcode']]) {
      const value = result?.error?.[source]
      if (Number.isSafeInteger(value) && value >= 0 && value <= 99999999) this.diagnostic[target] = value
    }
  }
}

// Somente leitura da conta própria, sem seguir redirecionamentos ou paginação.
export async function collectGrowthInsights(env, fetcher = (...args) => globalThis.fetch(...args), now = Date.now(), limit = 20) {
  const token = env.INSTAGRAM_INSIGHTS_ACCESS_TOKEN
  const id = env.INSTAGRAM_USER_ID
  const version = env.INSTAGRAM_API_VERSION
  const host = env.INSTAGRAM_INSIGHTS_API_HOST || env.INSTAGRAM_API_HOST || 'graph.instagram.com'
  if (typeof token !== 'string' || !token.trim() || /\s/.test(token) ||
      typeof id !== 'string' || !ID.test(id) || typeof version !== 'string' || !/^v\d{1,3}\.\d{1,2}$/.test(version) ||
      !HOSTS.includes(host) || !Number.isFinite(now) || !Number.isInteger(limit) || limit < 1 || limit > 20) throw new InsightsDiagnosticError('Configuração de leitura incompleta ou inválida.', 'configuration_invalid', 'configuration')

  async function get(path, params, stage) {
    const url = new URL('https://' + host + '/' + version + '/' + path)
    url.search = new URLSearchParams(params).toString()
    let response, result
    try {
      response = await fetcher(url.toString(), {
        method: 'GET', redirect: 'manual', signal: AbortSignal.timeout(10000),
        headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
      })
    } catch {
      throw new InsightsDiagnosticError('Falha de transporte na consulta Instagram.', 'request_failed', stage)
    }
    if (response.status >= 300 && response.status < 400)
      throw new InsightsDiagnosticError('Redirecionamento bloqueado.', 'redirect_blocked', stage, response)
    try { result = await response.json() } catch {
      throw new InsightsDiagnosticError('Resposta Instagram inválida (HTTP ' + response.status + ').', 'invalid_response', stage, response)
    }
    if (!response.ok || result?.error)
      throw new InsightsDiagnosticError('Instagram recusou a consulta (HTTP ' + response.status + ').', 'api_rejected', stage, response, result)
    if (!result) throw new InsightsDiagnosticError('Resposta Instagram inválida.', 'invalid_response', stage, response)
    return result
  }
  const profile = await get(id, { fields: 'id,username' }, 'profile')
  if (profile.id !== id || (typeof profile.username === 'string' ? profile.username.toLowerCase() : '') !== ACCOUNT)
    throw new InsightsDiagnosticError('Conta Instagram não corresponde ao KR Achadinhos.', 'profile_mismatch', 'profile')
  const listing = await get(id + '/media', { fields: 'id,media_type,media_product_type,timestamp', limit: String(limit) }, 'media_list')
  if (!Array.isArray(listing.data) || listing.data.length > limit) throw new InsightsDiagnosticError('Lista de mídias inválida.', 'invalid_response', 'media_list')
  const metrics = []
  let skipped = 0
  const counts = { listed: listing.data.length, eligible: 0, unsupportedFormat: 0, invalidMetadata: 0, duplicate: 0, tooRecent: 0, tooOld: 0, incompleteMetrics: 0, missingReach: 0, missingSaved: 0, missingShares: 0 }
  const seen = new Set()
  for (const post of listing.data) {
    const timestamp = Date.parse(post?.timestamp)
    const format = post?.media_product_type === 'REELS' && post.media_type === 'VIDEO' ? 'reel'
      : post?.media_product_type === 'FEED' && post.media_type === 'CAROUSEL_ALBUM' ? 'carrossel' : null
    // Exclui publicações recentes (atraso de métricas), antigas ou não comparáveis.
    let reason
    if (!format) reason = 'unsupportedFormat'
    else if (typeof post.id !== 'string' || !ID.test(post.id) || !Number.isFinite(timestamp)) reason = 'invalidMetadata'
    else if (seen.has(post.id)) reason = 'duplicate'
    else if (now - timestamp < 2 * DAY) reason = 'tooRecent'
    else if (now - timestamp > 30 * DAY) reason = 'tooOld'
    if (reason) { counts[reason]++; skipped++; continue }
    seen.add(post.id)
    counts.eligible++
    const insights = await get(post.id + '/insights', { metric: 'reach,saved,shares', period: 'lifetime' }, 'media_insights')
    if (!Array.isArray(insights.data)) throw new InsightsDiagnosticError('Resposta de métricas inválida.', 'invalid_response', 'media_insights')
    const read = name => {
      const matches = insights.data.filter(x => x?.name === name)
      const values = matches[0]?.values
      return matches.length === 1 && Array.isArray(values) && values.length === 1 && validMetric(values[0]?.value)
        ? values[0].value : null
    }
    const reach = read('reach'), saves = read('saved'), shares = read('shares')
    if (reach === null) counts.missingReach++
    if (saves === null) counts.missingSaved++
    if (shares === null) counts.missingShares++
    if ([reach, saves, shares].some(v => v === null)) { counts.incompleteMetrics++; skipped++; continue }
    metrics.push({ postId: post.id, format, reach, saves, shares, profileVisits: null, linkClicks: null })
  }
  const startDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
  return { startDate, metrics, account: '@' + ACCOUNT, skipped, counts, truncated: Boolean(listing.paging?.next),
    note: 'Amostra: até ' + limit + ' mídias, publicadas entre 2 e 30 dias atrás. Métricas acumuladas por mídia, com idades diferentes; alcance somado não equivale a pessoas únicas. Sem publicação ou previsão de alcance.' }
}

