import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const FORMATS = ['reel', 'carrossel', 'stories']
const TOPICS = [
  ['casa', 'Checklist para comparar ofertas de casa antes de comprar', 'Mostre como conferir medidas, material e frete.'],
  ['cozinha', 'Como escolher um utensílio de cozinha que você realmente vai usar', 'Compare funções e dimensões sem afirmar preços ou descontos não verificados.'],
  ['tecnologia', 'Três cuidados antes de comprar acessórios de tecnologia', 'Explique compatibilidade, garantia e avaliação do vendedor.'],
  ['beleza', 'O que conferir antes de comprar um produto de beleza', 'Mostre composição, instruções e avaliações; não prometa resultados.'],
  ['academia', 'Como comparar acessórios para treino', 'Mostre tamanho, material e uso indicado, sem promessas de saúde.'],
  ['automotivo', 'Como verificar se um acessório é compatível com seu veículo', 'Confira modelo, especificação e instruções do fabricante.'],
  ['economia', 'Como decidir se uma promoção vale a pena', 'Compare preço final com frete e confira se a compra é necessária.'],
]
const METRICS = ['reach', 'saves', 'shares']
const OPTIONAL_METRICS = ['profileVisits', 'linkClicks']
const validMetric = value => Number.isSafeInteger(value) && value >= 0 && value <= 100_000_000
const DISCLOSURE = 'Se houver link de afiliado, posso receber comissão pela compra. Preços e disponibilidade podem mudar.'
const MAX_POSTS = 500

function day(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error('Informe a data inicial no formato AAAA-MM-DD.')
  const date = new Date(value + 'T00:00:00Z')
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new Error('Data inicial inválida.')
  return date
}

export function summarizeGrowth(records = []) {
  if (!Array.isArray(records) || records.length > MAX_POSTS) throw new Error('Informe até 500 registros agregados.')
  const byFormat = Object.fromEntries(FORMATS.map(format => [format, { posts: 0, reach: 0, saves: 0, shares: 0, profileVisits: 0, linkClicks: 0 }]))
  const seen = new Set()
  for (const record of records) {
    if (!record || typeof record.postId !== 'string' || !/^[A-Za-z0-9_-]{1,80}$/.test(record.postId)
      || !FORMATS.includes(record.format) || seen.has(record.postId)) throw new Error('Registro inválido ou publicação duplicada.')
    if (METRICS.some(key => !validMetric(record[key])) || OPTIONAL_METRICS.some(key => record[key] != null && !validMetric(record[key]))) throw new Error('Métricas precisam ser inteiros não negativos e completos.')
    seen.add(record.postId)
    const result = byFormat[record.format]
    result.posts++
    for (const key of METRICS) result[key] += record[key]
    for (const key of OPTIONAL_METRICS) result[key] = result[key] === null || record[key] == null ? null : result[key] + record[key]
  }
  const formats = FORMATS.map(format => {
    const result = byFormat[format]
    return { format, ...result,
      ...(result.posts === 0 ? { profileVisits: null, linkClicks: null } : {}),
      interactionsPer100Reached: result.reach ? Math.round((result.saves + result.shares) / result.reach * 10000) / 100 : null,
      sufficientSample: result.posts >= 3 && result.reach >= 300,
    }
  })
  const eligible = formats.filter(x => x.sufficientSample).sort((a, b) => b.interactionsPer100Reached - a.interactionsPer100Reached)
  const strongestFormat = eligible.length >= 2 && eligible[0].interactionsPer100Reached > eligible[1].interactionsPer100Reached ? eligible[0].format : null
  return { formats, strongestFormat, recommendation: strongestFormat
    ? 'Teste mais uma peça do formato com maior taxa de salvamentos e compartilhamentos; mantenha um formato de comparação.'
    : 'Amostra insuficiente ou empate: teste formatos variados e registre as métricas reais antes de decidir.' }
}

export function createGrowthPlan({ startDate, metrics = [] } = {}) {
  const start = day(startDate)
  const analysis = summarizeGrowth(metrics)
  const rotation = ['reel', 'carrossel', 'stories', 'reel', 'carrossel', 'stories', 'reel']
  if (analysis.strongestFormat) rotation[6] = analysis.strongestFormat
  const days = TOPICS.map(([category, hook, brief], i) => {
    const date = new Date(start)
    date.setUTCDate(date.getUTCDate() + i)
    const format = rotation[i]
    return {
      date: date.toISOString().slice(0, 10),
      category, format, hook, brief,
      callToAction: format === 'stories' ? 'Pergunte qual tema o público quer ver a seguir.' : 'Convide quem achou útil a salvar ou compartilhar.',
      disclosure: DISCLOSURE,
      review: ['Confirmar informações e direitos de uso das imagens.', 'Se houver oferta, verificar preço final, validade e link oficial antes de divulgar.', 'Revisar a legenda e aprovar manualmente.'],
      state: 'draft',
    }
  })
  return { account: '@krachadinhospro', timezone: 'America/Sao_Paulo', mode: 'manual_review',
    autoPublish: false, days, analysis, note: 'Conteúdo educativo inicial. Não são ofertas reais, previsões de alcance ou horários ótimos.' }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const input = JSON.parse(await readFile(process.argv[2] || '/dev/stdin', 'utf8'))
    console.log(JSON.stringify(createGrowthPlan(input), null, 2))
  } catch {
    console.error('Entrada inválida. Informe um JSON com startDate e métricas agregadas opcionais.')
    process.exitCode = 1
  }
}
