import test from 'node:test'
import assert from 'node:assert/strict'
import {publicationKit,pilotPriority,publicationText} from './campaign.mjs'
const now=Date.parse('2026-12-26T21:00:00Z')
const p={id:'a',name:'Organizador (FIXTURE)',category:'casa',platform:'shopee',affiliateUrl:'https://s.shopee.com.br/TESTE-NAO-PUBLICAR?a=b%2Fc',priceCents:2990,verifiedAt:'2026-12-26T20:00:00Z',evidence:'FIXTURE sintética',affiliateConfirmed:true,eligible:true,available:true,contentRights:true,factsVerified:true,feature:'Divisórias',useCase:'organizar casa',caution:'Confira medidas.',isDemo:false,sensitive:false,hasProduct:false,channels:['instagram','site']}
const checks={priceAndVariant:true,linkAndChannel:true,creativeRights:true,commercialDisclosure:true,finalContent:true,operatorApproval:true}
test('kit revisado preserva link, preço, formas de conteúdo e validade sem publicar',()=>{
 const k=publicationKit([p],'a','instagram',checks,now)
 assert.equal(k.published,false);assert.equal(k.originalAffiliateUrl,p.affiliateUrl);assert.equal(k.priceCents,2990);assert.equal(k.variants.length,3);assert.equal(k.stories.length,4);assert.equal(k.carousel.length,6);assert.equal(k.testPlan.budgetCents,0);assert.equal(k.expiresAt,'2026-12-27T20:00:00.000Z')
 assert.match(k.caption,/Publicidade/)
 assert.match(k.instructions[0],/adesivo/)
})
test('não exporta kit sem revisão, oferta duplicada ou vencida e canal errado',()=>{
 for(const args of [[[p],'a','instagram',{},now],[[p,p],'a','instagram',checks,now],[[p],'a','instagram',checks,now+86400000],[[p],'a','tiktok-native',checks,now]])assert.throws(()=>publicationKit(...args))
})
test('vídeo nativo não inclui URL de compra externa nem redirecionamento',()=>{
 const t={...p,platform:'tiktok-shop',affiliateUrl:'https://vt.tiktok.com/TESTE-NAO-PUBLICAR',channels:['tiktok-native'],linkCreatedAt:'2026-12-26T03:00:00Z',nativeProductConfirmed:true}
 const k=publicationKit([t],'a','tiktok-native',checks,now)
 assert.equal(k.originalAffiliateUrl,undefined);assert.match(k.caption,/sacolinha/);assert.doesNotMatch(k.caption,/https:|WhatsApp|bio/)
})
test('piloto lista um candidato por plataforma com preferência por demonstração verdadeira, não previsão de vendas',()=>{
 const b={...p,id:'b',name:'Organizador 2',affiliateUrl:'https://s.shopee.com.br/TESTE2',hasProduct:true}
 const s=pilotPriority([p,b],now)
 assert.equal(s.length,3);assert.equal(s[0].productId,'b');assert.equal(s[1].productId,null)
 assert.equal(pilotPriority([{...p,name:'Calcinha íntima'}],now)[0].productId,null)
})

test('arquivo TXT é legível, separa legenda de instruções e bloqueia vencimento',()=>{
 const kit=publicationKit([p],'a','instagram',checks,now)
 const txt=publicationText(kit,now)
 assert.match(txt,/LEGENDA \(COPIAR SOMENTE ESTA SEÇÃO\)/)
 assert.ok(txt.includes(p.affiliateUrl))
 assert.match(txt,/INSTRUÇÕES — NÃO COLAR NA LEGENDA/)
 assert.throws(()=>publicationText(kit,Date.parse(kit.expiresAt)))
})
