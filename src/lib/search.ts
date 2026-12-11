import { getCategory, getPlatform, priceRanges } from '@/data/fixtures'
import { normalize } from '@/lib/format'
import type { CategoryId, PlatformId, PriceRangeId, Product } from '@/lib/types'

/** Sinônimos usados pela busca inteligente (termo digitado → termos equivalentes). */
const synonyms: Record<string, string[]> = {
  fone: ['headphone', 'earbuds', 'audio'],
  headphone: ['fone'],
  airfryer: ['fritadeira', 'air fryer'],
  fritadeira: ['airfryer'],
  relogio: ['smartwatch'],
  smartwatch: ['relogio'],
  celular: ['smartphone', 'telefone'],
  carro: ['automotivo', 'veiculo', 'veicular'],
  treino: ['academia', 'fitness', 'musculacao'],
  academia: ['treino', 'fitness'],
  tenis: ['calcado', 'sapato'],
  sapato: ['tenis', 'calcado'],
  cabelo: ['secador', 'hair'],
  pele: ['skincare'],
  luz: ['luminaria', 'led'],
  furadeira: ['parafusadeira'],
  bolsa: ['mochila'],
  barato: [],
}

export type SortId = 'relevancia' | 'menor-preco' | 'maior-preco'

export interface ProductFilters {
  q?: string
  plataforma?: PlatformId
  categoria?: CategoryId
  preco?: PriceRangeId
  ordem?: SortId
}

function haystack(p: Product): string {
  return normalize(
    [
      p.name,
      p.description,
      p.highlights.join(' '),
      p.tags.join(' '),
      getCategory(p.category)?.label ?? '',
      getPlatform(p.platform)?.label ?? '',
    ].join(' '),
  )
}

/**
 * Pontua o produto para a consulta: aceita acentos ou não, palavras em qualquer
 * ordem, sinônimos e prefixos ("fri" encontra "fritadeira").
 */
export function scoreProduct(p: Product, query: string): number {
  const tokens = normalize(query).split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return 1
  const name = normalize(p.name)
  const text = haystack(p)
  const words = text.split(/[^a-z0-9-]+/)
  let score = 0
  for (const token of tokens) {
    const variants = [token, ...(synonyms[token] ?? [])]
    let best = 0
    for (const v of variants) {
      if (name.includes(v)) best = Math.max(best, v === token ? 5 : 4)
      else if (words.some((w) => w.startsWith(v))) best = Math.max(best, 3)
      else if (text.includes(v)) best = Math.max(best, 2)
    }
    if (best === 0) return 0 // todas as palavras precisam corresponder
    score += best
  }
  return score
}

export function filterProducts(list: Product[], f: ProductFilters): Product[] {
  const range = priceRanges.find((r) => r.id === f.preco)
  const scored = list
    .filter((p) => !f.plataforma || p.platform === f.plataforma)
    .filter((p) => !f.categoria || p.category === f.categoria)
    .filter(
      (p) =>
        !range ||
        (p.priceCents >= range.minCents &&
          (range.maxCents === null || p.priceCents < range.maxCents)),
    )
    .map((p) => ({ p, score: f.q ? scoreProduct(p, f.q) : 1 }))
    .filter((x) => x.score > 0)

  const ordem = f.ordem ?? 'relevancia'
  scored.sort((a, b) => {
    if (ordem === 'menor-preco') return a.p.priceCents - b.p.priceCents
    if (ordem === 'maior-preco') return b.p.priceCents - a.p.priceCents
    return b.score - a.score || Number(b.p.featured) - Number(a.p.featured)
  })
  return scored.map((x) => x.p)
}
