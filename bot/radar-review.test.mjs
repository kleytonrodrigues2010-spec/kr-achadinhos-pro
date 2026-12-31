import {test} from 'node:test'
import assert from 'node:assert/strict'
import {reviewCampaigns} from './radar-review.mjs'
const now=Date.parse('2026-12-18T15:20:00Z'), checked='2026-12-18T15:07:00.000Z', id='krbot-shopee-123-456'
const offer={id,name:'Item simulado',price_cents:3500,image_url:'https://down-br.img.susercontent.com/file/mock-image',affiliate_url:'https://s.shopee.com.br/mock-only',commission:0.1,discount:15,checked_at:checked,expires_at:'2026-12-18T16:07:00Z'}
const run={run_at:checked,rows:[{id,status:'selected',rank:1,review:'pending',offer}]}
const evidence={verified_at:'2026-12-18T15:15:00Z',price_cents:3500,variant_confirmed:true,price_unconditional:true,coupon_required:false,payment_condition_required:false,in_stock:true,purchase_enabled:true,product_name:offer.name,product_name_confirmed:true,affiliate_url:offer.affiliate_url,affiliate_confirmed:true,commission:0.1,commission_confirmed:true,image_url:offer.image_url,image_rights_confirmed:true}
test('campanha privada exige prova manual de todos os campos, com aviso de afiliado',()=>{
 const [draft]=reviewCampaigns(run,{[id]:evidence},now)
 assert.equal(draft.status,'draft_for_owner_review')
 assert.match(draft.caption,/Publicidade \| Link de afiliado/)
 assert.ok(draft.caption.includes(offer.affiliate_url))
 assert.ok(!draft.caption.includes('15%'))
})
test('preço divergente, estoque, direitos, link ou comissão pendentes não geram campanha',()=>{
 for(const e of [{price_cents:1},{in_stock:false},{variant_confirmed:false},{affiliate_confirmed:false},{affiliate_url:'https://fake.example/'},{commission:0.2},{image_rights_confirmed:false},{verified_at:'2026-12-18T14:00:00Z'}]){
  const [draft]=reviewCampaigns(run,{[id]:{...evidence,...e}},now)
  assert.equal(draft.status,'pending_review');assert.equal(draft.caption,undefined)
 }
 assert.equal(reviewCampaigns(run,{},now)[0].status,'pending_review')
})
test('expirados, dados maliciosos e duplicatas são bloqueados',()=>{
 assert.equal(reviewCampaigns(run,{[id]:evidence},Date.parse('2026-12-19T00:00:00Z'))[0].status,'pending_review')
 assert.equal(reviewCampaigns({...run,rows:[{...run.rows[0],offer:{...offer,affiliate_url:'https://shopee.com.br.evil.example/'}}]}, {},now)[0].status,'blocked')
 assert.throws(()=>reviewCampaigns({...run,rows:[run.rows[0],run.rows[0]]},{},now),/Seleção inválida/)
})

test('revisão offline aceita horário real no minuto da captura, nunca no minuto seguinte',()=>{
 const changed={...run,rows:[{...run.rows[0],offer:{...offer,checked_at:'2026-12-18T15:07:37.912Z'}}]}
 assert.equal(reviewCampaigns(changed,{[id]:evidence},now)[0].status,'draft_for_owner_review')
 changed.rows[0].offer.checked_at='2026-12-18T15:08:00Z'
 assert.equal(reviewCampaigns(changed,{[id]:evidence},now)[0].status,'pending_review')
})

test('V7.2 bloqueia cupom, condição de pagamento e ausência de evidência explícita',()=>{
 for(const change of [{price_unconditional:false},{price_unconditional:undefined},{coupon_required:true},{coupon_required:null},{payment_condition_required:true},{payment_condition_required:undefined}]){
  const [draft]=reviewCampaigns(run,{[id]:{...evidence,...change}},now)
  assert.ok(draft.pending.includes('unconditional_price'));assert.equal(draft.caption,undefined)
 }
})
test('V7.2 distingue estoque de possibilidade de compra e vincula direito à imagem exata',()=>{
 for(const [change,reason] of [[{purchase_enabled:false},'purchase_enabled'],[{purchase_enabled:undefined},'purchase_enabled'],
  [{image_url:'https://down-br.img.susercontent.com/file/other'},'image_rights'],[{image_url:undefined},'image_rights'],
  [{product_name:'Outro item'},'product_identity'],[{product_name_confirmed:false},'product_identity']]){
  const [draft]=reviewCampaigns(run,{[id]:{...evidence,...change}},now)
  assert.ok(draft.pending.includes(reason));assert.equal(draft.caption,undefined)
 }
})
test('V7.2 bloqueia captura modificada com imagem fora das regras',()=>{
 for(const image_url of ['https://cf.shopee.com.br/file/aaaaaaaaaaaa?extra=1','https://cf.shopee.com.br:443/file/aaaaaaaaaaaa','https://susercontent.com.evil.example/a','https://user@down-br.img.susercontent.com/a','http://down-br.img.susercontent.com/a']){
  assert.equal(reviewCampaigns({...run,rows:[{...run.rows[0],offer:{...offer,image_url}}]}, {}, now)[0].status,'blocked')
 }
 const image_url='https://cf.shopee.com.br/file/aaaaaaaaaaaa'
 assert.equal(reviewCampaigns({...run,rows:[{...run.rows[0],offer:{...offer,image_url}}]}, {[id]:{...evidence,image_url}},now)[0].status,'draft_for_owner_review')
})
test('V7.2 reavalia validade no limite e não permite rascunho expirado',()=>{
 const d=reviewCampaigns(run,{[id]:evidence},now)[0]
 assert.equal(d.review_valid_until,'2026-12-18T16:07:00.000Z')
 assert.equal(reviewCampaigns(run,{[id]:evidence},Date.parse(d.review_valid_until))[0].caption,undefined)
 const longer={...run,rows:[{...run.rows[0],offer:{...offer,expires_at:'2026-12-19T00:07:00Z'}}]}
 const at=Date.parse(evidence.verified_at)+7200000
 assert.equal(reviewCampaigns(longer,{[id]:evidence},at)[0].caption,undefined)
})
test('V7.2 pondera histórico só quando comparável e confirmado; não inventa zero',()=>{
 const id2='krbot-shopee-123-789',offer2={...offer,id:id2,affiliate_url:'https://s.shopee.com.br/mock-second'}
 const batch={...run,rows:[...run.rows,{...run.rows[0],id:id2,rank:2,offer:offer2}]}
 const h={source:'official_shopee',confirmed:true,window_days:30,units:12,observed_at:evidence.verified_at}
 const a={...evidence,sales_history:h},b={...evidence,affiliate_url:offer2.affiliate_url,sales_history:{...h,units:50}}
 const ready=reviewCampaigns(batch,{[id]:a,[id2]:b},now)
 assert.deepEqual(ready.map(x=>[x.rank,x.reviewPriority]),[[1,2],[2,1]])
 for(const sales_history of [null,{...h,window_days:7},{...h,units:'50'},{...h,confirmed:false},{...h,source:'unknown'}]){
  const both=reviewCampaigns(batch,{[id]:a,[id2]:{...b,sales_history}},now)
  assert.equal(both[1].verifiedSales30d,null);assert.equal(both[0].reviewPriority,undefined)
 }
 assert.equal(reviewCampaigns(run,{[id]:{...a,sales_history:{...h,units:0}}},now)[0].verifiedSales30d,0)
})
test('V7.2 painel exporta somente rascunho revalidado e permanece offline',async()=>{
 const {readFile}=await import('node:fs/promises')
 const html=await readFile(new URL('./radar-panel.html',import.meta.url),'utf8')
 assert.match(html,/connect-src 'none'/);assert.match(html,/img-src 'none'/)
 assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+href=/i)
 assert.match(html,/const current=reviewCampaigns\(run,checks\)/)
 assert.match(html,/current\.filter\(r=>r\.status==='draft_for_owner_review'\)/)
 assert.match(html,/price_unconditional:false,coupon_required:null,payment_condition_required:null/)
})
