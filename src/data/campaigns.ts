import { normalize } from '@/lib/format'
import type { Product } from '@/lib/types'

/**
 * Campanhas sazonais do KR Achadinhos PRO ("Calendário de Promoções 365").
 *
 * Cada campanha tem uma janela de exibição (mês/dia, recorrente todo ano).
 * O banner da home mostra automaticamente a campanha ativa na data atual;
 * fora de qualquer janela, mostra o banner institucional "KR Ofertas 365".
 *
 * Datas de referência 2027: Carnaval (terça) 16/fev, Páscoa 28/mar,
 * Dia das Mães 09/mai, Dia dos Pais 08/ago, Black Friday 26/nov.
 */

export interface CampaignWindowDay {
  month: number // 1–12
  day: number // 1–31
}

export interface Campaign {
  id: string
  /** Nome curto exibido no card do calendário. */
  name: string
  /** Rótulo de meses no card do calendário (ex.: "Jan–Fev", "Data móvel"). */
  monthsLabel: string
  /** Título grande do banner hero. */
  title: string
  /** Frase de apoio do banner hero. */
  subtitle: string
  /** Texto do botão do banner. */
  ctaLabel: string
  emoji: string
  /** Classes de gradiente (fallback CSS e card do calendário). */
  gradient: string
  /** Início da janela de exibição (inclusivo). */
  start: CampaignWindowDay
  /** Fim da janela de exibição (inclusivo). Pode cruzar o ano (Ano Novo). */
  end: CampaignWindowDay
  /** Maior prioridade vence quando duas janelas se sobrepõem. */
  priority: number
  /** Categorias do catálogo relacionadas à campanha. */
  categories: string[]
  /** Palavras-chave buscadas no nome/tags do produto. */
  keywords: string[]
}

export const CAMPAIGNS: Campaign[] = [
  {
    id: 'volta-as-aulas',
    name: 'Volta às Aulas',
    monthsLabel: 'Jan–Fev',
    title: 'Volta às Aulas',
    subtitle: 'Mochilas, papelaria, organização e tudo pra começar o ano letivo economizando.',
    ctaLabel: 'Ver ofertas de Volta às Aulas',
    emoji: '🎒',
    gradient: 'from-blue-600 via-indigo-600 to-purple-600',
    start: { month: 1, day: 2 },
    end: { month: 2, day: 20 },
    priority: 1,
    categories: ['papelaria'],
    keywords: ['mochila', 'caderno', 'papelaria', 'escolar', 'estojo', 'lapis', 'caneta', 'agenda'],
  },
  {
    id: 'carnaval',
    name: 'Carnaval',
    monthsLabel: 'Fev',
    title: 'Carnaval',
    subtitle: 'Fantasia, brilho, som e tudo pra curtir a folia sem estourar o bolso.',
    ctaLabel: 'Ver ofertas de Carnaval',
    emoji: '🎭',
    gradient: 'from-fuchsia-600 via-purple-600 to-amber-500',
    start: { month: 2, day: 8 },
    end: { month: 2, day: 17 },
    priority: 2,
    categories: ['moda', 'beleza'],
    keywords: ['carnaval', 'fantasia', 'glitter', 'maquiagem'],
  },
  {
    id: 'pascoa',
    name: 'Páscoa',
    monthsLabel: 'Mar–Abr',
    title: 'Páscoa',
    subtitle: 'Chocolates, presentes e achadinhos doces pra toda a família.',
    ctaLabel: 'Ver ofertas de Páscoa',
    emoji: '🐰',
    gradient: 'from-amber-500 via-orange-500 to-rose-500',
    start: { month: 3, day: 1 },
    end: { month: 4, day: 2 },
    priority: 1,
    categories: ['kids', 'brinquedos', 'cozinha'],
    keywords: ['pascoa', 'chocolate', 'ovo de pascoa', 'coelho'],
  },
  {
    id: 'dia-das-maes',
    name: 'Dia das Mães',
    monthsLabel: 'Mai',
    title: 'Dia das Mães',
    subtitle: 'Presentes que ela vai amar: beleza, flores, carinho e economia de verdade.',
    ctaLabel: 'Ver presentes para Mães',
    emoji: '💐',
    gradient: 'from-rose-500 via-pink-500 to-fuchsia-500',
    start: { month: 5, day: 1 },
    end: { month: 5, day: 9 },
    priority: 1,
    categories: ['beleza', 'flores', 'moda'],
    keywords: ['perfume', 'flores', 'buque', 'skincare', 'presente', 'maquiagem'],
  },
  {
    id: 'festa-junina',
    name: 'Festa Junina',
    monthsLabel: 'Jun',
    title: 'Festa Junina',
    subtitle: 'Decoração, comidas típicas e tudo pro seu arraiá ficar completo.',
    ctaLabel: 'Ver ofertas Juninas',
    emoji: '🌽',
    gradient: 'from-orange-500 via-amber-500 to-lime-600',
    start: { month: 6, day: 1 },
    end: { month: 6, day: 30 },
    priority: 1,
    categories: ['cozinha', 'casa', 'jogos'],
    keywords: ['junina', 'festa junina', 'decoracao', 'pipoca'],
  },
  {
    id: 'dia-dos-pais',
    name: 'Dia dos Pais',
    monthsLabel: 'Ago',
    title: 'Dia dos Pais',
    subtitle: 'Ferramentas, tecnologia e presentes pra surpreender o paizão.',
    ctaLabel: 'Ver presentes para Pais',
    emoji: '🎁',
    gradient: 'from-sky-600 via-blue-700 to-slate-800',
    start: { month: 8, day: 1 },
    end: { month: 8, day: 8 },
    priority: 1,
    categories: ['ferramentas', 'tecnologia', 'automotivo'],
    keywords: ['ferramenta', 'parafusadeira', 'barbeador', 'relogio', 'presente'],
  },
  {
    id: 'dia-das-criancas',
    name: 'Dia das Crianças',
    monthsLabel: 'Out',
    title: 'Dia das Crianças',
    subtitle: 'Brinquedos e diversão pra criançada, com preço que cabe no bolso.',
    ctaLabel: 'Ver ofertas para Crianças',
    emoji: '🧸',
    gradient: 'from-cyan-500 via-sky-500 to-violet-500',
    start: { month: 10, day: 1 },
    end: { month: 10, day: 12 },
    priority: 1,
    categories: ['brinquedos', 'kids', 'games'],
    keywords: ['brinquedo', 'infantil', 'crianca', 'bebe'],
  },
  {
    id: 'halloween',
    name: 'Halloween',
    monthsLabel: 'Out',
    title: 'Halloween',
    subtitle: 'Decoração assustadora, fantasias e doces pro Dia das Bruxas.',
    ctaLabel: 'Ver ofertas de Halloween',
    emoji: '🎃',
    gradient: 'from-purple-700 via-violet-800 to-orange-500',
    start: { month: 10, day: 15 },
    end: { month: 10, day: 31 },
    priority: 1,
    categories: ['casa', 'moda', 'jogos'],
    keywords: ['halloween', 'fantasia', 'decoracao', 'abobora'],
  },
  {
    id: 'black-friday',
    name: 'Black Friday',
    monthsLabel: 'Nov',
    title: 'Black Friday',
    subtitle: 'O maior dia de ofertas do ano: descontos reais nas três plataformas.',
    ctaLabel: 'Ver ofertas da Black Friday',
    emoji: '🛒',
    gradient: 'from-neutral-800 via-neutral-900 to-yellow-500',
    start: { month: 11, day: 1 },
    end: { month: 11, day: 30 },
    priority: 1,
    categories: [],
    keywords: [],
  },
  {
    id: 'natal',
    name: 'Natal',
    monthsLabel: 'Dez',
    title: 'Natal',
    subtitle: 'Presentes, decoração e a ceia completa: achadinhos pra fechar o ano economizando.',
    ctaLabel: 'Ver ofertas de Natal',
    emoji: '🎄',
    gradient: 'from-red-600 via-rose-700 to-emerald-700',
    start: { month: 12, day: 1 },
    end: { month: 12, day: 26 },
    priority: 2,
    categories: ['casa', 'brinquedos', 'beleza', 'moda'],
    keywords: ['natal', 'presente', 'decoracao', 'arvore'],
  },
  {
    id: 'ano-novo',
    name: 'Ano Novo',
    monthsLabel: 'Dez–Jan',
    title: 'Ano Novo',
    subtitle: 'Comece o ano com o pé direito: organização, metas e achadinhos pra 365 dias de economia.',
    ctaLabel: 'Ver ofertas de Ano Novo',
    emoji: '🎆',
    gradient: 'from-indigo-600 via-purple-600 to-amber-400',
    start: { month: 12, day: 27 },
    end: { month: 1, day: 1 },
    priority: 2,
    categories: ['casa', 'papelaria', 'academia'],
    keywords: ['agenda', 'planner', 'organizacao', 'ano novo'],
  },
]

/** Banner exibido fora de qualquer janela de campanha. */
export const INSTITUTIONAL_BANNER = {
  id: 'ofertas-365',
  name: 'KR Ofertas 365',
  title: 'KR Ofertas 365 — Economia o ano inteiro',
  subtitle:
    'As melhores promoções, datas especiais e achadinhos da Shopee, do Mercado Livre e do TikTok Shop em um só lugar.',
  ctaLabel: 'Ver ofertas',
  emoji: '⚡',
  gradient: 'from-sky-600 via-blue-800 to-indigo-900',
} as const

function dayOfYear(month: number, day: number): number {
  // Ano fixo de 365 dias só para comparar janelas mês/dia.
  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  let total = day
  for (let m = 1; m < month; m++) total += daysInMonth[m - 1]
  return total
}

function monthDay(date: Date): number {
  return dayOfYear(date.getMonth() + 1, date.getDate())
}

/** A janela está ativa nesta data? Janelas podem cruzar a virada do ano. */
export function isCampaignActive(campaign: Campaign, date: Date): boolean {
  const now = monthDay(date)
  const start = dayOfYear(campaign.start.month, campaign.start.day)
  const end = dayOfYear(campaign.end.month, campaign.end.day)
  if (start <= end) return now >= start && now <= end
  return now >= start || now <= end
}

/**
 * Campanha ativa na data (a de maior prioridade, em caso de sobreposição).
 * Retorna `null` fora de qualquer janela — a home mostra o banner 365.
 */
export function getActiveCampaign(
  date: Date,
  campaigns: Campaign[] = CAMPAIGNS,
): Campaign | null {
  const active = campaigns.filter((c) => isCampaignActive(c, date))
  if (!active.length) return null
  return active.sort((a, b) => b.priority - a.priority)[0]
}

/** Próxima campanha a começar depois da data (considera a virada do ano). */
export function getNextCampaign(
  date: Date,
  campaigns: Campaign[] = CAMPAIGNS,
): { campaign: Campaign; startsAt: Date } | null {
  if (!campaigns.length) return null
  const year = date.getFullYear()
  let best: { campaign: Campaign; startsAt: Date } | null = null
  for (const campaign of campaigns) {
    for (const y of [year, year + 1]) {
      const startsAt = new Date(y, campaign.start.month - 1, campaign.start.day)
      if (startsAt.getTime() > date.getTime() && (!best || startsAt.getTime() < best.startsAt.getTime())) {
        best = { campaign, startsAt }
      }
    }
  }
  return best
}

/** O produto combina com a campanha (categoria relacionada ou palavra-chave)? */
export function campaignMatchesProduct(campaign: Campaign, product: Product): boolean {
  if (campaign.categories.includes(product.category)) return true
  if (!campaign.keywords.length) return false
  const haystack = normalize(
    [product.name, product.description, ...(product.tags ?? []), ...(product.highlights ?? [])].join(' '),
  )
  return campaign.keywords.some((k) => haystack.includes(normalize(k)))
}

/** Quantos produtos do catálogo combinam com a campanha. */
export function campaignProductCount(campaign: Campaign, products: Product[]): number {
  // Black Friday é a vitrine geral de ofertas: conta o catálogo inteiro.
  if (campaign.id === 'black-friday') return products.length
  return products.filter((p) => campaignMatchesProduct(campaign, p)).length
}
