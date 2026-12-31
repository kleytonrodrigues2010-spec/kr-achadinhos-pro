import {test} from 'node:test'
import assert from 'node:assert/strict'
import {reviewCampaigns} from './radar-review.mjs'
const now=Date.parse('2026-12-18T15:20:00Z'), checked='2026-12-18T15:07:00.000Z', id='krbot-shopee-123-456'
const offer={id,name:'Item simulado',price_cents:3500,affiliate_url:'https://s.shopee.com.br/mock-only',commission:0.1,discount:15,checked_at:checked,expires_at:'2026-12-18T16:07:00Z'}
const run={run_at:checked,rows:[{id,status:'selected',rank:1,offer}]}
const evidence={verified_at:'2026-12-18T15:15:00Z',price_cents:3500,variant_confirmed:true,in_stock:true,affiliate_url:offer.affiliate_url,affiliate_confirmed:true,commission:0.1,commission_confirmed:true,image_rights_confirmed:true}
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
