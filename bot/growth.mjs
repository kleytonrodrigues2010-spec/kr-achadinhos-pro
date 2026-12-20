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
// Educational copy only: no product, price, testimonial or promotion is presumed.
const CONTENT = {
  casa: ['Antes de colocar no carrinho, meça o espaço disponível.', 'Confira o material e as instruções de cuidado.', 'Compare o total com frete e veja se cabe no orçamento.'],
  cozinha: ['Pense na tarefa que você faz com frequência na cozinha.', 'Confira as dimensões e se o material é adequado ao uso.', 'Veja como limpar e guardar o utensílio antes de decidir.'],
  tecnologia: ['Confira o modelo do seu aparelho e o tipo de conexão.', 'Leia as especificações e as condições de garantia.', 'Compare as avaliações e a reputação do vendedor.'],
  beleza: ['Leia a composição e as instruções do fabricante.', 'Confira se o produto é indicado para o uso que você procura.', 'Observe as avaliações sem tratar relatos como garantia de resultado.'],
  academia: ['Escolha o acessório pela atividade que você pretende fazer.', 'Confira tamanho, material e indicação de uso.', 'Leia as instruções de conservação e segurança.'],
  automotivo: ['Confirme o modelo e o ano do veículo.', 'Compare as especificações da peça com as do fabricante.', 'Se tiver dúvida sobre compatibilidade ou instalação, procure orientação especializada.'],
  economia: ['Pergunte: eu realmente preciso deste produto?', 'Compare o valor total, incluindo entrega, com outras ofertas.', 'Confira as condições e a validade antes de comprar.'],
}

function createCreative(category, format, hook, callToAction) {
  const tips = CONTENT[category]
  const lines = [hook, ...tips, callToAction]
  const caption = [hook + '.', ...tips, callToAction, '#KRachadinhos #CompraConsciente'].join('\n')
  const instructions = {
    reel: { kind: 'cenas', durationSecondsSuggested: 25,
      steps: lines.map((copy, index) => ({ position: index + 1, text: copy, visual: index === 0
        ? 'Mostre o título em texto grande.' : index === 4
          ? 'Encerre com o convite na tela.' : 'Mostre a dica em texto e uma demonstração própria ou autorizada.' })) },
    carrossel: { kind: 'slides',
      steps: lines.map((copy, index) => ({ position: index + 1, text: copy, visual: index === 0
        ? 'Capa com título legível.' : index === 4
          ? 'Último slide com convite para salvar.' : 'Uma dica por slide, com exemplo visual próprio ou autorizado.' })) },
    stories: { kind: 'quadros',
      steps: lines.map((copy, index) => ({ position: index + 1, text: copy, visual: index === 4
        ? 'Se desejar, adicione manualmente a caixa de perguntas.' : 'Texto grande e fundo de alto contraste.' })) },
  }
  return { ...instructions[format], caption,
    affiliateDisclosure: 'Publicidade / link de afiliado: posso receber comissão se você comprar pelo meu link.',
    disclosureWhen: 'Inclua o aviso de forma visível antes de publicar caso o conteúdo contenha links de afiliado ou seja publicidade.' }
}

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
      averageReachPerPost: result.posts ? Math.round(result.reach / result.posts) : null,
      sufficientSample: result.posts >= 3 && result.reach >= 300,
    }
  })
  const eligible = formats.filter(x => x.sufficientSample).sort((a, b) => b.interactionsPer100Reached - a.interactionsPer100Reached)
  const strongestFormat = eligible.length >= 2 && eligible[0].interactionsPer100Reached > eligible[1].interactionsPer100Reached ? eligible[0].format : null
  return { formats, strongestFormat, reachNote: 'A soma de alcance de publicações não equivale a pessoas únicas.', recommendation: strongestFormat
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
    const callToAction = format === 'stories' ? 'Qual tema você quer ver a seguir? Responda aqui.' : 'Salve para consultar antes de comprar ou compartilhe com quem precisa.'
    return {
      date: date.toISOString().slice(0, 10),
      category, format, hook, brief,
      callToAction,
      creative: createCreative(category, format, hook, callToAction),
      disclosure: DISCLOSURE,
      review: ['Confirmar informações e direitos de uso das imagens.', 'Se houver oferta, verificar preço final, validade e link oficial antes de divulgar.', 'Revisar a legenda e aprovar manualmente.'],
      state: 'draft',
    }
  })
  return { account: '@krachadinhospro', timezone: 'America/Sao_Paulo', mode: 'manual_review',
    autoPublish: false, days, analysis, note: 'Conteúdo educativo inicial. Não são ofertas reais, previsões de alcance ou horários ótimos.' }
}

export function renderGrowthMarkdown(plan) {
  const lines = ['# KR Growth — calendário de conteúdo', '', 'Rascunhos para ' + plan.account + ' | Revisão manual; nada foi publicado.', '', plan.note, '']
  for (const item of plan.days) {
    lines.push('## ' + item.date + ' — ' + item.format + ' — ' + item.category, '', item.hook, '',
      '### Roteiro (' + item.creative.kind + ')', '')
    for (const step of item.creative.steps) lines.push(step.position + '. ' + step.text + ' — ' + step.visual)
    lines.push('', '### Legenda sugerida', '', item.creative.caption, '', item.creative.disclosureWhen,
      item.creative.affiliateDisclosure, '', '### Antes de publicar', '', ...item.review.map(x => '- [ ] ' + x), '')
  }
  lines.push('## Avaliação', '', plan.analysis.recommendation, '', plan.analysis.reachNote, '')
  return lines.join('\n')
}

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
