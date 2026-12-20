import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

import { createGrowthPlan, renderGrowthMarkdown } from './growth-core.mjs'
export { createGrowthPlan, renderGrowthMarkdown, summarizeGrowth } from './growth-core.mjs'

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const args = process.argv.slice(2)
    const markdown = args.includes('--markdown')
    const paths = args.filter(arg => arg !== '--markdown')
    if (paths.length > 1 || paths.some(arg => arg.startsWith('--'))) throw new Error('Argumento inválido.')
    const input = JSON.parse(await readFile(paths[0] || '/dev/stdin', 'utf8'))
    const plan = createGrowthPlan(input)
    console.log(markdown ? renderGrowthMarkdown(plan) : JSON.stringify(plan, null, 2))
  } catch {
    console.error('Entrada inválida. Informe um JSON com startDate e métricas agregadas opcionais.')
    process.exitCode = 1
  }
}
