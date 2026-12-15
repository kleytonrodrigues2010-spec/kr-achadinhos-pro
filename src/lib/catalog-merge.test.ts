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
    expect(merged).toHaveLength(21)
    expect(new Set(merged.map((p) => p.id)).size).toBe(21)
    expect(mergeCatalog(seedProducts)).toHaveLength(21)
  })
  it('tem 4 novos TikTok Shop com link vt.tiktok.com, foto e preço', () => {
    const novos = seedProducts.filter((p) => p.affiliateUrl?.includes('ZS9aY'))
    expect(novos).toHaveLength(4)
    expect(novos.every((p) => p.platform === 'tiktok-shop')).toBe(true)
    expect(novos.every((p) => p.imageUrl?.includes('tiktokcdn.com'))).toBe(true)
    expect(novos.map((p) => p.priceCents)).toEqual([6199, 4090, 4997, 7990])
  })
})
