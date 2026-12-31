// Offline only. Import a private run exported by the administrator, never secrets.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const validId = /^krbot-shopee-[0-9]{1,20}-[0-9]{1,20}$/
const cleanText = (v) => typeof v === 'string' && v.length > 0 && v.length <= 240 && !/[\x00-\x1f\x7f]/.test(v)
function affiliateLink(v) {
  try {
    const u = new URL(v)
    return typeof v === 'string' && u.protocol === 'https:' && !u.port && !u.username && !u.password &&
      ['shopee.com.br','shope.ee'].some(h=>u.hostname===h || u.hostname.endsWith('.'+h))
  } catch { return false }
}
const brl = n => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(n/100)
export function reviewCampaigns(run, checks = {}, now = Date.now()) {
  if (!Array.isArray(run?.rows) || run.rows.length > 12 || !Number.isFinite(now)) throw new Error('Lote inválido')
  const selected = run.rows.filter(r=>r?.status==='selected')
  if (selected.length>5 || new Set(selected.map(r=>r.id)).size!==selected.length ||
      new Set(selected.map(r=>r.rank)).size!==selected.length || new Set(selected.map(r=>r.offer?.affiliate_url)).size!==selected.length) throw new Error('Seleção inválida')
  return selected.sort((a,b)=>a.rank-b.rank).map(row=>{
    const o=row.offer, c=Object.hasOwn(checks,row.id)?checks[row.id]:null, pending=[]
    if (!o || !validId.test(row.id) || o.id!==row.id || !Number.isInteger(row.rank) || row.rank<1 || row.rank>5 ||
      !cleanText(o.name) || !Number.isSafeInteger(o.price_cents) || o.price_cents<=0 || o.price_cents>2147483647 ||
      !affiliateLink(o.affiliate_url) || !Number.isFinite(o.commission) || o.commission<=0 || o.commission>1 ||
      !Number.isFinite(o.discount) || o.discount<0 || o.discount>100) return {id:validId.test(row.id)?row.id:null,status:'blocked',pending:['invalid_offer']}
    const checked=Date.parse(o.checked_at), expiry=Date.parse(o.expires_at)
    if (!Number.isFinite(checked) || Math.floor(checked/60000)*60000!==Date.parse(run.run_at) || checked>now || !Number.isFinite(expiry) || expiry<=now || expiry>checked+43200000) pending.push('expired_or_invalid')
    const verified=Date.parse(c?.verified_at)
    if (!Number.isFinite(verified) || verified<checked || verified>now || now-verified>7200000) pending.push('fresh_manual_check')
    if (c?.price_cents!==o.price_cents || c?.variant_confirmed!==true) pending.push('price_and_variant')
    if (c?.in_stock!==true) pending.push('stock')
    if (c?.affiliate_url!==o.affiliate_url || c?.affiliate_confirmed!==true) pending.push('affiliate_link')
    if (c?.commission!==o.commission || c?.commission_confirmed!==true) pending.push('commission')
    // Rights are separate from URL format and availability. Never load product media.
    if (c?.image_rights_confirmed!==true) pending.push('image_rights')
    const result={id:row.id,rank:row.rank,name:o.name,status:pending.length?'pending_review':'draft_for_owner_review',pending}
    if (!pending.length) {
      result.caption=`Achadinho KR: ${o.name}\nPreço conferido: ${brl(o.price_cents)}. Consulte a oferta e a opção confirmada.\n${o.affiliate_url}\nPublicidade | Link de afiliado. Posso receber comissão. Preço e estoque sujeitos a alteração.`
      result.story=`${o.name} — ${brl(o.price_cents)} na consulta. Confira o link. Publicidade | Link de afiliado.`
      result.reel=['0–3s: apresente o produto sem prometer desconto.','3–10s: destaque apenas características verificadas.','10–15s: mostre o preço conferido e o aviso de link de afiliado.']
      result.visual='Fundo original preto e dourado KR, use somente imagem com direitos e disponibilidade confirmados.'
    }
    return result
  })
}
// No network, no tokens, no publishing or persistence. Redirect stdout only into a private local file.
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  try {
    const [runPath,checksPath]=process.argv.slice(2)
    if (!runPath || !checksPath) throw new Error('input')
    const run=JSON.parse(readFileSync(runPath,'utf8')), checks=JSON.parse(readFileSync(checksPath,'utf8'))
    console.log(JSON.stringify(reviewCampaigns(run,checks),null,2))
  } catch { console.error('Não foi possível preparar rascunhos privados; confira os arquivos.'); process.exitCode=1 }
}
