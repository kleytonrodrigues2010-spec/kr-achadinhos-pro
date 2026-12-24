import { describe, expect, it } from 'vitest'
import {
  CAMPAIGNS,
  campaignMatchesProduct,
  campaignProductCount,
  getActiveCampaign,
  getNextCampaign,
  isCampaignActive,
} from './campaigns'
import type { Product } from '@/lib/types'

const d = (iso: string) => new Date(`${iso}T12:00:00`)

function product(partial: Partial<Product>): Product {
  return {
    id: 'x',
    name: '',
    category: 'casa',
    platform: 'shopee',
    priceCents: 1000,
    description: '',
    highlights: [],
    tags: [],
    imageUrl: null,
    affiliateUrl: null,
    affiliateLinkCreatedAt: null,
    affiliateLinkExpiresAt: null,
    compareGroup: null,
    ...partial,
  } as Product
}

describe('getActiveCampaign — seleção pela data', () => {
  it('24/12 é Natal', () => {
    expect(getActiveCampaign(d('2026-12-24'))?.id).toBe('natal')
  })

  it('26/12 ainda é Natal; 27/12 vira Ano Novo', () => {
    expect(getActiveCampaign(d('2026-12-26'))?.id).toBe('natal')
    expect(getActiveCampaign(d('2026-12-27'))?.id).toBe('ano-novo')
  })

  it('Ano Novo cruza a virada do ano (01/01) e acaba antes da Volta às Aulas', () => {
    expect(getActiveCampaign(d('2027-01-01'))?.id).toBe('ano-novo')
    expect(getActiveCampaign(d('2027-01-02'))?.id).toBe('volta-as-aulas')
  })

  it('Carnaval tem prioridade sobre Volta às Aulas na sobreposição de fevereiro', () => {
    expect(getActiveCampaign(d('2027-02-10'))?.id).toBe('carnaval')
    expect(getActiveCampaign(d('2027-02-19'))?.id).toBe('volta-as-aulas')
  })

  it('Páscoa 2027 (28/mar) está na janela; 03/abr está fora de qualquer janela', () => {
    expect(getActiveCampaign(d('2027-03-28'))?.id).toBe('pascoa')
    expect(getActiveCampaign(d('2027-04-03'))).toBeNull()
  })

  it('Dia das Mães vai até 09/mai/2027', () => {
    expect(getActiveCampaign(d('2027-05-09'))?.id).toBe('dia-das-maes')
    expect(getActiveCampaign(d('2027-05-10'))).toBeNull()
  })

  it('Festa Junina em junho e Dia dos Pais até 08/ago/2027', () => {
    expect(getActiveCampaign(d('2027-06-15'))?.id).toBe('festa-junina')
    expect(getActiveCampaign(d('2027-08-08'))?.id).toBe('dia-dos-pais')
    expect(getActiveCampaign(d('2027-08-09'))).toBeNull()
  })

  it('Dia das Crianças até 12/out e Halloween de 15 a 31/out', () => {
    expect(getActiveCampaign(d('2027-10-12'))?.id).toBe('dia-das-criancas')
    expect(getActiveCampaign(d('2027-10-13'))).toBeNull()
    expect(getActiveCampaign(d('2027-10-31'))?.id).toBe('halloween')
  })

  it('Black Friday cobre novembro (26/nov/2027)', () => {
    expect(getActiveCampaign(d('2027-11-26'))?.id).toBe('black-friday')
  })

  it('toda campanha é ativável em algum dia do ano', () => {
    for (const c of CAMPAIGNS) {
      const start = new Date(2027, c.start.month - 1, c.start.day, 12)
      expect(isCampaignActive(c, start), c.id).toBe(true)
    }
  })
})

describe('getNextCampaign', () => {
  it('depois da Páscoa, a próxima é o Dia das Mães (01/mai)', () => {
    const next = getNextCampaign(d('2027-04-03'))
    expect(next?.campaign.id).toBe('dia-das-maes')
    expect(next?.startsAt.getMonth()).toBe(4)
    expect(next?.startsAt.getDate()).toBe(1)
  })

  it('no fim do ano, a próxima é a Volta às Aulas do ano seguinte', () => {
    const next = getNextCampaign(d('2026-12-28'))
    expect(next?.campaign.id).toBe('volta-as-aulas')
    expect(next?.startsAt.getFullYear()).toBe(2027)
  })
})

describe('campaignMatchesProduct / campaignProductCount', () => {
  const volta = CAMPAIGNS.find((c) => c.id === 'volta-as-aulas')!
  const maes = CAMPAIGNS.find((c) => c.id === 'dia-das-maes')!

  it('combina por categoria relacionada', () => {
    expect(campaignMatchesProduct(volta, product({ category: 'papelaria' }))).toBe(true)
  })

  it('combina por palavra-chave no nome (sem acento)', () => {
    expect(campaignMatchesProduct(volta, product({ name: 'Mochila Escolar Infantil' }))).toBe(true)
    expect(campaignMatchesProduct(maes, product({ name: 'Perfume Feminino 100ml' }))).toBe(true)
  })

  it('não combina produto sem relação', () => {
    expect(campaignMatchesProduct(volta, product({ name: 'Furadeira 12V', category: 'ferramentas' }))).toBe(false)
  })

  it('conta os produtos relacionados', () => {
    const list = [
      product({ category: 'papelaria' }),
      product({ name: 'Caderno pautado' }),
      product({ name: 'Furadeira', category: 'ferramentas' }),
    ]
    expect(campaignProductCount(volta, list)).toBe(2)
  })
})
