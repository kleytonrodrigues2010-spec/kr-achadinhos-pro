import { categories, platforms } from '@/data/fixtures'
import { isAllowedAffiliateUrl } from '@/lib/allowed-urls'
import type { CategoryId, PlatformId } from '@/lib/types'

/** Converte apenas aliases legados auditados; não altera o registro no banco. */
export function catalogPlatform(value: string): PlatformId | null {
  const normalized = value === 'mercadolivre' ? 'mercado-livre' : value
  return platforms.find((p) => p.id === normalized)?.id ?? null
}
export function catalogCategory(value: string): CategoryId | null {
  const normalized = value === 'eletronicos' ? 'tecnologia' : value === 'esportes' ? 'academia' : value
  return categories.find((c) => c.id === normalized)?.id ?? null
}

interface CatalogIdentity {
  id: string
  name: string
  platform: string
  category: string
  price_cents: number | null
  affiliate_url: string | null
}
export type CatalogIssue = 'plataforma fora do escopo atual' | 'categoria não mapeada' | 'preço ausente ou inválido' | 'link inválido para a plataforma'
export type CatalogCompatibility =
  | { compatible: true; platform: PlatformId; category: CategoryId; priceCents: number }
  | { compatible: false; issues: CatalogIssue[] }

export function classifyCatalogRow(row: CatalogIdentity): CatalogCompatibility {
  const platform = catalogPlatform(row.platform)
  const category = catalogCategory(row.category)
  const price = row.price_cents
  const issues: CatalogIssue[] = []
  if (!platform) issues.push('plataforma fora do escopo atual')
  if (!category) issues.push('categoria não mapeada')
  if (price === null || !Number.isSafeInteger(price) || price <= 0) issues.push('preço ausente ou inválido')
  if (platform && row.affiliate_url !== null && (
    typeof row.affiliate_url !== 'string' ||
    !row.affiliate_url ||
    row.affiliate_url !== row.affiliate_url.trim() ||
    /[\s\\]/.test(row.affiliate_url) ||
    !isAllowedAffiliateUrl(row.affiliate_url, platform)
  )) issues.push('link inválido para a plataforma')
  if (issues.length || !platform || !category || price === null) return { compatible: false, issues }
  return { compatible: true, platform, category, priceCents: price }
}

/** Um catálogo remoto autoritativo não deve reintroduzir produtos do seed. */
export function catalogUsesReserve(mode: string | undefined): boolean {
  return mode !== 'remote'
}
