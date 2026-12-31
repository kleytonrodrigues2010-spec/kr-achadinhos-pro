import {readFileSync, writeFileSync} from 'node:fs'
const core=readFileSync(new URL('./radar-review.mjs',import.meta.url),'utf8')
  .split('// No network, no tokens, no publishing or persistence.')[0]
  .replace(/^import .*\n/gm,'').replace('export function reviewCampaigns','function reviewCampaigns')
const template=readFileSync(new URL('./radar-panel.template.html',import.meta.url),'utf8')
const html=template.replace('/* REVIEW_CORE */',()=>core)
const target=new URL('./radar-panel.html',import.meta.url)
if(process.argv.includes('--check')){
  if(readFileSync(target,'utf8')!==html) { console.error('Painel divergente');process.exitCode=1 }
}else writeFileSync(target,html)
