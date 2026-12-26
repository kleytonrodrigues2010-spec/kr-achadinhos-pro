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

// Arquivo de leitura humana; não é um agendamento nem uma postagem.
// Deve receber kit novo criado por publicationKit imediatamente antes da exportação.
export function publicationText(kit,now=Date.now()){
  if(kit?.schema!=='kr-growth-publication-kit/v1'||kit.published!==false||!Number.isFinite(Date.parse(kit.expiresAt))||Date.parse(kit.expiresAt)<=now)throw Error('Kit inválido ou vencido. Reconferir e revisar novamente.')
  const price=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(kit.priceCents/100)
  const lines=['KR ACHADINHOS PRO — KIT DE CAMPANHA','REVISADO PARA PUBLICAÇÃO MANUAL — não é uma postagem',kit.name+' | '+kit.platform+' | '+kit.channel,'Preço conferido: '+price,'Válido até: '+new Date(kit.expiresAt).toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})+' (Brasília). Reconferir preço e estoque no momento de publicar.','', 'LEGENDA (COPIAR SOMENTE ESTA SEÇÃO)',kit.caption,'']
  if(kit.originalAffiliateUrl)lines.push('LINK ORIGINAL PARA O RECURSO AUTORIZADO (NÃO ALTERAR)',kit.originalAffiliateUrl,'')
  for(const v of kit.variants)lines.push('ROTEIRO '+v.variant+' — '+v.hook,...v.scenes.map(s=>s.time+' | Fala: '+s.speech+' | Visual: '+s.visual),'')
  if(kit.stories.length)lines.push('STORIES',...kit.stories.map(s=>s.frame+'. '+s.text),'')
  if(kit.carousel.length)lines.push('CARROSSEL',...kit.carousel.map((s,i)=>(i+1)+'. '+s),'')
  if(kit.feedArtPrompt)lines.push('PROMPT DA ARTE',kit.feedArtPrompt,'')
  if(kit.article.length)lines.push('ARTIGO DO SITE',...kit.article,'')
  if(kit.listNote)lines.push('LISTA OFICIAL',kit.listNote,'')
  lines.push('INSTRUÇÕES — NÃO COLAR NA LEGENDA',...kit.instructions.map(x=>'- '+x),'','TESTE ORGÂNICO',kit.testPlan.method,kit.testPlan.checkpoint,kit.testPlan.next)
  return lines.join('\n')
}
