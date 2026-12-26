import test from 'node:test'
import assert from 'node:assert/strict'
import {fromSiteProduct,fromBridgeRow,makeHandoff,parseHandoff} from './handoff.mjs'
const url='https://meli.la/TESTE-NAO-PUBLICAR?campaign=X%2FY&foo=2'
const p={id:'p1',name:'Organizador',category:'casa',platform:'mercadolivre',affiliateUrl:url,priceCents:1990,affiliateLinkCreatedAt:'2026-12-26T03:00:00Z',affiliateLinkExpiresAt:null,isDemo:false,description:'not copied',token:'secret-test',isAdmin:true}
const b={id:'bridge1',name:'Organizador',category:'casa',platform:'mercado-livre',affiliate_url:url,price_cents:1990,link_date:'2026-12-26',status:'pending',confirmed:true,token:'secret-test',image_url:'not copied'}
test('site e Bridge adaptam a mesma URL original sem transferir campos privados',()=>{
  const c=fromSiteProduct(p), d=fromBridgeRow(b)
  assert.equal(c.affiliateUrl,url);assert.equal(d.affiliateUrl,url)
  assert.equal(c.platform,'mercado-livre');assert.equal(d.linkCreatedAt,'2026-12-26T03:00:00.000Z')
  for(const k of ['description','token','isAdmin','confirmed','image_url','verifiedAt','channels','affiliateConfirmed']){assert.equal(c[k],undefined);assert.equal(d[k],undefined)}
  assert.deepEqual(parseHandoff(makeHandoff('site',[c],Date.parse('2026-12-26T20:00:00Z'))).candidates,[c])
})
test('demo, restritos, categoria fora do piloto, preços e links inválidos são rejeitados',()=>{
  for(const change of [{isDemo:true},{name:'Melatonina Fini'},{name:'Camisola íntima'},{name:'Vibrador'},{category:'beleza'},{priceCents:0},{affiliateUrl:'https://meli.la.evil.test/a'},{affiliateUrl:'https://user@meli.la/a'},{affiliateUrl:'https://meli.la/'},{affiliateUrl:url+' '},{platform:'amazon'}])assert.equal(fromSiteProduct({...p,...change}),null,JSON.stringify(change))
  for(const change of [{confirmed:false},{status:'duplicate'},{link_date:'2026-02-30'},{name:'Calcinha'},{price_cents:null}])assert.equal(fromBridgeRow({...b,...change}),null,JSON.stringify(change))
})
test('arquivo não pode promover candidato a oferta confirmada; dados extras descartados',()=>{
  const c={...fromSiteProduct(p),affiliateConfirmed:true,channels:['instagram'],verifiedAt:'2026-12-26T20:00:00Z',contentRights:true}
  const file=makeHandoff('site',[c])
  assert.equal(file.candidates[0].affiliateConfirmed,undefined)
  assert.equal(file.candidates[0].channels,undefined)
  assert.throws(()=>parseHandoff({...file,schema:'unknown'}))
  assert.throws(()=>parseHandoff({...file,origin:'external'}))
})
test('duplicados, mais de 100, vazio e TikTok sem data são recusados',()=>{
  const c=fromSiteProduct(p)
  assert.throws(()=>makeHandoff('site',[c,{...c,id:'p2'}]))
  assert.throws(()=>makeHandoff('site',Array(101).fill(c)))
  assert.throws(()=>makeHandoff('site',[]))
  assert.equal(fromSiteProduct({...p,platform:'tiktok-shop',affiliateUrl:'https://vt.tiktok.com/TESTE',affiliateLinkCreatedAt:null}),null)
})
