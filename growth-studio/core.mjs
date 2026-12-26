// KR Growth Studio — regras locais, sem chamadas de rede, sem publicação.
export const PLATFORMS = {'shopee':'Shopee','mercado-livre':'Mercado Livre','tiktok-shop':'TikTok Shop'}
export const CATEGORIES = ['casa','cozinha','tecnologia','automotivo','ferramentas','moda','organizacao','papelaria','pet','academia']
export const CHANNELS = ['instagram','site','tiktok-native','shopee-native','mercado-lista']
const channelPlatform = {'tiktok-native':'tiktok-shop','shopee-native':'shopee','mercado-lista':'mercado-livre'}
const HOSTS = {'shopee':['shopee.com.br','shope.ee'], 'mercado-livre':['mercadolivre.com.br','mercadolivre.com','meli.la'], 'tiktok-shop':['tiktok.com','tiktokshop.com']}
const DAY = 86400000
const DISCLOSURE = 'Publicidade • link de afiliado; posso receber comissão pela compra.'
const NOTE = 'Preço, frete, variante e disponibilidade podem mudar. Confira as condições na loja.'
const str = (v, max=180) => typeof v === 'string' && !!v.trim() && v.length <= max && !/[\r\n\u0000-\u001f]/.test(v)
const count = v => Number.isSafeInteger(v) && v >= 0 && v <= 1e12
const stamp = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/.test(v) ? Date.parse(v) : NaN
const fmt = cents => new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(cents/100)
const normalize = v => String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
// Conservative filter is supplemental, not an exhaustive regulatory classifier.
const restricted = /\b(melatonina|suplemento|medicamento|remedio|emagrecimento|emagrecedor|anabolizante|arma|municao|vibrador|sexshop|sexo|tabaco|cigarro|vape|alcool|aposta|lingerie|camisola|calcinha|cueca|sexy|sensual|intim[oa]|erotic[oa]|lubrificante|preservativo|tatico|tatica)\b|anti[- ]?depressivo|\+18|18\+|cura |garantia de resultado/i
export function validLink(link, platform) {
  if (!str(link, 3000) || !Object.hasOwn(HOSTS,platform) || link !== link.trim() || /[\s\\]/.test(link)) return false
  try { const url=new URL(link); return url.protocol==='https:' && !url.username && !url.password && !url.port && url.pathname!=='/' && HOSTS[platform].some(h=>url.hostname===h||url.hostname.endsWith('.'+h)) } catch {return false}
}
export function checkOffer(p, now=Date.now()) {
  const reasons=[]
  if (!p || typeof p!=='object' || Array.isArray(p)) return {eligible:false,reasons:['Registro inválido.']}
  if (!Number.isFinite(now)) throw new Error('Data de referência inválida.')
  if (!str(p.id,100)||!str(p.name)) reasons.push('Identificador/nome inválido.')
  if (!CATEGORIES.includes(p.category)) reasons.push('Categoria fora do piloto de produtos comuns.')
  if (p.sensitive!==false||restricted.test(normalize([p.name,p.feature,p.useCase,p.caution].join(' ')))) reasons.push('Produto sensível ou não classificado: revisão especializada fora deste piloto.')
  if (!validLink(p.affiliateUrl,p.platform)) reasons.push('Link HTTPS não corresponde à plataforma.')
  if (!count(p.priceCents)||p.priceCents===0) reasons.push('Preço em centavos inválido ou desconhecido.')
  if (p.previousPriceCents!=null&&(!count(p.previousPriceCents)||p.previousPriceCents<=p.priceCents||p.discountVerified!==true)) reasons.push('Preço anterior/condição de desconto não conferidos.')
  const checked=stamp(p.verifiedAt)
  if (!Number.isFinite(checked)||checked>now||now-checked>=DAY) reasons.push('Conferência do preço e da disponibilidade ausente ou com mais de 24h.')
  if (!str(p.evidence,500)) reasons.push('Falta referência da conferência manual (painel, captura ou anúncio).')
  if (p.affiliateConfirmed!==true||p.eligible!==true||p.available!==true) reasons.push('Link oficial, elegibilidade ou disponibilidade não confirmados.')
  if (p.contentRights!==true||p.factsVerified!==true||!str(p.feature,180)||!str(p.useCase,180)||!str(p.caution,180)) reasons.push('Faltam direitos de uso ou características e situação de uso conferidas.')
  if (p.isDemo!==false) reasons.push('Demonstração ou ausência de confirmação de produto real.')
  const channels=Array.isArray(p.channels)?p.channels:[]
  if (!channels.length||new Set(channels).size!==channels.length||channels.some(c=>!CHANNELS.includes(c)||(channelPlatform[c]&&channelPlatform[c]!==p.platform))) reasons.push('Canais aprovados inválidos; canal nativo deve corresponder à loja.')
  if (channels.some(c=>c==='tiktok-native'||c==='shopee-native')&&p.nativeProductConfirmed!==true) reasons.push('Associação nativa do produto ainda não confirmada.')
  if (p.platform==='tiktok-shop') {
    const created=stamp(p.linkCreatedAt), expires=p.linkExpiresAt==null?Infinity:stamp(p.linkExpiresAt)
    if (!Number.isFinite(created)||created>now||Number.isNaN(expires)||now>=Math.min(created+100*DAY,expires)) reasons.push('Data de criação/validade do link TikTok não confirmada ou vencido.')
  } else if(p.linkExpiresAt!=null&&(!Number.isFinite(stamp(p.linkExpiresAt))||stamp(p.linkExpiresAt)<=now)) reasons.push('Link expirado ou validade inválida.')
  return {eligible:reasons.length===0,reasons}
}
export function runRadar(offers, now=Date.now()) {
  if(!Array.isArray(offers)||offers.length>100) throw new Error('Informe até 100 ofertas.')
  const ids=new Map(), links=new Map()
  for (const p of offers) if(p&&typeof p==='object') {ids.set(p.id,(ids.get(p.id)||0)+1); links.set(p.affiliateUrl,(links.get(p.affiliateUrl)||0)+1)}
  return offers.map(p=>{const r=checkOffer(p,now);if ((ids.get(p?.id)||0)>1||(links.get(p?.affiliateUrl)||0)>1) r.reasons.push('Identificador ou URL duplicada; revise ambos os registros.');return {productId:typeof p?.id==='string'?p.id:'(inválido)',name:typeof p?.name==='string'?p.name:'(inválido)',platform:p?.platform??null,eligible:!r.reasons.length,reasons:r.reasons}})
}
const HOOKS = [
  p=>`Você já conferiu isso antes de comprar ${p.name}?`,
  p=>`O que vale observar neste ${p.name} para ${p.useCase}?`,
  p=>`Antes de colocar no carrinho: ${p.name}.`,
  p=>`Repare neste detalhe: ${p.feature}.`,
  p=>`Achadinho para ${p.useCase}: confira os detalhes.`,
]
function cta(channel, p) {
  switch(channel) {
    case 'instagram': return 'Confira o link autorizado no adesivo dos Stories ou na bio (inserir e testar antes de publicar).'
    case 'tiktok-native': return 'Confira o produto vinculado à sacolinha deste vídeo.'
    case 'shopee-native': return 'Confira o produto vinculado neste vídeo da Shopee.'
    case 'mercado-lista': return 'Confira este item na lista oficial do Mercado Livre.'
    case 'site': return 'Confira os detalhes pelo botão de afiliado desta página.'
  }
}
export function makeCreative(p, channel, now=Date.now()) {
  const checked=checkOffer(p,now)
  if(!checked.eligible||!p.channels.includes(channel)) throw new Error('Oferta ou canal não habilitado para rascunho.')
  const current=`Preço conferido: ${fmt(p.priceCents)}.`
  const price=p.previousPriceCents!=null?`De ${fmt(p.previousPriceCents)} por ${fmt(p.priceCents)} (condição conferida).`:current
  const destination=cta(channel,p)
  const isNative=channel==='tiktok-native'||channel==='shopee-native'
  const visual=p.hasProduct===true?'Grave o item real em uso, somente se seguro; sem encenação de resultado.':'Use material original/autorizado e explique as especificações. Não simule experiência ou resenha pessoal.'
  const variants=HOOKS.slice(0,3).map((h,i)=>({variant:['A','B','C'][i],angle:['Pergunta','Uso cotidiano','Checklist'][i],hook:h(p),scenes:[
    {time:'0–2 s',visual:'Close original do item; identificação publicidade legível.',speech:h(p)},
    {time:'2–7 s',visual,speech:`Este é ${p.name}.`},
    {time:'7–13 s',visual:'Mostre a característica descrita, sem inventar desempenho.',speech:p.feature},
    {time:'13–19 s',visual:'Mostre a especificação e a condição de compra.',speech:p.caution},
    {time:'19–25 s',visual:'Preço conferido, aviso de publicidade, CTA sem urgência falsa.',speech:`${price} ${destination}`}
  ]}))
  const caption=[DISCLOSURE,HOOKS[4](p),p.name,p.feature,p.caution,price,destination,NOTE,'#KRAchadinhosPRO #achadinhos #publi'].join('\n')
  const draft={status:'RASCUNHO — NÃO PUBLICADO',requiresHumanApproval:true,productId:p.id,name:p.name,platform:p.platform,channel,verifiedAt:p.verifiedAt,format:isNative?'video-compravel':channel==='instagram'?'reel-stories-carrossel':channel==='site'?'artigo':'lista',priceCents:p.priceCents,caption,variants,productionNotes:[visual,'Usar áudio próprio/licenciado para conteúdo comercial; 9:16, texto na área segura.','Conferir preço, produto, canal, link, direitos e identificação imediatamente antes de publicar.','Usar o rótulo comercial da plataforma quando exigido.']}
  if(channel==='instagram') {
    draft.stories=[{frame:1,text:`${DISCLOSURE}\n${HOOKS[1](p)}`},{frame:2,text:p.feature},{frame:3,text:`${p.caution}\n${price}`},{frame:4,text:`${NOTE}\nAdesivo de link: inserir URL original manualmente.\n${DISCLOSURE}`}]
    draft.carousel=[HOOKS[2](p),`Produto: ${p.name}`,`Detalhe: ${p.feature}`,`Confira: ${p.caution}`,`${price}\n${NOTE}`,`Oferta no canal autorizado. ${DISCLOSURE}`]
    draft.feedArtPrompt=`Arte 4:5 KR Achadinhos PRO, preto/dourado e paleta do produto, imagem fiel e autorizada. Título: ${p.name}. Característica: ${p.feature}. ${price} CTA: Confira a oferta. Identificação: ${DISCLOSURE} ${NOTE} Sem selo, QR fictício, promessa ou estoque inventado.`
  }
  if(channel==='site') draft.article=[`O que conferir em ${p.name}`,p.feature,p.caution,price,NOTE,DISCLOSURE]
  if(channel==='mercado-lista') draft.listNote=`${p.name} — ${p.feature}. ${p.caution} ${price} ${DISCLOSURE} ${NOTE}`
  if(!isNative) draft.originalAffiliateUrl=p.affiliateUrl // preserve exact bytes; no redirects/UTMs
  return draft
}
const THEMES=[['Verão','Compare medidas, materiais e preço total antes de comprar.'],['Casa prática','Cheque o espaço e a necessidade real.'],['Moto e trabalho','Confira medidas e compatibilidade do acessório.'],['Volta às aulas','Compare itens da lista da escola e custo final.'],['Tecnologia','Confira compatibilidade e garantia.'],['Organização','Verifique dimensões e facilidade de limpeza.'],['Economia consciente','Revise preços, frete e o que você realmente precisa.']]
export function makeWeek(offers, now=Date.now()) {
  const radar=runRadar(offers,now), ready=offers.filter((p,i)=>radar[i].eligible)
  const days=[]
  for(let i=0;i<7;i++){
    const platform=Object.keys(PLATFORMS)[i%3]
    const day=new Date(now-3*3600000+i*DAY).toISOString().slice(0,10)
    const options=ready.filter(p=>p.platform===platform)
    const p=options.length?options[Math.floor(i/3)%options.length]:null
    const tasks=p?p.channels.map(channel=>({channel,productId:p.id,status:'revalidar no dia; rascunho apenas'})):[{channel:'instagram',status:'educativo, sem preço ou link',topic:THEMES[i][0],copy:THEMES[i][1]}]
    days.push({date:day,platformFocus:platform,theme:THEMES[i][0],tasks})
  }
  return days
}
// Human review authorizes only export readiness, never a post.
export function reviewDraft(p, channel, checklist, now=Date.now()) {
  const r=checkOffer(p,now), required=['priceAndVariant','linkAndChannel','creativeRights','commercialDisclosure','finalContent','operatorApproval']
  const missing=required.filter(k=>checklist?.[k]!==true)
  const channelAllowed=Array.isArray(p?.channels)&&p.channels.includes(channel)
  if(!r.eligible||!channelAllowed||missing.length) return {state:'blocked',reasons:[...r.reasons,...missing.map(k=>'Revisão pendente: '+k),...(!channelAllowed?['Canal não aprovado.']:[])]}
  const expires=Math.min(stamp(p.verifiedAt)+DAY,p.linkExpiresAt==null?Infinity:stamp(p.linkExpiresAt),p.platform==='tiktok-shop'?stamp(p.linkCreatedAt)+100*DAY:Infinity)
  return {state:'ready-for-manual-publication',expiresAt:new Date(expires).toISOString(),draft:makeCreative(p,channel,now),published:false}
}
const FORMATS=['reel','stories','carrossel','video-compravel','lista','site']
const rates=(n,d)=>Number.isSafeInteger(n)&&Number.isSafeInteger(d)&&d>0?+(n/d*100).toFixed(2):null
export function summarizeMetrics(records=[], commissions=[]) {
  if(!Array.isArray(records)||records.length>500||!Array.isArray(commissions)||commissions.length>1000) throw new Error('Limite: 500 registros de conteúdo e 1000 comissões.')
  const seen=new Set(), groups=new Map(), posts=[]
  for(const r of records) {
    if(!r||!str(r.id,100)||!CHANNELS.includes(r.channel)||!FORMATS.includes(r.format)||!['A','B','C','other'].includes(r.variant)||!str(r.source,180)||!Number.isFinite(stamp(r.measuredAt))) throw new Error('Registro de métricas inválido.')
    if(channelPlatform[r.channel]&&r.platform&&channelPlatform[r.channel]!==r.platform) throw new Error('Canal e plataforma incompatíveis.')
    const key=r.channel+'|'+r.id
    if(seen.has(key))throw new Error('Registro repetido: use apenas a leitura mais recente por conteúdo/canal.');seen.add(key)
    const fields=['reach','views','shares','saves','clicks','orders'];if(fields.some(f=>r[f]!=null&&!count(r[f])))throw new Error('Métricas devem ser inteiros não negativos ou ausentes.')
    if(r.salesAttributionConfirmed!==true&&r.orders!=null) throw new Error('Pedidos sem fonte de atribuição confirmada; deixe a métrica vazia.')
    // CTR and conversion only when source provides a comparable denominator for the same period.
    const comparable=r.sameWindowConfirmed===true
    const linkRate=comparable?rates(r.clicks,r.reach):null, orderRate=comparable?rates(r.orders,r.clicks):null
    const action=r.reach==null?'Coletar alcance próprio.':r.reach<100?'Amostra inicial pequena; coletar mais dados.':r.clicks==null?'Conferir cliques autorizados e origem.':r.clicks===0?'Testar outro gancho/CTA; verificar disponibilidade do link.':r.clicks<30?'Coletar mais cliques antes de avaliar conversão.':r.orders==null?'Consultar pedidos atribuídos no painel.':r.orders===0?'Conferir produto, preço final, frete, reputação e janela de atribuição.':'Comparar com outro criativo da mesma modalidade.'
    posts.push({id:r.id,channel:r.channel,format:r.format,variant:r.variant,linkRatePct:linkRate,orderRatePct:orderRate,action})
    const k=[r.channel,r.format,r.variant].join('|'), group=groups.get(k)||{channel:r.channel,format:r.format,variant:r.variant,posts:0,reach:0,clicks:0,recordsComparable:0}
    group.posts++; if(comparable&&r.reach!=null&&r.clicks!=null){group.reach+=r.reach;group.clicks+=r.clicks;group.recordsComparable++}groups.set(k,group)
  }
  const byVariant=[...groups.values()].map(g=>({...g,linkRatePct:g.recordsComparable===g.posts?rates(g.clicks,g.reach):null}))
  const totals={pendente:0,aprovada:0,paga:0,cancelada:0}, cids=new Set()
  for(const c of commissions) {
    if(!c||!str(c.id,100)||!Object.hasOwn(PLATFORMS,c.platform)||!Object.hasOwn(totals,c.status)||!count(c.amountCents)||!str(c.source,180))throw new Error('Comissão inválida: use o painel oficial e estado atual.')
    const k=c.platform+'|'+c.id;if(cids.has(k))throw new Error('Comissão repetida: forneça apenas o estado atual de cada registro.');cids.add(k);totals[c.status]+=c.amountCents
  }
  return {posts,byVariant,commissionsCents:totals,commissionNote:'Estados separados; não somar aprovada com paga para afirmar renda recebida. Apenas paga representa pagamento informado.',experimentalNote:'Limiares 100 de alcance e 30 cliques são heurísticas para testes, não benchmarks oficiais ou evidência causal.'}
}
export function runStudio(input, now=Date.now()) {
  if(!input||typeof input!=='object'||Array.isArray(input))throw new Error('Entrada deve ser objeto JSON.')
  const offers=input.offers??[], radar=runRadar(offers,now)
  const drafts=offers.flatMap((p,i)=>radar[i].eligible?p.channels.map(c=>makeCreative(p,c,now)):[])
  return {generatedAt:new Date(now).toISOString(),mode:'local-draft-only',published:false,radar,drafts,week:makeWeek(offers,now),metrics:summarizeMetrics(input.metrics??[],input.commissions??[])}
}
