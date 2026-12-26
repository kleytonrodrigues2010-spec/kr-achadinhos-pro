import { readFile, writeFile } from 'node:fs/promises'
const root=new URL('./',import.meta.url)
const [tpl,core,ui]=await Promise.all(['studio.template.html','core.mjs','ui.mjs'].map(name=>readFile(new URL(name,root),'utf8')))
if([core,ui].some(s=>/<\/script/i.test(s)))throw new Error('Script contém fechamento de tag HTML.')
await writeFile(new URL('studio.html',root),tpl.replace('/*__CORE__*/',()=>core).replace('/*__UI__*/',()=>ui))
