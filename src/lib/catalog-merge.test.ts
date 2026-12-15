import { describe, expect, it } from 'vitest'
import { seedProducts } from '@/data/seed-products'
import { mergeCatalog } from '@/lib/data'

describe('catálogo Mercado Livre', () => {
  it('tem 7 produtos Mercado Livre com link meli.la e foto', () => {
    const ml = seedProducts.filter((p) => p.platform === 'mercado-livre')
    expect(ml).toHaveLength(7)
    expect(ml.every((p) => p.affiliateUrl?.startsWith('https://meli.la/'))).toBe(true)
    expect(ml.every((p) => p.imageUrl?.includes('mlstatic.com'))).toBe(true)
  })
  it('mescla sem duplicar por id ou link', () => {
    const remote = seedProducts.slice(0, 10)
    const merged = mergeCatalog(remote)
    expect(merged).toHaveLength(17)
    expect(new Set(merged.map((p) => p.id)).size).toBe(17)
    expect(mergeCatalog(seedProducts)).toHaveLength(17)
  })
})
