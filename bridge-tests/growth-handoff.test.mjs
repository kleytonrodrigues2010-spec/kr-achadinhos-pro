import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {fromBridgeRow,makeHandoff,parseHandoff} from '../public/bridge/growth-handoff.mjs'
const r={id:'test',name:'Organizador',platform:'shopee',category:'casa',affiliate_url:'https://s.shopee.com.br/TESTE-NAO-PUBLICAR?x=a%2Fb',price_cents:1090,link_date:'2026-12-26',confirmed:true,status:'pending',token:'not copied'}
test('exportação candidata não herda confirmação, mantém URL e não carrega token',()=>{
  const c=fromBridgeRow(r),f=makeHandoff('bridge',[c])
  assert.equal(f.candidates[0].affiliateUrl,r.affiliate_url);assert.equal(f.candidates[0].confirmed,undefined);assert.equal(f.candidates[0].token,undefined)
  assert.deepEqual(parseHandoff(f),f)
})
test('não exporta itens não confirmados, duplicados, íntimos ou inválidos',()=>{
  for(const change of [{confirmed:false},{status:'published'},{status:'duplicate'},{name:'Calcinha'},{name:'Melatonina'},{price_cents:0},{link_date:'2026-02-30'}])assert.equal(fromBridgeRow({...r,...change}),null)
})
test('handler de exportação não invoca API nem RPC de publicação; shell inclui contrato',()=>{
  const app=readFileSync(new URL('../public/bridge/app.mjs',import.meta.url),'utf8')
  const handler=app.split("$('growth-export').onclick=")[1].split("$('publish').onclick=")[0]
  assert.match(handler,/busy\|\|demo/);assert.match(handler,/window.confirm/);assert.match(handler,/makeHandoff\('bridge'/)
  assert.doesNotMatch(handler,/api\.|fetch\(|\.publish\(/)
  assert.match(readFileSync(new URL('../public/bridge/index.html',import.meta.url),'utf8'),/id="growth-export"/)
  assert.match(readFileSync(new URL('../public/bridge/sw.js',import.meta.url),'utf8'),/'\.\/growth-handoff\.mjs'/)
})
