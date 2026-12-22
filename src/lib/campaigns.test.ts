import { describe, it, expect } from 'vitest'
import {
  campaignsForYear,
  campaignState,
  brasilDate,
  campaignProducts,
  easter,
} from './campaigns'
import { growthReview, reviewApproved } from './growth-review'
import { growthCandidates } from '../data/growth-candidates'
import type { Product } from './types'
const p: Product = {
  id: 'p',
  name: 'Produto',
  category: 'papelaria',
  platform: 'shopee',
  priceCents: 100,
  description: '',
  highlights: [],
  tags: [],
  imageUrl: null,
  affiliateUrl: 'https://s.shopee.com.br/test',
  affiliateLinkCreatedAt: null,
  affiliateLinkExpiresAt: null,
  compareGroup: null,
  featured: false,
  dealOfDay: false,
  isDemo: false,
  updatedAt: '2026-12-22',
}
describe('KR Ofertas 365', () => {
  it('calcula feriados móveis no Brasil', () => {
    expect(easter(2027).toISOString().slice(0, 10)).toBe('2027-03-28')
    const c = campaignsForYear(2027)
    expect(c.find((x) => x.id === 'carnaval')?.end).toBe('2027-02-10')
    expect(c.find((x) => x.id === 'maes')?.end).toBe('2027-05-09')
    expect(c.find((x) => x.id === 'pais')?.end).toBe('2027-08-08')
    expect(c.find((x) => x.id === 'black')?.end).toBe('2027-11-29')
  })
  it('respeita horário de Brasília', () =>
    expect(brasilDate(new Date('2026-12-22T01:00:00Z'))).toBe('2026-12-21'))
  it('classifica campanha e exclui demo, link nulo e expirado', () => {
    const c = campaignsForYear(2027).find((x) => x.id === 'escolar')!
    expect(campaignState(c, '2027-01-01')).toBe('active')
    expect(
      campaignProducts(
        [
          p,
          { ...p, id: 'no', affiliateUrl: null },
          { ...p, id: 'demo', isDemo: true },
          { ...p, id: 'expired', affiliateLinkExpiresAt: '2026-12-01' },
        ],
        c,
        '2027-01-02',
      ).map((x) => x.id),
    ).toEqual(['p'])
  })
})
describe('Missão Primeira Venda', () => {
  it('mantém quinze candidatos distintos e não inventa produtos', () => {
    expect(growthCandidates).toHaveLength(15)
    expect(new Set(growthCandidates.map((x) => x.id)).size).toBe(15)
    expect(growthReview([]).every((r) => !r.linkReady)).toBe(true)
  })
  it('bloqueia domínio inválido e exige todas as verificações', () => {
    const item = {
      ...p,
      id: growthCandidates[0].id,
      affiliateUrl: 'https://example.org/test',
    }
    expect(growthReview([item])[0].linkReady).toBe(false)
    expect(reviewApproved(true, [true, true, true, false])).toBe(false)
    expect(reviewApproved(true, [true, true, true, true])).toBe(true)
    expect(reviewApproved(false, [true, true, true, true])).toBe(false)
  })
})
