import { readFile } from 'node:fs/promises'
import { runStudio } from './core.mjs'
try {
  const path=process.argv[2]
  if(!path||process.argv.length!==3)throw new Error('Uso: node growth-studio/cli.mjs arquivo.json')
  const input=JSON.parse(await readFile(path,'utf8'))
  console.log(JSON.stringify(runStudio(input),null,2))
} catch(e){console.error(e.message);process.exitCode=1}
