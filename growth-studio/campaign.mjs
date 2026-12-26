import { PLATFORMS, runRadar, reviewDraft } from './core.mjs'
// Kit de publicação MANUAL. Não publica, agenda ou consulta a rede.
export function pilotPriority(offers,now=Date.now()){
  const radar=runRadar(offers,now)
  const ready=offers.filter((p,i)=>radar[i].eligible)
  return Object.keys(PLATFORMS).map(platform=>{
    const list=ready.filter(p=>p.platform===platform).sort((a,b)=>Number(b.hasProduct===true)-Number(a.hasProduct===true)||b.channels.length-a.channels.length||a.name.localeCompare(b.name,'pt-BR'))
    const p=list[0]
    if(!p)return {platform,productId:null,action:'Escolher um produto comum, conferir link, preço, variante, comissão e autorização no painel oficial.'}
    return {platform,productId:p.id,name:p.name,channels:[...p.channels],action:p.hasProduct===true?'Gravar demonstração original e testar uma variação de gancho.':'Preparar conteúdo informativo com material próprio ou autorizado; não simular experiência.'}
  })
}
export function publicationKit(offers,productId,channel,checklist,now=Date.now()){
  const audit=runRadar(offers,now).find(r=>r.productId===productId)
  const p=offers.find(x=>x?.id===productId)
  if(!audit?.eligible||!p)throw Error('Oferta bloqueada, vencida, duplicada ou ausente. Reconferir antes de exportar.')
  const review=reviewDraft(p,channel,checklist,now)
  if(review.state!=='ready-for-manual-publication')throw Error('Checklist incompleto: '+review.reasons.join(' '))
  const d=review.draft
  const instructions={
    instagram:['O link da legenda pode não ser clicável: inserir o link original no adesivo dos Stories ou na bio autorizada.','Usar três variações em momentos distintos; não publicar cópias em massa.'],
    site:['Usar botão de afiliado com o link original e rel="sponsored noopener noreferrer".','Não substituir nem publicar produto sem aprovação no painel administrativo.'],
    'tiktok-native':['Vincular o produto correto pela ferramenta nativa antes de postar.','Não direcionar para checkout, WhatsApp, bio ou links externos neste vídeo comprável.'],
    'shopee-native':['Vincular o produto correto pelo recurso nativo autorizado.','Não direcionar para checkout externo no vídeo.'],
    'mercado-lista':['Usar a lista oficial no canal aprovado.','Manter a URL original sem encurtar ou modificar.'],
  }[channel]
  const campaignId='KR-'+p.platform+'-'+p.id+'-'+channel+'-'+new Date(now).toISOString().slice(0,10)
  return {schema:'kr-growth-publication-kit/v1',campaignId,productId:p.id,platform:p.platform,channel,name:p.name,status:'REVISADO — SOMENTE PUBLICAÇÃO MANUAL',published:false,createdAt:new Date(now).toISOString(),expiresAt:review.expiresAt,priceCents:p.priceCents,caption:d.caption,variants:d.variants,stories:d.stories??[],carousel:d.carousel??[],feedArtPrompt:d.feedArtPrompt??null,article:d.article??[],listNote:d.listNote??null,...(d.originalAffiliateUrl?{originalAffiliateUrl:d.originalAffiliateUrl}:{}),instructions:[...instructions,...d.productionNotes,'A validade não garante que estoque e preço continuam disponíveis. Reconferir imediatamente antes de publicar.'],testPlan:{goal:'Primeira compra atribuída, sem meta garantida.',budgetCents:0,method:'Teste sequencial orgânico: A, depois B, depois C, em conteúdos originais com produto/formato comparável. Não atribuir causalidade sem dados comparáveis.',measure:['reach','views','shares','saves','clicks','orders'],checkpoint:'Registrar cada leitura a partir do painel oficial e comparar somente janelas equivalentes. Não assumir zero quando o campo estiver ausente.',next:'Se houver cliques verificáveis e nenhuma compra atribuída, revisar preço total, frete, reputação, link e atribuição antes de repetir. Não inventar descontos.'}}
}
