// Optional real browser E2E. Runs when Playwright and Chromium are already available.
// No download or install is performed by this test.
import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {existsSync, mkdirSync, readFileSync} from 'node:fs'
import {join} from 'node:path'
const require=createRequire(import.meta.url)
let chromium
try {({chromium}=require('playwright'))}catch{}
const unavailable=!chromium||!existsSync(chromium.executablePath())
if(unavailable&&process.env.KR_REQUIRE_BROWSER==='1')throw new Error('Chromium obrigatório para a revisão visual.')
test('painel HTML em Chromium: desktop, mobile, cadastro e revisão', {skip:unavailable?'Playwright/Chromium não disponível localmente':false}, async()=>{
  const browser=await chromium.launch({headless:true})
  try{
    const page=await browser.newPage({viewport:{width:1280,height:900}})
    const errors=[],requests=[]
    page.on('pageerror',e=>errors.push(e.message))
    page.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())})
    await page.goto(new URL('./studio.html',import.meta.url).href)
    await page.locator('#nDrafts').waitFor()
    assert.equal(await page.locator('#nDrafts').innerText(),'0')
    const form=page.locator('#offerForm')
    const filled={name:'Organizador (FIXTURE DE TESTE)',price:'29.90',verified:await page.evaluate(()=>{const d=new Date(Date.now()-3600000);return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,16)}),affiliateUrl:'https://s.shopee.com.br/TESTE-NAO-PUBLICAR',evidence:'Fixture sintética',feature:'Divisórias ajustáveis',useCase:'organização de gavetas',caution:'Confira medidas'}
    for(const [k,v] of Object.entries(filled))await form.locator('[name="'+k+'"]').fill(v)
    await form.locator('[name="category"]').selectOption('organizacao')
    await form.locator('[name="channel"][value="instagram"]').check()
    for(const k of ['affiliateConfirmed','eligible','available','factsVerified','contentRights','regular'])await form.locator('[name="'+k+'"]').check()
    await form.getByRole('button',{name:'Adicionar oferta'}).click()
    assert.equal(await page.locator('#nDrafts').innerText(),'1')
    assert.match(await page.locator('#creative').innerText(),/CARROSSEL/)
    await page.getByText('Revisar para publicação manual',{exact:true}).click()
    await page.locator('#reviewBtn').click()
    assert.match(await page.locator('#reviewResult').innerText(),/Bloqueado/)
    for(const checkbox of await page.locator('#review input').all())await checkbox.check()
    await page.locator('#reviewBtn').click()
    assert.match(await page.locator('#reviewResult').innerText(),/Nenhuma publicação feita/)
    const downloading=page.waitForEvent('download')
    await page.locator('#kitDownload').click()
    const download=await downloading
    assert.equal(download.suggestedFilename(),'KR-campanha-revisada.json')
    const kit=JSON.parse(readFileSync(await download.path(),'utf8'))
    assert.equal(kit.published,false)
    assert.equal(kit.originalAffiliateUrl,filled.affiliateUrl)
    const textDownload=page.waitForEvent('download')
    await page.locator('#kitText').click()
    const txt=await textDownload
    assert.equal(txt.suggestedFilename(),'KR-campanha-revisada.txt')
    const plain=readFileSync(await txt.path(),'utf8')
    assert.match(plain,/LEGENDA/)
    assert.ok(plain.includes(filled.affiliateUrl))
    const out=process.env.KR_SCREENSHOT_DIR
    if(out)mkdirSync(out,{recursive:true})
    for(const width of [1280,390,320]){
      await page.setViewportSize({width,height:900})
      if(out){await page.evaluate(()=>window.scrollTo(0,0));await page.screenshot({path:join(out,'growth-studio-'+width+'.png')})}
      const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,id:e.id,right:Math.round(e.getBoundingClientRect().right)})).filter(e=>e.right>innerWidth+1).slice(0,12)}))
      assert.ok(layout.scroll<=layout.width,'Overflow em '+width+': '+JSON.stringify(layout))
    }
    assert.deepEqual(errors,[])
    assert.deepEqual(requests,[])
  }finally{await browser.close()}
})
