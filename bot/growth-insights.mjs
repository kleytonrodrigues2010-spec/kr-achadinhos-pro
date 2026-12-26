import { pathToFileURL } from 'node:url'
import { collectGrowthInsights } from './growth-insights-core.mjs'
export { collectGrowthInsights }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    console.log(JSON.stringify(await collectGrowthInsights(process.env), null, 2))
  } catch {
    console.error('Consulta Instagram não concluída. Confira configuração, conta, permissões e disponibilidade da API.')
    process.exitCode = 1
  }
}
