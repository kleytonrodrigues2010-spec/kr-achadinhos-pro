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
    expect(merged).toHaveLength(26)
    expect(new Set(merged.map((p) => p.id)).size).toBe(26)
    expect(mergeCatalog(seedProducts)).toHaveLength(26)
  })
  it('tem 4 novos TikTok Shop com link vt.tiktok.com, foto e preço', () => {
    const novos = seedProducts.filter((p) => p.affiliateUrl?.includes('ZS9aY'))
    expect(novos).toHaveLength(4)
    expect(novos.every((p) => p.platform === 'tiktok-shop')).toBe(true)
    expect(novos.every((p) => p.imageUrl?.includes('tiktokcdn.com'))).toBe(true)
    expect(novos.map((p) => p.priceCents)).toEqual([6199, 4090, 4997, 7990])
  })
  it('tem 5 novos Shopee moda com link e preço', () => {
    const novos = seedProducts.filter((p) => p.id.startsWith('macaquinho-shopee-') || p.id.startsWith('kit-shorts-shopee-'))
    expect(novos).toHaveLength(5)
    expect(novos.every((p) => p.platform === 'shopee' && p.category === 'moda')).toBe(true)
    expect(novos.map((p) => p.priceCents)).toEqual([4890, 4890, 4890, 3990, 5689])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/9pgfWQkteO',
      'https://s.shopee.com.br/8po8KdIh3w',
      'https://s.shopee.com.br/50bPld0vvF',
      'https://s.shopee.com.br/9fNFKFQq2v',
      'https://s.shopee.com.br/6VQDYTbc3H',
    ])
  })
})
