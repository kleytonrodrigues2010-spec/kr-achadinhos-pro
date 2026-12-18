import { describe, expect, it } from 'vitest'
import { seedProducts } from '@/data/seed-products'
import { mergeCatalog } from '@/lib/data'

describe('catálogo Mercado Livre', () => {
  it('tem 7 produtos Mercado Livre com link meli.la e foto', () => {
    const ml = seedProducts.filter((p) => p.platform === 'mercado-livre')
    expect(ml).toHaveLength(7)
    expect(
      ml.every((p) => p.affiliateUrl?.startsWith('https://meli.la/')),
    ).toBe(true)
    expect(ml.every((p) => p.imageUrl?.includes('mlstatic.com'))).toBe(true)
  })
  it('mescla sem duplicar por id ou link', () => {
    const remote = seedProducts.slice(0, 10)
    const merged = mergeCatalog(remote)
    expect(merged).toHaveLength(44)
    expect(new Set(merged.map((p) => p.id)).size).toBe(44)
    expect(mergeCatalog(seedProducts)).toHaveLength(44)
  })
  it('tem 4 novos TikTok Shop com link vt.tiktok.com, foto e preço', () => {
    const novos = seedProducts.filter((p) => p.affiliateUrl?.includes('ZS9aY'))
    expect(novos).toHaveLength(4)
    expect(novos.every((p) => p.platform === 'tiktok-shop')).toBe(true)
    expect(novos.every((p) => p.imageUrl?.includes('tiktokcdn.com'))).toBe(true)
    expect(novos.map((p) => p.priceCents)).toEqual([6199, 4090, 4997, 7990])
  })
  it('tem 5 novos Shopee moda com link e preço', () => {
    const novos = seedProducts.filter(
      (p) =>
        p.id.startsWith('macaquinho-shopee-') ||
        p.id.startsWith('kit-shorts-shopee-'),
    )
    expect(novos).toHaveLength(5)
    expect(
      novos.every((p) => p.platform === 'shopee' && p.category === 'moda'),
    ).toBe(true)
    expect(novos.map((p) => p.priceCents)).toEqual([
      4890, 4890, 4890, 3990, 5689,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/9pgfWQkteO',
      'https://s.shopee.com.br/8po8KdIh3w',
      'https://s.shopee.com.br/50bPld0vvF',
      'https://s.shopee.com.br/9fNFKFQq2v',
      'https://s.shopee.com.br/6VQDYTbc3H',
    ])
  })
  it('tem 28 Shopee no total e 10 novos de 17/12 com link e preço do painel', () => {
    const shopee = seedProducts.filter((p) => p.platform === 'shopee')
    expect(shopee).toHaveLength(28)
    const novos = shopee.filter(
      (p) =>
        p.affiliateLinkCreatedAt?.startsWith('2026-12-17') &&
        p.id !== 'sofa-cama-flowin-shopee-5fraq39tzl' &&
        p.id !== 'powerbank-baseus-enerfill-fm11-10000mah-shopee-5lekvqxkzw',
    )
    expect(novos).toHaveLength(10)
    expect(novos.map((p) => p.priceCents)).toEqual([
      3498, 2899, 8999, 1999, 16900, 6866, 17800, 6999, 7990, 11372,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/9V3syKwH8h',
      'https://s.shopee.com.br/6fjhbANROY',
      'https://s.shopee.com.br/1BOl37CJAD',
      'https://s.shopee.com.br/2qWz2DitIN',
      'https://s.shopee.com.br/3LTFdBO2Ra',
      'https://s.shopee.com.br/4fydDfvPOc',
      'https://s.shopee.com.br/907cNh02hH',
      'https://s.shopee.com.br/4LLmpACKq9',
      'https://s.shopee.com.br/9pgjNNbIgV',
      'https://s.shopee.com.br/115KrCpIiR',
    ])
    // Foto real só onde confirmada (percarbonato e escova Britânia); demais usam capa ilustrativa KR.
    const comFoto = novos.filter((p) =>
      p.imageUrl?.includes('img.susercontent.com'),
    )
    expect(comFoto).toHaveLength(2)
  })
  it('tem o Sofá Cama Flowin de ticket alto com foto e link de 17/12', () => {
    const sofa = seedProducts.find(
      (p) => p.id === 'sofa-cama-flowin-shopee-5fraq39tzl',
    )
    expect(sofa).toBeTruthy()
    expect(sofa!.platform).toBe('shopee')
    expect(sofa!.priceCents).toBe(334800)
    expect(sofa!.affiliateUrl).toBe('https://s.shopee.com.br/5frAQ39TzL')
    expect(sofa!.imageUrl).toContain('img.susercontent.com')
  })
  it('tem 3 Shopee de comissão extra de 18/12 com link e preço do painel, sem foto real', () => {
    const novos = seedProducts.filter(
      (p) =>
        p.affiliateLinkCreatedAt?.startsWith('2026-12-18') &&
        p.id !==
          'boticario-clash-extreme-desodorante-colonia-100ml-shopee-8funuoek4r' &&
        p.id !== 'conjunto-ferramentas-aperto-bomvink-shopee-w95lubsqg' &&
        p.id !== 'kit-carregador-usb-c-140w-shopee-8vbnjdsevi',
    )
    expect(novos).toHaveLength(3)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    expect(novos.every((p) => p.category === 'beleza')).toBe(true)
    expect(novos.map((p) => p.priceCents)).toEqual([19990, 4990, 2790])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/AKd0tCvmGd',
      'https://s.shopee.com.br/4qI4L6yiEH',
      'https://s.shopee.com.br/5qAbWxcplg',
    ])
    // Shopee bloqueou a leitura da foto real: capa ilustrativa KR até a foto chegar.
    expect(novos.every((p) => p.imageUrl === null)).toBe(true)
  })
  it('tem o Boticário Clash Extreme com link enviado pelo Kleyton em 18/12, sem foto real', () => {
    const boticario = seedProducts.find(
      (p) =>
        p.id ===
        'boticario-clash-extreme-desodorante-colonia-100ml-shopee-8funuoek4r',
    )
    expect(boticario).toBeTruthy()
    expect(boticario!.platform).toBe('shopee')
    expect(boticario!.category).toBe('beleza')
    expect(boticario!.priceCents).toBe(17248)
    expect(boticario!.affiliateUrl).toBe('https://s.shopee.com.br/8fUnUOeK4R')
    // Shopee bloqueou a leitura da foto real: capa ilustrativa KR até a foto chegar.
    expect(boticario!.imageUrl).toBeNull()
  })
  it('tem o Conjunto Ferramentas Bomvink com link enviado pelo Kleyton em 18/12, sem foto real', () => {
    const kit = seedProducts.find(
      (p) => p.id === 'conjunto-ferramentas-aperto-bomvink-shopee-w95lubsqg',
    )
    expect(kit).toBeTruthy()
    expect(kit!.platform).toBe('shopee')
    expect(kit!.category).toBe('ferramentas')
    expect(kit!.priceCents).toBe(9099)
    expect(kit!.affiliateUrl).toBe('https://s.shopee.com.br/W95lUBSQg')
    // Shopee bloqueou a leitura da foto real: capa ilustrativa KR até a foto chegar.
    expect(kit!.imageUrl).toBeNull()
  })
  it('tem o Kit Carregador USB-C 140W com foto real e link enviado pelo Kleyton em 18/12', () => {
    const kit = seedProducts.find(
      (p) => p.id === 'kit-carregador-usb-c-140w-shopee-8vbnjdsevi',
    )
    expect(kit).toBeTruthy()
    expect(kit!.platform).toBe('shopee')
    expect(kit!.category).toBe('tecnologia')
    expect(kit!.priceCents).toBe(4399)
    expect(kit!.affiliateUrl).toBe('https://s.shopee.com.br/8VBNJdSEVi')
    expect(kit!.imageUrl).toContain('img.susercontent.com')
  })
  it('tem o Powerbank Baseus com foto real e link enviado pelo Kleyton em 17/12', () => {
    const pb = seedProducts.find(
      (p) => p.id === 'powerbank-baseus-enerfill-fm11-10000mah-shopee-5lekvqxkzw',
    )
    expect(pb).toBeTruthy()
    expect(pb!.platform).toBe('shopee')
    expect(pb!.category).toBe('tecnologia')
    expect(pb!.priceCents).toBe(25990)
    expect(pb!.affiliateUrl).toBe('https://s.shopee.com.br/5LEKVQXkZW')
    expect(pb!.imageUrl).toContain('img.susercontent.com')
  })
})
