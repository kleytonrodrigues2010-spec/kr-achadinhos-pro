import { readFile, writeFile } from 'node:fs/promises'
const root=new URL('./',import.meta.url)
const [tpl,core,handoff,campaign,ui]=await Promise.all(['studio.template.html','core.mjs','handoff.mjs','campaign.mjs','ui.mjs'].map(name=>readFile(new URL(name,root),'utf8')))
if([core,handoff,campaign,ui].some(s=>/<\/script/i.test(s)))throw new Error('Script contém fechamento de tag HTML.')
await writeFile(new URL('studio.html',root),tpl.replace('/*__CORE__*/',()=>core).replace('/*__HANDOFF__*/',()=>handoff).replace('/*__CAMPAIGN__*/',()=>campaign.replace(/^import .*\n/,'' )).replace('/*__UI__*/',()=>ui))
