// Exercises the actual bundled script against a minimal DOM adapter.
// Does not emulate CSS, layout, HTML form validation or browser security.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import vm from 'node:vm'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const template=read('studio.template.html'), built=read('studio.html')
const ids=[...template.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])
const start=Date.parse('2026-12-26T21:00:00Z')
class Element {
  constructor(tag='div'){this.tag=tag;this.children=[];this.listeners={};this.value='';this.checked=false;this.disabled=false;this._text=''}
  set textContent(x){this._text=String(x);this.children=[]}
  get textContent(){return this._text+this.children.map(n=>n.textContent).join('')}
  append(...nodes){this.children.push(...nodes);if(this.tag==='select'&&this.children.length===nodes.length)this.value=nodes[0]?.value??''}
  replaceChildren(...nodes){this._text='';this.children=[];this.value='';this.append(...nodes)}
  addEventListener(event,cb){this.listeners[event]=cb}
  querySelectorAll(){return this.children}
  fire(event){return this.listeners[event]?.({target:this,preventDefault(){}})}
  click(){return this.fire('click')}
}
function boot(){
  const map=Object.fromEntries(ids.map(id=>[id,new Element(id==='draftSelect'?'select':'div')]))
  for(const match of template.matchAll(/<[^>]+\bid="([^"]+)"[^>]*\bdisabled\b[^>]*>/g))map[match[1]].disabled=true
  let now=start, clipboard='', downloads=[]
  map.offerForm.reset=()=>{map.offerForm.fields={}}
  map.offerForm.elements={namedItem:k=>({set value(v){(map.offerForm.fields??={})[k]=v}})}
  class Clock extends Date{static now(){return now} constructor(...a){super(...(a.length?a:[now]))}}
  map.review.children=[...template.match(/<fieldset id="review">([\s\S]*?)<\/fieldset>/)[1].matchAll(/value="([^"]+)"/g)].map(m=>Object.assign(new Element('input'),{value:m[1]}))
  const document={getElementById:id=>{if(!map[id])throw new Error('Missing element '+id);return map[id]},createElement:tag=>{const n=new Element(tag);if(tag==='a')n.click=()=>{};return n}}
  class FD{constructor(form){this.fields=form.fields||{}}get(k){return this.fields[k]??null}getAll(k){return this.fields[k]??[]}has(k){return Object.hasOwn(this.fields,k)}}
  class LocalURL extends URL{static createObjectURL(blob){downloads.push(blob.type?.startsWith('text/plain')?blob.parts[0]:JSON.parse(blob.parts[0]));return 'blob:local'}static revokeObjectURL(){}}
  const code=built.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/^export /gm,'')
  vm.runInNewContext(code,{document,Date:Clock,Intl,URL:LocalURL,Blob:class{constructor(parts,opts){this.parts=parts;this.type=opts?.type}},crypto:{randomUUID:()=> 'test-offer'},FormData:FD,navigator:{clipboard:{writeText:async t=>{clipboard=t}}},confirm:()=>true,setTimeout:()=>{} })
  function submit(id,fields){map[id].fields=fields;map[id].fire('submit')}
  function importInput(input){map.input.value=JSON.stringify(input);map.import.click()}
  return {map,submit,importInput,advance:ms=>{now+=ms},clipboard:()=>clipboard,downloads}
}
const fields={name:'Organizador de gaveta (TESTE NÃO PUBLICAR)',platform:'shopee',category:'organizacao',price:'29.90',verified:'2026-12-26T20:00:00Z',affiliateUrl:'https://s.shopee.com.br/TESTE-NAO-PUBLICAR',evidence:'Fixture sintética, não é anúncio',feature:'Divisórias ajustáveis',useCase:'organizar gavetas',caution:'Confira medidas.',channel:['instagram','site'],affiliateConfirmed:'on',eligible:'on',available:'on',factsVerified:'on',contentRights:'on',regular:'on'}
test('template e bundle reproduzíveis, IDs únicos e sem dependência remota executável',()=>{
  assert.equal(new Set(ids).size,ids.length)
  assert.equal(built,template.replace('/*__CORE__*/',()=>read('core.mjs')).replace('/*__HANDOFF__*/',()=>read('handoff.mjs')).replace('/*__CAMPAIGN__*/',()=>read('campaign.mjs').replace(/^import .*\n/,'' )).replace('/*__UI__*/',()=>read('ui.mjs')))
  assert.doesNotMatch(built,/<script[^>]+src=|<iframe|\bfetch\s*\(|\bXMLHttpRequest\b|\bWebSocket\b/)
})
test('inicia vazio e calendário educativo de sete dias',()=>{const {map}=boot();assert.equal(map.nReady.textContent,'0');assert.equal(map.nDrafts.textContent,'0');assert.equal(map.calendar.children.length,7);assert.equal(map.copy.disabled,true)})
test('cadastro realista de teste, seleção, cópia e checklist sem publicação',async()=>{
  const b=boot(),{map}=b;b.submit('offerForm',fields)
  assert.equal(map.nReady.textContent,'1');assert.equal(map.nDrafts.textContent,'2');assert.match(map.creative.textContent,/CARROSSEL/);assert.match(map.creative.textContent,/29,90/)
  map.reviewBtn.click();assert.match(map.reviewResult.textContent,/Bloqueado/)
  for(const c of map.review.children)c.checked=true
  map.reviewBtn.click();assert.match(map.reviewResult.textContent,/Nenhuma publicação feita/)
  await map.copy.click();assert.match(b.clipboard(),/RASCUNHO/)
  map.draftSelect.value='1';map.draftSelect.fire('change');assert.match(map.creative.textContent,/ARTIGO/);assert.ok(map.review.children.every(c=>!c.checked))
  map.export.click();assert.equal(b.downloads[0].published,false);assert.equal(b.downloads[0].drafts.length,2)
})
test('duplicata e oferta sensível não geram conteúdo',()=>{
  const b=boot();b.submit('offerForm',fields);b.submit('offerForm',fields);assert.equal(b.map.nDrafts.textContent,'0');assert.match(b.map.radar.textContent,/duplicada/)
  b.map.clear.click();b.submit('offerForm',{...fields,name:'Melatonina Fini'});assert.equal(b.map.nDrafts.textContent,'0')
})
test('oferta expirada bloqueia revisão, cópia e relatório',async()=>{
  const b=boot();b.submit('offerForm',fields);b.advance(24*3600000)
  for(const c of b.map.review.children)c.checked=true
  b.map.reviewBtn.click();assert.match(b.map.reviewResult.textContent,/Bloqueado/)
  await b.map.copy.click();assert.equal(b.clipboard(),'');assert.match(b.map.message.textContent,/expirada/)
  b.map.export.click();assert.equal(b.downloads[0].drafts.length,0)
})
test('métricas manuais, atualização sem duplicata, dados ausentes e rejeição transacional',()=>{
  const b=boot();const m={id:'post1',channel:'instagram',format:'reel',variant:'A',source:'painel próprio',measuredAt:'2026-12-26T21:00:00Z',reach:'1000',clicks:'50',orders:'2',sameWindowConfirmed:'on',salesAttributionConfirmed:'on'}
  b.submit('metricForm',m);assert.match(b.map.diagnostics.textContent,/5%.*4%/)
  b.submit('metricForm',{...m,clicks:'100'});assert.equal(JSON.parse(b.map.input.value).metrics.length,1);assert.match(b.map.metricsMessage.textContent,/atualizado/)
  b.submit('metricForm',{...m,salesAttributionConfirmed:undefined,orders:'-1'});assert.match(b.map.metricsMessage.textContent,/Erro/);assert.equal(JSON.parse(b.map.input.value).metrics[0].clicks,100)
  b.submit('metricForm',{...m,id:'post2',orders:'',clicks:''});assert.equal(JSON.parse(b.map.input.value).metrics[1].orders,null)
})
test('comissão muda de estado e não soma duas vezes; exporta e limpa sessão',()=>{
  const b=boot();const c={id:'com1',platform:'shopee',status:'pendente',source:'painel Shopee',amount:'10.25'}
  b.submit('commissionForm',c);assert.match(b.map.pending.textContent,/10,25/)
  b.submit('commissionForm',{...c,status:'paga'});assert.match(b.map.paid.textContent,/10,25/);assert.match(b.map.pending.textContent,/0,00/)
  b.map.saveInput.click();assert.equal(b.downloads[0].commissions.length,1)
  b.map.clear.click();assert.match(b.map.paid.textContent,/0,00/);assert.equal(JSON.parse(b.map.input.value).commissions.length,0)
})
test('importação inválida preserva sessão anterior; remoção é local',()=>{
  const b=boot();b.submit('offerForm',fields);b.importInput({offers:'invalid'});assert.match(b.map.metricsMessage.textContent,/Erro/);assert.equal(b.map.nReady.textContent,'1')
  b.map.radar.children[0].children[2].click();assert.equal(b.map.nReady.textContent,'0')
})
test('handoff do catálogo: somente preenche ficha e remove confirmações anteriores',()=>{
  const b=boot(),{map}=b
  b.submit('offerForm',fields)
  const input={schema:'kr-growth-handoff/v1',origin:'site',exportedAt:'2026-12-26T20:00:00.000Z',candidates:[{id:'p2',name:'Organizador de livros',category:'casa',platform:'mercado-livre',affiliateUrl:'https://meli.la/TESTE-NAO-PUBLICAR?x=1&y=a%2Fb',priceCents:3990,linkCreatedAt:null,linkExpiresAt:null,affiliateConfirmed:true,verifiedAt:'2026-12-26T20:00:00Z',channels:['instagram']}]}
  map.handoffInput.value=JSON.stringify(input);map.handoffImport.click()
  assert.match(map.handoffMessage.textContent,/1 candidatos/)
  assert.equal(map.nDrafts.textContent,'2') // old offer only
  map.handoffLoad.click()
  assert.equal(map.offerForm.fields.affiliateUrl,input.candidates[0].affiliateUrl)
  assert.equal(map.offerForm.fields.price,'39.90')
  for(const k of ['affiliateConfirmed','regular','verified','channel','eligible','contentRights','evidence'])assert.equal(map.offerForm.fields[k],undefined)
  assert.match(map.handoffMessage.textContent,/Nenhum dado aprovado/)
  map.clear.click();assert.equal(map.handoffLoad.disabled,true)
})
test('handoff restrito e arquivo inválido não criam rascunhos',()=>{
  const b=boot(),{map}=b
  map.handoffInput.value=JSON.stringify({schema:'kr-growth-handoff/v1',origin:'bridge',exportedAt:'2026-12-26T20:00:00.000Z',candidates:[{id:'p1',name:'Melatonina',category:'academia',platform:'shopee',affiliateUrl:'https://s.shopee.com.br/TESTE',priceCents:1000,linkCreatedAt:null,linkExpiresAt:null}]})
  map.handoffImport.click();assert.match(map.handoffMessage.textContent,/Erro/);assert.equal(map.nDrafts.textContent,'0');assert.equal(map.handoffLoad.disabled,true)
})
test('kit exige revisão válida, expira e é exportado sem publicar',()=>{
 const b=boot(),{map}=b;b.submit('offerForm',fields)
 assert.equal(map.kitDownload.disabled,true)
 map.reviewBtn.click();assert.equal(map.kitDownload.disabled,true)
 for(const c of map.review.children)c.checked=true
 map.reviewBtn.click();assert.equal(map.kitDownload.disabled,false)
 map.kitDownload.click();assert.equal(b.downloads[0].schema,'kr-growth-publication-kit/v1');assert.equal(b.downloads[0].published,false)
 map.review.children[0].checked=false;map.review.fire('change');assert.equal(map.kitDownload.disabled,true)
 map.review.children[0].checked=true;map.reviewBtn.click();b.advance(24*3600000);map.kitDownload.click()
 assert.equal(b.downloads.length,1);assert.match(map.reviewResult.textContent,/Bloqueado/)
})
test('texto e legenda só são exportados depois de revisar e expiram',async()=>{
 const b=boot(),{map}=b;b.submit('offerForm',fields)
 assert.equal(map.kitText.disabled,true);assert.equal(map.kitCaption.disabled,true)
 for(const c of map.review.children)c.checked=true
 map.reviewBtn.click();map.kitText.click();await map.kitCaption.click()
 assert.match(b.downloads[0],/LEGENDA \(COPIAR SOMENTE ESTA SEÇÃO\)/)
 assert.match(b.clipboard(),/Publicidade/);assert.doesNotMatch(b.clipboard(),/INSTRUÇÕES/)
 b.advance(24*3600000);map.kitText.click();assert.equal(b.downloads.length,1);assert.equal(map.kitCaption.disabled,true)
})
