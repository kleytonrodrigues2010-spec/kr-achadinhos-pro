// Private, offline planning only. No requests, database writes or publishing.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const PLATFORMS = ['shopee', 'mercado-livre', 'tiktok-shop', 'magalu']
const HOSTS = {
  shopee: ['shopee.com.br', 'shope.ee'],
  'mercado-livre': ['mercadolivre.com.br', 'mercadolivre.com', 'meli.la'],
  'tiktok-shop': ['tiktok.com', 'tiktokshop.com'],
  // Conservative initial allowlist: only the official Influenciador web domains.
  // Other link formats must be independently verified before adding them.
  magalu: ['magazinevoce.com.br', 'influenciadormagalu.com.br'],
}
const LABELS = { shopee: 'Shopee', 'mercado-livre': 'Mercado Livre', 'tiktok-shop': 'TikTok Shop', magalu: 'Magalu' }
const AUDIENCES = {
  casa: 'Pessoas que querem organizar a casa e aproveitar melhor o espaço.',
  cozinha: 'Pessoas que procuram praticidade no preparo e organização da cozinha.',
  beleza: 'Pessoas interessadas em organizar ou simplificar a rotina de beleza.',
  tecnologia: 'Pessoas comparando acessórios para seu aparelho e orçamento.',
  academia: 'Pessoas procurando acessórios ou roupas para treinar.',
  moda: 'Pessoas comparando opções de peças para o dia a dia.',
}
const TTL = 2 * 60 * 60 * 1000
const text = s => typeof s === 'string' && s.trim() === s && s.length > 0 && s.length <= 240 && !/[\x00-\x1f\x7f]/.test(s)
const price = n => Number.isSafeInteger(n) && n > 0 && n <= 2147483647
const brl = n => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n / 100)
function validUrl(value, hosts) {
  try {
    const u = new URL(value)
    return typeof value === 'string' && value.trim() === value && u.protocol === 'https:' && !u.username && !u.password && !u.port &&
      (!hosts || hosts.some(h => u.hostname === h || u.hostname.endsWith('.' + h)))
  } catch { return false }
}

function validMagaluProductLink(value) {
  if (!validUrl(value, HOSTS.magalu)) return false
  const url = new URL(value)
  // A storefront home URL is useful for general promotion, not an individual offer.
  return url.pathname.split('/').filter(Boolean).length >= 2
}

function inspect(product, check, now) {
  const { id, platform, name, category, price_cents, affiliate_url, image_url } = product
  const pending = []
  const observed = Date.parse(check?.verified_at)
  const expiry = product.affiliate_link_expires_at == null ? Infinity : Date.parse(product.affiliate_link_expires_at)
  const radarExpiry = product.expires_at == null ? Infinity : Date.parse(product.expires_at)
  const recorded = product.checked_at == null ? -Infinity : Date.parse(product.checked_at)
  if (!validUrl(affiliate_url, HOSTS[platform]) || !(expiry > now) || (platform === 'tiktok-shop' && expiry === Infinity)) pending.push('link_invalid_or_expired')
  if (!(radarExpiry > now) || !(recorded <= now)) pending.push('radar_expired_or_invalid')
  if (!Number.isFinite(observed) || observed > now || now - observed >= TTL || observed < recorded || check?.source !== platform) pending.push('fresh_official_check')
  if (check?.name !== name || check?.product_identity_confirmed !== true || check?.title_claims_confirmed !== true) pending.push('product_identity_and_claims')
  if (!price(price_cents) || check?.price_cents !== price_cents || check?.variant_confirmed !== true || check?.price_unconditional !== true || check?.coupon_required !== false || check?.payment_condition_required !== false) pending.push('price_and_variant')
  if (check?.in_stock !== true || check?.purchase_enabled !== true) pending.push('stock_and_purchase')
  if (check?.affiliate_url !== affiliate_url || check?.affiliate_confirmed !== true) pending.push('affiliate_ownership')
  if (check?.commission_confirmed !== true || !Number.isFinite(check?.commission_rate) || check.commission_rate <= 0 || check.commission_rate > 1) pending.push('commission')
  if (!validUrl(image_url) || check?.image_url !== image_url || check?.image_rights_confirmed !== true) pending.push('image_and_rights')
  if (platform === 'magalu') {
    if (check?.magalu_account_active !== true) pending.push('magalu_account_approval')
    if (!validMagaluProductLink(affiliate_url) || check?.magalu_link_generated_officially !== true || check?.magalu_link_kind !== 'product') pending.push('magalu_product_link')
    if (check?.magalu_organic_only !== true || check?.magalu_no_spam !== true || check?.magalu_independent_disclosure !== true) pending.push('magalu_organic_rules')
    if (check?.magalu_media_unmodified !== true || check?.magalu_brand_permission_confirmed !== true) pending.push('magalu_media_rules')
  }
  const result = { id, platform, name, registered_price_cents: price(price_cents) ? price_cents : null,
    audience_hypothesis: AUDIENCES[category] ?? 'Pessoas interessadas no uso prático do produto; validar com métricas reais.',
    state: pending.length ? 'pending_review' : 'draft_for_owner_review', pending }
  if (!pending.length) {
    const disclosure = platform === 'magalu'
      ? 'Publicidade | Sou afiliado independente e posso receber comissão pela compra. Preço e disponibilidade sujeitos a alteração.'
      : 'Publicidade | Link de afiliado: posso receber comissão. Preço e disponibilidade sujeitos a alteração.'
    const line = `${name} — ${brl(price_cents)} na consulta. Confira a variante, o frete e a oferta em ${LABELS[platform]}.`
    result.review_valid_until = new Date(Math.min(expiry, radarExpiry, observed + TTL)).toISOString()
    result.campaign = {
      feed: `${line}\nConfira a oferta: ${affiliate_url}\n${disclosure}`,
      video: ['0–3s: mostre uma necessidade prática, sem depoimento inventado.', '3–10s: mostre o produto com mídia autorizada e especificações verificadas.', `10–15s: ${line} Mostre o aviso de afiliado e o caminho para a oferta.`],
      stories: [`${name} • ${brl(price_cents)} na consulta.`, 'Confira a oferta pelo link autorizado.', disclosure],
      short_post: `${name} por ${brl(price_cents)} na consulta. Confira: ${affiliate_url}\n${disclosure}`,
      video_disclosure: disclosure,
      note: 'Use apenas mídia autorizada. Revalide antes de publicar; adapte o destino à ferramenta oficial de cada rede.'
    }
    if (platform === 'magalu') {
      result.campaign.channels = ['Instagram', 'Facebook', 'TikTok', 'WhatsApp', 'Pinterest']
      result.campaign.note = 'Somente divulgação orgânica nos próprios canais, sem spam ou promoção paga. Preserve o link oficial, não represente a marca, não modifique artes oficiais e não use material de marca sem permissão. Revalide a oferta antes de divulgar.'
    }
  }
  return result
}

export function planFirstSale(products, checks = {}, now = Date.now()) {
  if (!Array.isArray(products) || products.length > 500 || !checks || typeof checks !== 'object' || Array.isArray(checks) || !Number.isFinite(now)) throw new Error('Lote inválido')
  const seen = new Set()
  for (const p of products) {
    if (!p || !text(p.id) || !text(p.name) || !PLATFORMS.includes(p.platform) || seen.has(p.id)) throw new Error('Produto inválido ou duplicado')
    seen.add(p.id)
  }
  const assessed = products.map(p => inspect(p, Object.hasOwn(checks, p.id) ? checks[p.id] : null, now))
  const summary = PLATFORMS.map(platform => {
    const rows = assessed.filter(p => p.platform === platform)
    // Prioritize readiness, not guessed demand, commission amount or predicted sales.
    const ranked = [...rows].sort((a, b) => a.pending.length - b.pending.length || a.id.localeCompare(b.id))
    return { platform, total: rows.length, ready: rows.filter(p => p.state === 'draft_for_owner_review').length,
      review_priority: ranked[0] ?? null }
  })
  return { mode: 'private_manual_review', auto_publish: false, generated_at: new Date(now).toISOString(), summary,
    growth_test: { hypothesis: 'Compare uma demonstração curta, uma dica salvável e uma enquete com público real.', formats: ['reel', 'carrossel', 'stories'], measure: ['alcance', 'salvamentos', 'compartilhamentos', 'cliques registrados', 'vendas confirmadas'], metrics: null },
    note: 'Prioridade é uma fila de revisão, não previsão de demanda. Nenhum produto foi publicado.' }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [products, checks] = process.argv.slice(2)
    if (!products || !checks) throw new Error('input')
    console.log(JSON.stringify(planFirstSale(JSON.parse(readFileSync(products, 'utf8')), JSON.parse(readFileSync(checks, 'utf8'))), null, 2))
  } catch { console.error('Não foi possível montar a fila privada. Confira o formato dos arquivos.'); process.exitCode = 1 }
}
