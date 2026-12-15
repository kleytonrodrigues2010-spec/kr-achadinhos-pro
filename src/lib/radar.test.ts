import { describe, expect, it } from 'vitest'
import { draftSearchParams, filterRadar, radarOpportunities, radarScore, storeSearchUrl } from './radar'
import { productInputSchema } from './product-input'

describe('Radar de Promoções', () => {
  it('tem oportunidades nas três plataformas', () => {
    for (const platform of ['tiktok-shop', 'mercado-livre', 'shopee'] as const) {
      expect(radarOpportunities.filter((o) => o.platform === platform).length).toBeGreaterThanOrEqual(5)
    }
  })

  it('não inventa comissão: só Mercado Livre traz referência de tabela', () => {
    for (const o of radarOpportunities) {
      if (o.platform !== 'mercado-livre') expect(o.commissionReference).toBeNull()
      else expect(o.commissionReference).toContain('confirmar no seu painel')
    }
  })

  it('monta busca oficial de cada loja', () => {
    expect(storeSearchUrl('shopee', 'escova secadora')).toContain('shopee.com.br/search')
    expect(storeSearchUrl('shopee', 'escova secadora')).toContain('sortBy=sales')
    expect(storeSearchUrl('mercado-livre', 'air fryer 4 litros')).toBe(
      'https://lista.mercadolivre.com.br/air-fryer-4-litros',
    )
    expect(storeSearchUrl('tiktok-shop', 'body splash')).toContain('tiktok.com/search')
  })

  it('filtra e ordena pela nota', () => {
    const list = filterRadar(radarOpportunities, { platform: 'mercado-livre', category: 'beleza' })
    expect(list.length).toBeGreaterThan(0)
    expect(list.every((o) => o.platform === 'mercado-livre' && o.category === 'beleza')).toBe(true)
    const scores = list.map(radarScore)
    expect(scores).toEqual([...scores].sort((a, b) => b - a))
  })

  it('rascunho nasce despublicado e publicar exige link de afiliado', () => {
    const params = draftSearchParams(radarOpportunities[0]!)
    expect(params.rascunho).toBe('1')
    const base = {
      id: null, name: 'Produto teste', category: 'casa' as const, platform: 'shopee' as const,
      priceCents: 5000, description: '', highlights: [], tags: [], imageUrl: null,
      affiliateUrl: null, affiliateLinkCreatedAt: null, affiliateLinkExpiresAt: null,
      compareGroup: null, featured: false, dealOfDay: false,
    }
    expect(productInputSchema.safeParse({ ...base, published: false }).success).toBe(true)
    expect(productInputSchema.safeParse({ ...base, published: true }).success).toBe(false)
  })
})
