// Contrato de transferência local, sem rede e sem confiança herdada.
export const HANDOFF_VERSION='kr-growth-handoff/v1'
const handoffHosts={'shopee':['shopee.com.br','shope.ee'],'mercado-livre':['mercadolivre.com.br','mercadolivre.com','meli.la'],'tiktok-shop':['tiktok.com','tiktokshop.com']}
const handoffCategories=['casa','cozinha','tecnologia','automotivo','ferramentas','moda','organizacao','papelaria','pet','academia']
const excludedName=/\b(melatonina|suplemento|medicamento|remedio|emagrecimento|emagrecedor|anabolizante|arma|municao|vibrador|sexshop|sexo|tabaco|cigarro|vape|alcool|aposta|lingerie|camisola|calcinha|cueca|sexy|sensual|intim[oa]|erotic[oa]|lubrificante|preservativo|tatico|tatica)\b|anti[- ]?depressivo|\+18|18\+/i
const shortText=(v,n)=>typeof v==='string'&&v===v.trim()&&v.length>=1&&v.length<=n&&!/[\u0000-\u001f\u007f]/.test(v)
const handoffDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString()===v
const isoOrNull=v=>{if(v==null||v==='')return null;if(typeof v!=='string'||!Number.isFinite(Date.parse(v)))return null;return new Date(v).toISOString()}
function handoffLink(link,platform){
  if(!shortText(link,1000)||/[\s\\]/.test(link)||!Object.hasOwn(handoffHosts,platform))return false
  try{const u=new URL(link);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&u.pathname!=='/'&&handoffHosts[platform].some(h=>u.hostname===h||u.hostname.endsWith('.'+h))}catch{return false}
}
export function handoffCandidate(c){
  if(!c||typeof c!=='object'||Array.isArray(c))return false
  if(!shortText(c.id,120)||!shortText(c.name,160)||!handoffCategories.includes(c.category)||!handoffLink(c.affiliateUrl,c.platform)||!Number.isSafeInteger(c.priceCents)||c.priceCents<1||c.priceCents>100000000)return false
  if(excludedName.test(c.name.normalize('NFD').replace(/[\u0300-\u036f]/g,'')))return false
  if(c.linkCreatedAt!==null&&!handoffDate(c.linkCreatedAt))return false
  if(c.linkExpiresAt!==null&&!handoffDate(c.linkExpiresAt))return false
  if(c.platform==='tiktok-shop'&&c.linkCreatedAt===null)return false
  if(c.linkCreatedAt&&c.linkExpiresAt&&c.linkExpiresAt<=c.linkCreatedAt)return false
  return true
}
export function fromSiteProduct(p){
  if(!p||p.isDemo!==false)return null
  if((p.affiliateLinkCreatedAt!=null&&!isoOrNull(p.affiliateLinkCreatedAt))||(p.affiliateLinkExpiresAt!=null&&!isoOrNull(p.affiliateLinkExpiresAt)))return null
  // O catálogo antigo pode usar mercadolivre; não se altera o link.
  const c={id:p.id,name:p.name,category:p.category,platform:p.platform==='mercadolivre'?'mercado-livre':p.platform,affiliateUrl:p.affiliateUrl,priceCents:p.priceCents,linkCreatedAt:isoOrNull(p.affiliateLinkCreatedAt),linkExpiresAt:isoOrNull(p.affiliateLinkExpiresAt)}
  return handoffCandidate(c)?c:null
}
export function fromBridgeRow(r){
  if(!r||r.status!=='pending'||r.confirmed!==true)return null
  const day=r.link_date
  if(typeof day!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(day))return null
  const d=isoOrNull(day+'T03:00:00Z')
  if(!d||d.slice(0,10)!==day)return null
  const c={id:r.id,name:r.name,category:r.category,platform:r.platform,affiliateUrl:r.affiliate_url,priceCents:r.price_cents,linkCreatedAt:d,linkExpiresAt:null}
  return handoffCandidate(c)?c:null
}
export function makeHandoff(origin,candidates,now=Date.now()){
  if(!['site','bridge'].includes(origin)||!Array.isArray(candidates)||candidates.length<1||candidates.length>100||!Number.isFinite(now))throw Error('Escolha de 1 a 100 candidatos de uma origem válida.')
  const ids=new Set(),links=new Set()
  const clean=candidates.map(c=>{
    if(!handoffCandidate(c))throw Error('Candidato fora do piloto ou inválido.')
    if(ids.has(c.id)||links.has(c.affiliateUrl))throw Error('Candidato ou link duplicado. Revise a seleção.')
    ids.add(c.id);links.add(c.affiliateUrl)
    // Whitelist: nunca copiar tokens, dados de cliente, notas, imagens ou flags.
    return {id:c.id,name:c.name,category:c.category,platform:c.platform,affiliateUrl:c.affiliateUrl,priceCents:c.priceCents,linkCreatedAt:c.linkCreatedAt,linkExpiresAt:c.linkExpiresAt}
  })
  return {schema:HANDOFF_VERSION,origin,exportedAt:new Date(now).toISOString(),candidates:clean}
}
export function parseHandoff(input){
  if(!input||typeof input!=='object'||Array.isArray(input)||input.schema!==HANDOFF_VERSION||!handoffDate(input.exportedAt))throw Error('Arquivo de transferência Growth inválido.')
  return makeHandoff(input.origin,input.candidates,Date.parse(input.exportedAt))
}
