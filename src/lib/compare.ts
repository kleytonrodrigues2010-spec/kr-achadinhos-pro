import { normalize } from '@/lib/format'
import type { PlatformId, Product } from '@/lib/types'

export interface PriceComparison {
  group: string
  /** Uma oferta por plataforma (a de menor preço), ordenadas do menor para o maior preço. */
  offers: Product[]
  cheapest: Product
  /** Diferença em centavos entre a oferta mais cara e a mais barata. */
  spreadCents: number
}

export function normalizeGroup(value: string): string {
  return normalize(value).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

/**
 * Agrupa somente produtos reais (nunca demonstrativos) com o mesmo código de
 * comparação. Um grupo só é exibido quando há ofertas em pelo menos duas plataformas.
 */
export function buildComparisons(list: Product[]): PriceComparison[] {
  const groups = new Map<string, Map<PlatformId, Product>>()
  for (const p of list) {
    if (p.isDemo || !p.compareGroup) continue
    const key = normalizeGroup(p.compareGroup)
    if (!key) continue
    const byPlatform = groups.get(key) ?? new Map<PlatformId, Product>()
    const current = byPlatform.get(p.platform)
    if (!current || p.priceCents < current.priceCents) byPlatform.set(p.platform, p)
    groups.set(key, byPlatform)
  }
  const result: PriceComparison[] = []
  for (const [group, byPlatform] of groups) {
    if (byPlatform.size < 2) continue
    const offers = [...byPlatform.values()].sort((a, b) => a.priceCents - b.priceCents)
    result.push({
      group,
      offers,
      cheapest: offers[0],
      spreadCents: offers[offers.length - 1].priceCents - offers[0].priceCents,
    })
  }
  return result.sort((a, b) => a.cheapest.name.localeCompare(b.cheapest.name, 'pt-BR'))
}

export function comparisonFor(product: Product, list: Product[]): PriceComparison | null {
  if (product.isDemo || !product.compareGroup) return null
  const key = normalizeGroup(product.compareGroup)
  return buildComparisons(list).find((c) => c.group === key) ?? null
}
