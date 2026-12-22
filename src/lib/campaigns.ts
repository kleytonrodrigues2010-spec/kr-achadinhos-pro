import type { CategoryId, Product } from './types'
import { isAllowedAffiliateUrl } from './allowed-urls'

export type Campaign = {
  id: string
  title: string
  period: string
  description: string
  emoji: string
  color: string
  categories: CategoryId[]
  start: string
  end: string
}
const iso = (d: Date) => d.toISOString().slice(0, 10)
const date = (year: number, month: number, day: number) =>
  new Date(Date.UTC(year, month - 1, day))
const offset = (d: Date, days: number) =>
  new Date(d.getTime() + days * 86400000)
function sunday(year: number, month: number, number: number) {
  const d = date(year, month, 1)
  return offset(d, ((7 - d.getUTCDay()) % 7) + 7 * (number - 1))
}
// Gregorian Easter, Meeus/Jones/Butcher.
export function easter(year: number) {
  const a = year % 19,
    b = Math.floor(year / 100),
    c = year % 100,
    d = Math.floor(b / 4),
    e = b % 4,
    f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30,
    i = Math.floor(c / 4),
    k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7,
    m = Math.floor((a + 11 * h + 22 * l) / 451)
  return date(
    year,
    Math.floor((h + l - 7 * m + 114) / 31),
    ((h + l - 7 * m + 114) % 31) + 1,
  )
}
export function campaignsForYear(year: number): Campaign[] {
  const e = easter(year)
  const carnival = offset(e, -47)
  const mother = sunday(year, 5, 2),
    father = sunday(year, 8, 2)
  const nov1 = date(year, 11, 1)
  const thanksgiving = offset(nov1, ((4 - nov1.getUTCDay() + 7) % 7) + 21)
  const bf = offset(thanksgiving, 1)
  const make = (
    id: string,
    title: string,
    period: string,
    description: string,
    emoji: string,
    color: string,
    categories: CategoryId[],
    start: Date,
    end: Date,
  ): Campaign => ({
    id,
    title,
    period,
    description,
    emoji,
    color,
    categories,
    start: iso(start),
    end: iso(end),
  })
  return [
    make(
      'verao',
      'Festival de Verão',
      'Jan–Mar',
      'Itens para o calor, passeio e casa.',
      '☀️',
      '#087ea4',
      ['casa', 'cozinha', 'moda', 'academia'],
      date(year, 1, 1),
      date(year, 3, 20),
    ),
    make(
      'escolar',
      'Volta às aulas',
      'Jan–Fev',
      'Mochilas, papelaria e organização.',
      '🎒',
      '#1358b7',
      ['papelaria'],
      date(year, 1, 1),
      offset(date(year, 3, 1), -1),
    ),
    make(
      'carnaval',
      'Carnaval',
      'Data móvel',
      'Moda, acessórios e beleza para a folia.',
      '🎭',
      '#7429ad',
      ['moda', 'beleza'],
      offset(carnival, -25),
      offset(carnival, 1),
    ),
    make(
      'consumidor',
      'Dia do Consumidor',
      'Mar',
      'Pesquise e compare antes de comprar.',
      '🛍️',
      '#0e7490',
      ['casa', 'tecnologia', 'cozinha'],
      date(year, 3, 1),
      date(year, 3, 15),
    ),
    make(
      'pascoa',
      'Páscoa',
      'Data móvel',
      'Presentes, cozinha e decoração.',
      '🐰',
      '#87501f',
      ['cozinha', 'casa', 'kids'],
      offset(e, -30),
      e,
    ),
    make(
      'maes',
      'Dia das Mães',
      'Mai',
      'Ideias para presentear.',
      '🌷',
      '#aa2855',
      ['beleza', 'moda', 'flores', 'casa'],
      offset(mother, -24),
      mother,
    ),
    make(
      'namorados',
      'Dia dos Namorados',
      'Jun',
      'Presentes para celebrar juntos.',
      '💝',
      '#a61d54',
      ['moda', 'beleza', 'flores', 'tecnologia'],
      date(year, 5, 20),
      date(year, 6, 12),
    ),
    make(
      'junina',
      'Festa Junina',
      'Jun',
      'Organize seu arraiá.',
      '🌽',
      '#b45309',
      ['cozinha', 'casa', 'moda'],
      date(year, 6, 1),
      date(year, 6, 30),
    ),
    make(
      'ferias',
      'Férias de julho',
      'Jul',
      'Diversão e conforto.',
      '🎮',
      '#196078',
      ['games', 'jogos', 'brinquedos', 'kids'],
      date(year, 7, 1),
      date(year, 7, 31),
    ),
    make(
      'pais',
      'Dia dos Pais',
      'Ago',
      'Ferramentas, tecnologia e presentes.',
      '🎁',
      '#2454a7',
      ['ferramentas', 'tecnologia', 'automotivo', 'moda'],
      offset(father, -24),
      father,
    ),
    make(
      'cliente',
      'Dia do Cliente',
      'Set',
      'Curadoria de utilidades e tecnologia.',
      '🤝',
      '#087c72',
      ['casa', 'cozinha', 'tecnologia'],
      date(year, 9, 1),
      date(year, 9, 15),
    ),
    make(
      'criancas',
      'Dia das Crianças',
      'Out',
      'Sugestões para responsáveis: confira idade indicada.',
      '🧸',
      '#a66d04',
      ['brinquedos', 'kids', 'jogos'],
      date(year, 9, 20),
      date(year, 10, 12),
    ),
    make(
      'halloween',
      'Halloween',
      'Out',
      'Fantasias e decoração.',
      '🎃',
      '#692a96',
      ['moda', 'casa'],
      date(year, 10, 13),
      date(year, 10, 31),
    ),
    make(
      'black',
      'Black Friday',
      'Nov',
      'Compare condições reais e preços finais.',
      '⚡',
      '#263348',
      ['tecnologia', 'casa', 'cozinha', 'ferramentas'],
      date(year, 11, 1),
      offset(bf, 3),
    ),
    make(
      'natal',
      'Natal',
      'Dez',
      'Presentes e decoração; confirme prazo de entrega.',
      '🎄',
      '#ab253b',
      ['casa', 'cozinha', 'moda', 'brinquedos', 'beleza'],
      date(year, 12, 1),
      date(year, 12, 25),
    ),
    make(
      'virada',
      'Réveillon',
      'Dez',
      'Seleção de ideias para a virada do ano.',
      '🎆',
      '#27617e',
      ['moda', 'casa', 'cozinha', 'beleza'],
      date(year, 12, 26),
      date(year, 12, 31),
    ),
  ]
}
export function brasilDate(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now)
}
export function campaignState(c: Campaign, today: string) {
  return today < c.start ? 'upcoming' : today > c.end ? 'ended' : 'active'
}
export function orderedCampaigns(today: string) {
  const year = Number(today.slice(0, 4))
  return [...campaignsForYear(year), ...campaignsForYear(year + 1)]
    .filter((c) => c.end >= today)
    .sort((a, b) => a.start.localeCompare(b.start))
}
export function campaignProducts(
  products: Product[],
  campaign: Campaign,
  today: string,
  now = new Date(today + 'T00:00:00-03:00'),
) {
  const categories = new Set(campaign.categories)
  return products
    .filter(
      (p) =>
        !p.isDemo &&
        categories.has(p.category) &&
        p.affiliateUrl &&
        isAllowedAffiliateUrl(p.affiliateUrl, p.platform) &&
        (!p.affiliateLinkExpiresAt ||
          (Number.isFinite(Date.parse(p.affiliateLinkExpiresAt)) &&
            Date.parse(p.affiliateLinkExpiresAt) > now.getTime())),
    )
    .sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) ||
        Number(!!b.imageUrl) - Number(!!a.imageUrl),
    )
    .slice(0, 8)
}
