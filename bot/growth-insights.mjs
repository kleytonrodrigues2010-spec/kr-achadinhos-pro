import { pathToFileURL } from 'node:url'

const ACCOUNT = 'krachadinhospro'
const ID = /^\d{1,30}$/
const DAY = 86400000
const validMetric = value => Number.isSafeInteger(value) && value >= 0 && value <= 100_000_000

// Execução local e manual: não é chamada pelo Worker nem pelo cron.
export async function collectGrowthInsights(env, fetcher = fetch, now = Date.now()) {
  const token = env.INSTAGRAM_INSIGHTS_ACCESS_TOKEN
  const id = env.INSTAGRAM_USER_ID
  const version = env.INSTAGRAM_API_VERSION
  if (typeof token !== 'string' || !token.trim() || /\s/.test(token) ||
      typeof id !== 'string' || !ID.test(id) || typeof version !== 'string' || !/^v\d{1,3}\.\d{1,2}$/.test(version) ||
      !Number.isFinite(now)) throw new Error('Configuração de leitura incompleta ou inválida.')

  async function get(path, params) {
    const url = new URL('https://graph.instagram.com/' + version + '/' + path)
    url.search = new URLSearchParams(params).toString()
    let response, result
    try {
      response = await fetcher(url.toString(), {
        method: 'GET', redirect: 'error', signal: AbortSignal.timeout(10000),
        headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
      })
    } catch {
      throw new Error('Falha de transporte na consulta Instagram.')
    }
    if (!response.ok) throw new Error('Instagram recusou a consulta (HTTP ' + response.status + ').')
    try { result = await response.json() } catch { throw new Error('Resposta Instagram inválida.') }
    if (!result || result.error) throw new Error('Instagram retornou erro de consulta.')
    return result
  }
  const profile = await get(id, { fields: 'id,username' })
  if (profile.id !== id || profile.username?.toLowerCase() !== ACCOUNT)
    throw new Error('Conta Instagram não corresponde ao KR Achadinhos.')
  const listing = await get(id + '/media', { fields: 'id,media_type,media_product_type,timestamp', limit: '20' })
  if (!Array.isArray(listing.data) || listing.data.length > 20) throw new Error('Lista de mídias inválida.')
  const metrics = []
  let skipped = 0
  const seen = new Set()
  for (const post of listing.data) {
    const timestamp = Date.parse(post?.timestamp)
    const format = post?.media_product_type === 'REELS' && post.media_type === 'VIDEO' ? 'reel'
      : post?.media_product_type === 'FEED' && post.media_type === 'CAROUSEL_ALBUM' ? 'carrossel' : null
    // Exclui publicações recentes (atraso de métricas), antigas ou não comparáveis.
    if (!format || typeof post.id !== 'string' || !ID.test(post.id) || seen.has(post.id) ||
        !Number.isFinite(timestamp) || now - timestamp < 2 * DAY || now - timestamp > 30 * DAY) {
      skipped++
      continue
    }
    seen.add(post.id)
    const insights = await get(post.id + '/insights', { metric: 'reach,saved,shares', period: 'lifetime' })
    if (!Array.isArray(insights.data)) throw new Error('Resposta de métricas inválida.')
    const read = name => {
      const matches = insights.data.filter(x => x?.name === name)
      const values = matches[0]?.values
      return matches.length === 1 && Array.isArray(values) && values.length === 1 && validMetric(values[0]?.value)
        ? values[0].value : null
    }
    const reach = read('reach'), saves = read('saved'), shares = read('shares')
    if ([reach, saves, shares].some(v => v === null)) { skipped++; continue }
    metrics.push({ postId: post.id, format, reach, saves, shares, profileVisits: null, linkClicks: null })
  }
  const startDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
  return { startDate, metrics, account: '@' + ACCOUNT, skipped, truncated: Boolean(listing.paging?.next),
    note: 'Amostra manual: até 20 mídias, publicadas entre 2 e 30 dias atrás. Métricas acumuladas por mídia, com idades diferentes; alcance somado não equivale a pessoas únicas. Sem publicação ou previsão de alcance.' }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await collectGrowthInsights(process.env), null, 2))
  } catch {
    console.error('Consulta Instagram não concluída. Confira configuração, conta, permissões e disponibilidade da API.')
    process.exitCode = 1
  }
}
