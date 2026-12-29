import { describe, expect, it } from 'vitest'
import { categories } from '@/data/fixtures'
import { seedProducts } from '@/data/seed-products'
import { mergeCatalog } from '@/lib/data'

/** Leva de 17 produtos de 18/12/2026 (7 enviados por ele + 10 de moto). */
const LEVA_17_IDS = [
  'tablet-lenovo-idea-tab-capa-teclado-caneta-8gb-128gb-shopee-5lelzslxnh',
  'lavadora-alta-pressao-wap-wl-1820-1400w-shopee-6ansz432l0',
  'agenda-2027-diaria-capa-dura-solid-glitter-shopee-w95ogj3gw',
  'cooktop-itatiaia-essencial-5-bocas-preto-shopee-1cpdmueka',
  'body-splash-feminino-arabe-ayra-100ml-shopee-115mpdgkgi',
  'macacao-longo-plus-size-fitness-premium-shopee-3qpxmrjecj',
  'eudora-club-6-voyage-deo-colonia-95ml-shopee-70mzyhjpzh',
  'bauleto-roncar-top-case-56l-aluminio-shopee-4fyemdxend',
  'bau-aluminio-motos-45l-branco-aft-shopee-1cpdekghq',
  'bau-aluminio-motos-45l-preto-aft-shopee-5frby5sd6z',
  'bau-gp-tech-aluminio-polido-65l-shopee-9kkukqebyk',
  'bau-gp-tech-aluminio-preto-65l-shopee-1bombqnpmu',
  'bau-gp-tech-aluminio-45l-shopee-7fcgloocgm',
  'bau-gp-tech-aluminio-polido-45l-shopee-lpfcm2uw6',
  'aro-roda-par-cg-125-titan-rolamento-shopee-1gl3cp1pwm',
  'fone-bluetooth-microfone-capacete-moto-shopee-5lelza9svz',
  'capacete-ebf-opium-attack-feminino-shopee-3g67axsxtt',
]

/** Leva de 14 produtos de moda de 18/12/2026 (7 femininos + 7 masculinos). */
const LEVA_14_MODA_IDS = [
  'tenis-vizzano-feminino-casual-shopee-auwrkvoiir',
  'vestido-3-marias-longo-cinto-shopee-3qpxohnhio',
  'tenis-modare-sneaker-feminino-conforto-shopee-2qx0cqiiaj',
  'vestido-ombro-unico-shopee-3qpxoj8ojn',
  'combo-2-vestidos-femininos-shopee-6vqizdkayt',
  'vestido-longo-florido-babado-shopee-7viqb1zeix',
  'kit-2-vestidos-midi-manga-princesa-shopee-20xtcvpoli',
  'tenis-ranclafe-eco-09-nexus-masculino-shopee-2vuadtd0gm',
  'tenis-ranclafe-eco-11-orbit-masculino-shopee-aajblyjqsm',
  'camiseta-boston-estampada-algodao-shopee-50bvcvkk6n',
  'camiseta-masculina-coqueiros-algodao-shopee-7afzmwguwq',
  'kit-regata-bermuda-tactel-masculino-shopee-4vfebclmca',
  'camiseta-paris-torre-listras-algodao-shopee-5qacc37y5y',
  'tenis-9060-masculino-casual-esportivo-shopee-7pvgzhilgs',
]

describe('categorias', () => {
  it('tem as 15 categorias, incluindo as 6 criadas em 21/12/2026', () => {
    expect(categories.map((c) => c.id)).toEqual([
      'tecnologia',
      'casa',
      'cozinha',
      'beleza',
      'moda',
      'academia',
      'ferramentas',
      'automotivo',
      'papelaria',
      'pet',
      'kids',
      'brinquedos',
      'games',
      'jogos',
      'flores',
    ])
    // Toda categoria de produto do seed existe na lista oficial.
    const ids = new Set(categories.map((c) => c.id))
    expect(seedProducts.every((p) => ids.has(p.category))).toBe(true)
  })
  it('tem os itens pet em "pet" e a fralda em "kids" após a mudança', () => {
    const pet = seedProducts.filter((p) => p.category === 'pet')
    expect(pet.map((p) => p.id)).toEqual(
      expect.arrayContaining([
        'areia-higienica-biodegradavel-catbio-8kg-shopee-4llrncscnw',
        'tapete-higienico-cachorro-pet-50un-60x60-shopee-6vqmowlo7u',
      ]),
    )
    const kids = seedProducts.filter((p) => p.category === 'kids')
    expect(kids.map((p) => p.id)).toContain(
      'fralda-pampers-pants-ajuste-total-xg-66-shopee-6l6wcdm1st',
    )
  })
})

describe('catálogo Mercado Livre', () => {
  it('tem 82 produtos Mercado Livre com link meli.la e foto', () => {
    const ml = seedProducts.filter((p) => p.platform === 'mercado-livre')
    expect(ml).toHaveLength(82)
    expect(
      ml.every((p) => p.affiliateUrl?.startsWith('https://meli.la/')),
    ).toBe(true)
    // Exceção única: o Xbox Gift Card R$ 100 (leva de 21/12/2026)
    // entrou sem foto — nenhuma foto mlstatic válida do cartão BR
    // foi localizada; usa a capa ilustrativa KR (imageUrl null).
    expect(
      ml
        .filter((p) => p.id !== 'xbox-cartao-presente-100-gift-card-digital-2zfacuv')
        .every((p) => p.imageUrl?.includes('mlstatic.com')),
    ).toBe(true)
  })
  it('mescla sem duplicar por id ou link', () => {
    const remote = seedProducts.slice(0, 10)
    const merged = mergeCatalog(remote)
    expect(merged).toHaveLength(224)
    expect(new Set(merged.map((p) => p.id)).size).toBe(224)
    expect(mergeCatalog(seedProducts)).toHaveLength(224)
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
  it('tem 124 Shopee no total e 10 novos de 17/12 com link e preço do painel', () => {
    const shopee = seedProducts.filter((p) => p.platform === 'shopee')
    expect(shopee).toHaveLength(124)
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
    // Foto real de todos desde 19/12 (og:image do próprio link de afiliado).
    const comFoto = novos.filter((p) =>
      p.imageUrl?.includes('img.susercontent.com'),
    )
    expect(comFoto).toHaveLength(10)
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
  it('tem 3 Shopee de comissão extra de 18/12 com link e preço do painel, com foto real', () => {
    const novos = seedProducts.filter(
      (p) =>
        p.affiliateLinkCreatedAt?.startsWith('2026-12-18') &&
        p.id !==
          'boticario-clash-extreme-desodorante-colonia-100ml-shopee-8funuoek4r' &&
        p.id !== 'conjunto-ferramentas-aperto-bomvink-shopee-w95lubsqg' &&
        p.id !== 'kit-carregador-usb-c-140w-shopee-8vbnjdsevi' &&
        p.id !== 'garrafa-termica-gocase-flip-pro-750ml-shopee-5lelihozzu' &&
        !LEVA_17_IDS.includes(p.id) &&
        !LEVA_14_MODA_IDS.includes(p.id),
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
    // Foto real obtida do og:image do próprio link de afiliado em 19/12.
    expect(
      novos.every((p) => p.imageUrl?.includes('img.susercontent.com')),
    ).toBe(true)
  })
  it('tem o Boticário Clash Extreme com link enviado pelo Kleyton em 18/12, com foto real', () => {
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
    // Foto real obtida do og:image do próprio link de afiliado em 19/12.
    expect(boticario!.imageUrl).toContain('img.susercontent.com')
  })
  it('tem o Conjunto Ferramentas Bomvink com link enviado pelo Kleyton em 18/12, com foto real', () => {
    const kit = seedProducts.find(
      (p) => p.id === 'conjunto-ferramentas-aperto-bomvink-shopee-w95lubsqg',
    )
    expect(kit).toBeTruthy()
    expect(kit!.platform).toBe('shopee')
    expect(kit!.category).toBe('ferramentas')
    expect(kit!.priceCents).toBe(9099)
    expect(kit!.affiliateUrl).toBe('https://s.shopee.com.br/W95lUBSQg')
    // Foto real obtida do og:image do próprio link de afiliado em 19/12.
    expect(kit!.imageUrl).toContain('img.susercontent.com')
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
  it('tem 7 Shopee de 18/12 enviados por ele com foto real e preço do painel', () => {
    const novos = seedProducts.filter((p) => LEVA_17_IDS.slice(0, 7).includes(p.id))
    expect(novos).toHaveLength(7)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    expect(novos.map((p) => p.priceCents)).toEqual([
      176900, 38801, 6890, 41016, 1770, 6999, 11699,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/5LELZSlxnH',
      'https://s.shopee.com.br/6AnSZ432L0',
      'https://s.shopee.com.br/W95ogJ3gW',
      'https://s.shopee.com.br/1CpDmuEkA',
      'https://s.shopee.com.br/115MPdgkGI',
      'https://s.shopee.com.br/3qPXmrjEcj',
      'https://s.shopee.com.br/70MZYhjpzH',
    ])
    // Foto real principal confirmada na URL direta da Shopee de cada link.
    expect(
      novos.every((p) => p.imageUrl?.includes('img.susercontent.com')),
    ).toBe(true)
    expect(novos.map((p) => p.category)).toEqual([
      'tecnologia',
      'ferramentas',
      'papelaria',
      'cozinha',
      'beleza',
      'academia',
      'beleza',
    ])
  })
  it('tem 10 Shopee de moto de 18/12 em automotivo, com foto real', () => {
    const novos = seedProducts.filter((p) => LEVA_17_IDS.slice(7).includes(p.id))
    expect(novos).toHaveLength(10)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    expect(novos.every((p) => p.category === 'automotivo')).toBe(true)
    expect(novos.map((p) => p.priceCents)).toEqual([
      172000, 160983, 160519, 129900, 119900, 114999, 99990, 58399, 55200,
      34990,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/4fyemDXEnd',
      'https://s.shopee.com.br/1CpDekGhq',
      'https://s.shopee.com.br/5frBy5SD6z',
      'https://s.shopee.com.br/9KkUKqEByk',
      'https://s.shopee.com.br/1BOmbqnPmU',
      'https://s.shopee.com.br/7fcGLoOCGm',
      'https://s.shopee.com.br/LpfcM2Uw6',
      'https://s.shopee.com.br/1gL3Cp1pWm',
      'https://s.shopee.com.br/5LELZa9SvZ',
      'https://s.shopee.com.br/3g67aXSXLt',
    ])
    // Foto real obtida do og:image do próprio link de afiliado em 19/12.
    expect(
      novos.every((p) => p.imageUrl?.includes('img.susercontent.com')),
    ).toBe(true)
  })
  it('tem 14 Shopee de moda de 18/12 (7 fem + 7 masc) em moda, com foto real', () => {
    const novos = seedProducts.filter((p) => LEVA_14_MODA_IDS.includes(p.id))
    expect(novos).toHaveLength(14)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    expect(novos.every((p) => p.category === 'moda')).toBe(true)
    expect(novos.map((p) => p.priceCents)).toEqual([
      18990, 10500, 16454, 13700, 15000, 9315, 11960, 18999, 18990, 8990, 8990,
      7992, 7990, 7890,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/AUwRkVOiIR',
      'https://s.shopee.com.br/3qPXoHnHiO',
      'https://s.shopee.com.br/2qX0cQIIaJ',
      'https://s.shopee.com.br/3qPXoJ8oJn',
      'https://s.shopee.com.br/6VQIzDKaYt',
      'https://s.shopee.com.br/7VIqB1zeix',
      'https://s.shopee.com.br/20xtcvpOLI',
      'https://s.shopee.com.br/2VuADtD0gm',
      'https://s.shopee.com.br/AAJbLyJQSM',
      'https://s.shopee.com.br/50bVCVkk6N',
      'https://s.shopee.com.br/7AfzmWgUwQ',
      'https://s.shopee.com.br/4VfEbcLmcA',
      'https://s.shopee.com.br/5qAcC37y5y',
      'https://s.shopee.com.br/7pvgZhIlGS',
    ])
    // Foto real obtida do og:image do próprio link de afiliado em 19/12.
    expect(
      novos.every((p) => p.imageUrl?.includes('img.susercontent.com')),
    ).toBe(true)
  })
  it('tem a Garrafa Térmica Gocase Flip Pro 750ml com foto real e link enviado pelo Kleyton em 18/12', () => {
    const garrafa = seedProducts.find(
      (p) => p.id === 'garrafa-termica-gocase-flip-pro-750ml-shopee-5lelihozzu',
    )
    expect(garrafa).toBeTruthy()
    expect(garrafa!.platform).toBe('shopee')
    expect(garrafa!.category).toBe('cozinha')
    expect(garrafa!.priceCents).toBe(13300)
    expect(garrafa!.affiliateUrl).toBe('https://s.shopee.com.br/5LELiHOzZu')
    expect(garrafa!.imageUrl).toContain('img.susercontent.com')
  })
  it('tem o Carregador Veicular Hmaston 87.5W com foto real e link enviado pelo Kleyton em 19/12', () => {
    const carregador = seedProducts.find(
      (p) =>
        p.id === 'carregador-veicular-87-5w-led-turbo-hmaston-shopee-40iyqr6rdr',
    )
    expect(carregador).toBeTruthy()
    expect(carregador!.platform).toBe('shopee')
    expect(carregador!.category).toBe('automotivo')
    expect(carregador!.priceCents).toBe(2999)
    expect(carregador!.affiliateUrl).toBe('https://s.shopee.com.br/40iyqr6RDR')
    expect(carregador!.imageUrl).toContain('img.susercontent.com')
  })
  it('tem o Ventilador de Mesa Electrolux EFD40 do TikTok Shop com foto real e link compartilhado pelo Kleyton em 19/12', () => {
    const ventilador = seedProducts.find(
      (p) => p.id === 'ventilador-mesa-electrolux-40cm-6-pas-efd40-mt2tv',
    )
    expect(ventilador).toBeTruthy()
    expect(ventilador!.platform).toBe('tiktok-shop')
    expect(ventilador!.category).toBe('casa')
    expect(ventilador!.priceCents).toBe(29990)
    expect(ventilador!.affiliateUrl).toBe(
      'https://vt.tiktok.com/ZS9aac6J6H457-Mt2tV/',
    )
    // Foto real extraída do og:image do link de compartilhamento (ibyteimg).
    expect(ventilador!.imageUrl).toContain('ibyteimg.com')
    // É outro produto: não confundir com o ventilador de teto já cadastrado.
    expect(ventilador!.id).not.toBe('ventilador-teto-luz-controle-remoto-ovqiv')
    const tiktok = seedProducts.filter((p) => p.platform === 'tiktok-shop')
    expect(tiktok).toHaveLength(18)
  })
  it('tem a Luminária LED Bastão do TikTok Shop com foto real e link compartilhado pelo Kleyton em 24/12', () => {
    const luminaria = seedProducts.find(
      (p) => p.id === 'luminaria-led-bastao-recarregavel-magnetica-touch',
    )
    expect(luminaria).toBeTruthy()
    expect(luminaria!.platform).toBe('tiktok-shop')
    expect(luminaria!.category).toBe('casa')
    // R$ 23,99 (de R$ 60,00, -60%) lido da página real do anúncio.
    expect(luminaria!.priceCents).toBe(2399)
    expect(luminaria!.affiliateUrl).toBe(
      'https://vt.tiktok.com/ZS9a3DXdT79AB-FMzQz/',
    )
    // Foto real do anúncio (ibyteimg, forma limpa sem assinatura).
    expect(luminaria!.imageUrl).toContain('ibyteimg.com')
    // É outro produto: não confundir com a lâmpada noturna com sensor
    // do TikTok nem com a smart luminária com sensor da Shopee.
    expect(luminaria!.id).not.toBe('lampada-noturna-led-sensor-usb')
    expect(luminaria!.id).not.toBe('smart-luminaria-led-sensor-movimento')
  })
  it('tem o Arranhador Adesivo Pet Charm do TikTok Shop com link gerado pelo Kleyton no app em 28/12 (Dia 6)', () => {
    const arranhador = seedProducts.find(
      (p) => p.id === 'carpete-adesivado-arranhador-gato-protetor-sofa-cama-box',
    )
    expect(arranhador).toBeTruthy()
    expect(arranhador!.platform).toBe('tiktok-shop')
    expect(arranhador!.category).toBe('pet')
    // R$ 16,99 (de R$ 34,99, -51%) do anúncio real por trás do link dele:
    // "Carpete Adesivado Arranhador Premium" da Pet Charm, 4,6 estrelas
    // (251 avaliações), 44,8 mil vendidos, frete grátis. Não confundir com
    // o anúncio da Pet Tobby (R$ 21,90) usado no vídeo do Dia 6.
    expect(arranhador!.priceCents).toBe(1699)
    expect(arranhador!.affiliateUrl).toBe(
      'https://vt.tiktok.com/ZS9mMcSVA4qJ2-kVSwF/',
    )
    // Foto real do anúncio por trás do link (cartão de compartilhamento).
    expect(arranhador!.imageUrl).toContain('tiktokcdn.com')
    expect(arranhador!.affiliateLinkExpiresAt).toBe(
      '2027-04-07T00:00:00-03:00',
    )
  })
  it('tem o Mini Ventilador de Mesa USB do TikTok Shop com link gerado pelo Kleyton no app em 28/12 (vídeo #ELE-01)', () => {
    const ventilador = seedProducts.find(
      (p) => p.id === 'mini-ventilador-mesa-usb-recarregavel-portatil',
    )
    expect(ventilador).toBeTruthy()
    expect(ventilador!.platform).toBe('tiktok-shop')
    expect(ventilador!.category).toBe('tecnologia')
    // R$ 29,12 (de R$ 69,33, -58%) do anúncio real da RIOMAR SHOP:
    // nota 4,5 (41 avaliações), 386 vendidos, frete grátis.
    expect(ventilador!.priceCents).toBe(2912)
    expect(ventilador!.affiliateUrl).toBe(
      'https://vt.tiktok.com/ZS9mM3Fs6kcCv-rdjBw/',
    )
    // Foto real do anúncio (ibyteimg, forma limpa sem assinatura).
    expect(ventilador!.imageUrl).toContain('ibyteimg.com')
    expect(ventilador!.affiliateLinkExpiresAt).toBe(
      '2027-04-07T00:00:00-03:00',
    )
    // É outro produto: não confundir com os ventiladores já cadastrados.
    expect(ventilador!.id).not.toBe(
      'ventilador-mesa-electrolux-40cm-6-pas-efd40-mt2tv',
    )
    expect(ventilador!.id).not.toBe(
      'ventilador-teto-luz-controle-remoto-ovqiv',
    )
  })
  it('tem o Travesseiro Ortopédico Borboleta Cervical com foto real e link gerado no painel dele em 19/12', () => {
    const travesseiro = seedProducts.find(
      (p) =>
        p.id === 'travesseiro-ortopedico-borboleta-cervical-shopee-4qi5ru6jss',
    )
    expect(travesseiro).toBeTruthy()
    expect(travesseiro!.platform).toBe('shopee')
    expect(travesseiro!.category).toBe('casa')
    // R$ 98,80 no Pix com cupom (R$ 112,00 em outros meios; original R$ 169,00).
    expect(travesseiro!.priceCents).toBe(9880)
    expect(travesseiro!.affiliateUrl).toBe('https://s.shopee.com.br/4qI5rU6jSs')
    expect(travesseiro!.imageUrl).toContain('img.susercontent.com')
  })
  it('tem 10 produtos nas Promoções do Dia de 19/12 (maiores descontos verificados + obrigatórios)', () => {
    const deals = seedProducts.filter((p) => p.dealOfDay)
    expect(deals.map((p) => p.id).sort()).toEqual(
      [
        'camiseta-cantor-belo-meme',
        'carregador-veicular-87-5w-led-turbo-hmaston-shopee-40iyqr6rdr',
        'copo-termico-360ml-monster-8szqd',
        'cortina-led-fada-300-leds-usb',
        'fone-ouvido-sem-fio-bluetooth-pop-up',
        'kit-carregador-usb-c-140w-shopee-8vbnjdsevi',
        'kit-sacos-de-lixo-lavanda-perfumado-34x38-shopee-4llpy6zlyr',
        'organizador-carro-banco-traseiro-multifuncional-shopee-6l6ulaci80',
        'travesseiro-ortopedico-borboleta-cervical-shopee-4qi5ru6jss',
        'ventilador-mesa-electrolux-40cm-6-pas-efd40-mt2tv',
      ].sort(),
    )
    // Nenhuma promoção é demonstrativa: todas têm link real de afiliado.
    expect(deals.every((p) => !p.isDemo && p.affiliateUrl)).toBe(true)
  })
  it('tem o Organizador de Carro Banco Traseiro com foto real e link gerado no painel dele em 19/12', () => {
    const organizador = seedProducts.find(
      (p) =>
        p.id ===
        'organizador-carro-banco-traseiro-multifuncional-shopee-6l6ulaci80',
    )
    expect(organizador).toBeTruthy()
    expect(organizador!.platform).toBe('shopee')
    expect(organizador!.category).toBe('automotivo')
    // R$ 42,99 (faixa até R$ 52,99 por variação); original R$ 89,99 (-52%),
    // por isso entra nas Promoções do Dia. Loja LAIKA SHOP, nota 4,6.
    expect(organizador!.priceCents).toBe(4299)
    expect(organizador!.dealOfDay).toBe(true)
    expect(organizador!.affiliateUrl).toBe('https://s.shopee.com.br/6L6uLACi80')
    expect(organizador!.imageUrl).toContain('img.susercontent.com')
  })
  it('tem o Kit Sacos de Lixo Lavanda com foto real e link gerado no painel dele em 19/12', () => {
    const sacos = seedProducts.find(
      (p) =>
        p.id === 'kit-sacos-de-lixo-lavanda-perfumado-34x38-shopee-4llpy6zlyr',
    )
    expect(sacos).toBeTruthy()
    expect(sacos!.platform).toBe('shopee')
    expect(sacos!.category).toBe('casa')
    // R$ 24,00 (2 rolos); original R$ 32,00 (-25%), por isso entra nas
    // Promoções do Dia. Loja aspasshop, nota 4,9, +30 mil vendidos.
    expect(sacos!.priceCents).toBe(2400)
    expect(sacos!.dealOfDay).toBe(true)
    expect(sacos!.affiliateUrl).toBe('https://s.shopee.com.br/4LLpy6Zlyr')
    expect(sacos!.imageUrl).toContain('img.susercontent.com')
  })
  it('tem a Creatina Dark Lab 1Kg com foto real e link gerado no painel dele em 19/12', () => {
    const creatina = seedProducts.find(
      (p) =>
        p.id ===
        'creatina-monohidratada-pura-refil-1kg-dark-lab-shopee-907etfjmib',
    )
    expect(creatina).toBeTruthy()
    expect(creatina!.platform).toBe('shopee')
    expect(creatina!.category).toBe('academia')
    // R$ 87,90 no painel; comissão extra de 25% (potencial, não lançada).
    expect(creatina!.priceCents).toBe(8790)
    expect(creatina!.affiliateUrl).toBe('https://s.shopee.com.br/907etFJmIb')
    // Foto real obtida do og:image do próprio link de afiliado em 19/12.
    expect(creatina!.imageUrl).toContain('img.susercontent.com')
  })
  it('tem 9 Shopee de academia de 19/12 com link dele, preço do painel e foto real', () => {
    const LEVA_ACADEMIA_IDS = [
      'kit-whey-one-creatina-coqueteleira-fuse-dark-lab-shopee-6vqjtw3u4e',
      'kit-treino-funcional-halteres-barra-kettlebell-shopee-a00c4vhify',
      'kit-20-itens-treino-em-casa-elasticos-shopee-5vxmiifiay',
      'tapete-yoga-nbr-10mm-bolsa-transporte-shopee-6fjktjb94',
      'bola-pilates-suica-55cm-bomba-shopee-1lidkigcek',
      'halter-emborrachado-ferro-fundido-unidade-shopee-9kkvhuwxk8',
      'kit-aerobico-caneleira-halter-colchonete-shopee-8ayxtomdty',
      'kit-11-extensor-elastico-mini-band-shopee-3lti8imalb',
      'top-academia-sustentacao-fitness-suplex-shopee-akd2tclssus',
    ]
    const novos = seedProducts.filter((p) => LEVA_ACADEMIA_IDS.includes(p.id))
    expect(novos).toHaveLength(9)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    expect(novos.every((p) => p.category === 'academia')).toBe(true)
    expect(novos.map((p) => p.priceCents)).toEqual([
      9990, 19989, 5448, 6960, 4990, 2190, 9790, 2795, 2599,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/6VQJtw3U4e',
      'https://s.shopee.com.br/A00C4VhiFy',
      'https://s.shopee.com.br/5VXmiIFiAy',
      'https://s.shopee.com.br/6fjk6TjB94',
      'https://s.shopee.com.br/1LiDkigcEK',
      'https://s.shopee.com.br/9KkVHUWXk8',
      'https://s.shopee.com.br/8AYXtOMdty',
      'https://s.shopee.com.br/3LTI8iMalb',
      'https://s.shopee.com.br/AKd2TcLSuS',
    ])
    // Foto real obtida do og:image do próprio link de afiliado em 19/12.
    expect(
      novos.every((p) => p.imageUrl?.includes('img.susercontent.com')),
    ).toBe(true)
    // O halter é vendido por unidade — o nome deixa isso claro.
    const halter = novos.find((p) => p.id.includes('halter-emborrachado'))
    expect(halter!.name).toContain('unidade')
  })
  it('sem foto real só a lâmpada do TikTok (capa ilustrativa KR)', () => {
    // Foto da lâmpada não é exposta fora do app do TikTok (link direto de
    // produto, sem og:image; o TikTok bloqueia o acesso automatizado com
    // captcha) — segue pendente de print/navegador logado. Os demais sem
    // foto ganharam a foto real: os 47 primeiros em 19/12 e, em 27/12/2026,
    // os 3 da leva de 19/12 à noite (shorts cinta, creatina Growth e kit
    // Empalux, via og:image do próprio link de afiliado da Shopee) e o
    // Xbox Gift Card de 21/12 (og:image da página social dele no ML,
    // forma -O).
    const semFoto = seedProducts.filter((p) => !p.imageUrl)
    expect(semFoto.map((p) => p.id)).toEqual([
      'lampada-noturna-led-sensor-usb',
    ])
    const tiktokComFoto = seedProducts.filter(
      (p) => p.platform === 'tiktok-shop' && p.imageUrl,
    )
    expect(
      tiktokComFoto.every((p) =>
        /ibyteimg\.com|tiktokcdn/.test(p.imageUrl ?? ''),
      ),
    ).toBe(true)
  })
  it('tem os 5 da Shopee da noite de 19/12 com link dele e preço lido do anúncio', () => {
    const LEVA_NOITE_IDS = [
      'pasta-espuma-toyadent-muda-de-cor-90g-shopee-5auxycbr4',
      'shorts-cinta-modelador-levanta-bumbum-shopee-9fnmvhl8cw',
      'blusa-regata-feminina-gola-boba-drapeada-shopee-8krzkqybpo',
      'creatina-monohidratada-growth-supplements-shopee-akd3ifixee',
      'kit-3-lampadas-led-empalux-30w-e27-shopee-9pgn7lteq3',
    ]
    const novos = seedProducts.filter((p) => LEVA_NOITE_IDS.includes(p.id))
    expect(novos).toHaveLength(5)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    expect(novos.map((p) => p.priceCents)).toEqual([
      1990, 2449, 1899, 3290, 2499,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/5AuxYyCbR4',
      'https://s.shopee.com.br/9fNMvHL8CW',
      'https://s.shopee.com.br/8KrzKqYBpO',
      'https://s.shopee.com.br/AKd3ifIXeE',
      'https://s.shopee.com.br/9pgn7ltEq3',
    ])
    // Os 5 têm foto real do anúncio: TOYADENT e regata desde 19/12; os
    // outros 3 (mídia principal em vídeo) ganharam a foto em 27/12/2026
    // via og:image do próprio link de afiliado da Shopee.
    const comFoto = novos.filter((p) => p.imageUrl)
    expect(comFoto.map((p) => p.id)).toEqual([
      'pasta-espuma-toyadent-muda-de-cor-90g-shopee-5auxycbr4',
      'shorts-cinta-modelador-levanta-bumbum-shopee-9fnmvhl8cw',
      'blusa-regata-feminina-gola-boba-drapeada-shopee-8krzkqybpo',
      'creatina-monohidratada-growth-supplements-shopee-akd3ifixee',
      'kit-3-lampadas-led-empalux-30w-e27-shopee-9pgn7lteq3',
    ])
    expect(
      comFoto.every((p) => p.imageUrl?.includes('img.susercontent.com')),
    ).toBe(true)
    // O kit Empalux é outro produto: não confunde com a lâmpada do TikTok.
    const empalux = novos.find((p) => p.id.includes('empalux'))
    expect(empalux!.category).toBe('casa')
    expect(empalux!.name).toContain('Kit 3')
  })
  it('tem a parafusadeira TORZA TOOL 21V da noite de 19/12 com link dele, preço do Pix com cupom e foto real', () => {
    const torza = seedProducts.find(
      (p) => p.id === 'parafusadeira-21v-120nm-torza-tool-shopee-30qt93xeos',
    )
    expect(torza).toBeDefined()
    expect(torza!.platform).toBe('shopee')
    expect(torza!.category).toBe('ferramentas')
    // R$ 274,65 = Pix com cupom (R$ 295,00 sem cupom), lido do anúncio.
    expect(torza!.priceCents).toBe(27465)
    expect(torza!.affiliateUrl).toBe('https://s.shopee.com.br/30qT93xEos')
    expect(torza!.imageUrl).toContain('img.susercontent.com')
    // É outro produto: não confunde com as parafusadeiras já cadastradas.
    expect(torza!.name).toContain('21V')
    const outras = seedProducts.filter(
      (p) => p.id.includes('parafusadeira') && p.id !== torza!.id,
    )
    expect(outras.map((p) => p.id)).toEqual([
      'parafusadeira-furadeira-25v-nakasaki',
      'kit-parafusadeira-furadeira-brushless-1vkh4hq',
    ])
  })
  it('tem o kit de lavagem Vonixx/Vintex da noite de 19/12 com link dele, preço do Pix e foto real', () => {
    const kit = seedProducts.find(
      (p) => p.id === 'kit-shampoo-v-floc-cera-vonixx-vintex-shopee-7visxx30u',
    )
    expect(kit).toBeDefined()
    expect(kit!.platform).toBe('shopee')
    expect(kit!.category).toBe('automotivo')
    // R$ 108,49 = valor no Pix (R$ 114,20 nos outros métodos), lido do anúncio.
    expect(kit!.priceCents).toBe(10849)
    expect(kit!.affiliateUrl).toBe('https://s.shopee.com.br/7VIsXxX30U')
    expect(kit!.imageUrl).toContain('img.susercontent.com')
    expect(kit!.name).toContain('Vonixx')
    expect(kit!.name).toContain('V-Floc')
  })
  it('tem os 4 da Shopee de 20/12 (mais procurados) com link dele, preço do Pix e foto real', () => {
    const LEVA_20_IDS = [
      'air-fryer-fritadeira-eletrica-5l-elgin-cinq-fry-shopee-5auymjpcq3',
      'playstation-5-slim-disk-1tb-sony-shopee-40j1oatecq',
      'smartphone-samsung-galaxy-a17-256gb-shopee-4b2ratt0rt',
      'areia-higienica-biodegradavel-catbio-8kg-shopee-4llrncscnw',
    ]
    const novos = seedProducts.filter((p) => LEVA_20_IDS.includes(p.id))
    expect(novos).toHaveLength(4)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    // Preços cadastrados = valor no Pix, lidos dos anúncios em 20/12/2026.
    expect(novos.map((p) => p.priceCents)).toEqual([
      23750, 469108, 126767, 12350,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/5AuymjpCq3',
      'https://s.shopee.com.br/40j1OateCq',
      'https://s.shopee.com.br/4B2Ratt0rt',
      'https://s.shopee.com.br/4LLrnCsNWw',
    ])
    expect(
      novos.every((p) => p.imageUrl?.includes('img.susercontent.com')),
    ).toBe(true)
    expect(novos.map((p) => p.category)).toEqual([
      'cozinha',
      'tecnologia',
      'tecnologia',
      'pet',
    ])
    // A areia Catbio é o primeiro item pet do catálogo; entrou em "casa"
    // e foi movida para "pet" em 21/12/2026, quando a categoria foi criada.
    const areia = novos.find((p) => p.id.includes('catbio'))
    expect(areia!.name).toContain('Catbio')
    expect(areia!.name).toContain('8Kg')
  })
  it('tem os 3 da Shopee de 20/12 (mais procurados, 2ª leva) com link dele, preço e foto real', () => {
    const LEVA_20B_IDS = [
      'protetor-solar-facial-ps-01-fps-60-principia-shopee-gszrbnlgl',
      'liquidificador-mondial-l-99-turbo-550w-shopee-w99esoobk',
      'aspirador-po-agua-wap-gtw-10-1400w-shopee-lpj2zp1wj',
    ]
    const novos = seedProducts.filter((p) => LEVA_20B_IDS.includes(p.id))
    expect(novos).toHaveLength(3)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    // Preços lidos dos anúncios em 20/12/2026: Principia R$ 49,14 (de
    // R$ 53,99); Mondial R$ 96,61 e WAP R$ 238,55 = Pix com cupom
    // (R$ 112,99 e R$ 279,00 sem cupom).
    expect(novos.map((p) => p.priceCents)).toEqual([4914, 9661, 23855])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/gSZRBNlGl',
      'https://s.shopee.com.br/W99EsOObk',
      'https://s.shopee.com.br/Lpj2ZP1wj',
    ])
    expect(
      novos.every((p) => p.imageUrl?.includes('img.susercontent.com')),
    ).toBe(true)
    expect(novos.map((p) => p.category)).toEqual(['beleza', 'cozinha', 'casa'])
    // O aspirador WAP GTW 10 é produto diferente da lavadora WAP já
    // cadastrada — ids distintos, sem duplicidade.
    const wap = seedProducts.filter((p) => p.name.includes('WAP'))
    expect(new Set(wap.map((p) => p.id)).size).toBe(wap.length)
    expect(wap.length).toBeGreaterThanOrEqual(2)
  })
  it('tem os 4 da Shopee de 20/12 (mais procurados, 3ª leva) com link dele, preço do Pix e foto real', () => {
    const LEVA_20C_IDS = [
      'tapete-higienico-cachorro-pet-50un-60x60-shopee-6vqmowlo7u',
      'fralda-pampers-pants-ajuste-total-xg-66-shopee-6l6wcdm1st',
      'smartwatch-samsung-galaxy-fit-3-sm-r390-shopee-5vxpcgpc9k',
      'floratta-red-desodorante-colonia-oboticario-75ml-shopee-5lep0nppuj',
    ]
    const novos = seedProducts.filter((p) => LEVA_20C_IDS.includes(p.id))
    expect(novos).toHaveLength(4)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    // Preços cadastrados = valor no Pix com cupom, lidos dos anúncios em
    // 20/12/2026 (sem cupom: R$ 46,99 / R$ 151,60 / R$ 285,31 / R$ 168,79).
    expect(novos.map((p) => p.priceCents)).toEqual([
      4605, 14402, 24394, 13792,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/6VQMOWlO7u',
      'https://s.shopee.com.br/6L6wCDm1St',
      'https://s.shopee.com.br/5VXpCgpC9k',
      'https://s.shopee.com.br/5LEP0NppUj',
    ])
    expect(
      novos.every((p) => p.imageUrl?.includes('img.susercontent.com')),
    ).toBe(true)
    expect(novos.map((p) => p.category)).toEqual([
      'pet',
      'kids',
      'tecnologia',
      'beleza',
    ])
    // O tapete higiênico é item pet e a fralda é item bebê; entraram em
    // "casa" e foram movidos para "pet"/"kids" em 21/12/2026,
    // quando as categorias foram criadas.
    const tapete = novos.find((p) => p.id.includes('tapete-higienico'))
    expect(tapete!.name).toContain('50un')
    const floratta = novos.find((p) => p.id.includes('floratta'))
    expect(floratta!.name).toContain('Floratta Red')
  })
  it('tem os 5 da Shopee de 20/12 (mais procurados, 4ª leva) com link dele, preço e foto real', () => {
    const LEVA_20D_IDS = [
      'papel-higienico-neve-supreme-folha-tripla-24-rolos-shopee-3ltkdyejis',
      'lava-roupas-liquido-omo-lavagem-perfeita-3l-shopee-3vmkqge6nv',
      'controle-sem-fio-dualsense-ps5-sony-branco-shopee-30quflg0oq',
      'cicaplast-baume-b5-la-roche-posay-40ml-shopee-3b9urefn3t',
      'hot-wheels-pacote-5-carros-sortidos-mattel-shopee-2gddqjhh4o',
    ]
    const novos = seedProducts.filter((p) => LEVA_20D_IDS.includes(p.id))
    expect(novos).toHaveLength(5)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    // Preços lidos dos anúncios em 20/12/2026. DualSense e Cicaplast =
    // valor no Pix (outros métodos: R$ 406,98 / R$ 113,90). Neve tinha
    // preço "de" R$ 64,04 e Hot Wheels "de" R$ 99,99.
    expect(novos.map((p) => p.priceCents)).toEqual([
      6191, 4359, 38664, 10821, 6999,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/3LTKdxEjis',
      'https://s.shopee.com.br/3VmkqGE6Nv',
      'https://s.shopee.com.br/30qUFLG0Oq',
      'https://s.shopee.com.br/3B9uReFN3t',
      'https://s.shopee.com.br/2gDdqjHH4o',
    ])
    expect(
      novos.every((p) => p.imageUrl?.includes('img.susercontent.com')),
    ).toBe(true)
    expect(novos.map((p) => p.category)).toEqual([
      'casa',
      'casa',
      'tecnologia',
      'beleza',
      'casa',
    ])
    // O Hot Wheels é brinquedo; entrou em "casa" porque o site ainda não
    // tem categoria brinquedos.
    const hotWheels = novos.find((p) => p.id.includes('hot-wheels'))
    expect(hotWheels!.name).toContain('Hot Wheels')
    const dualsense = novos.find((p) => p.id.includes('dualsense'))
    expect(dualsense!.name).toContain('DualSense')
  })
  it('tem os 5 da Shopee de 20/12 (mais procurados, 5ª leva) com link dele, preço e foto real', () => {
    const LEVA_20E_IDS = [
      'mochila-feminina-grande-capacidade-prova-dagua-couro-pu-antifurto-shopee-8ayap3mipf',
      'cortina-100-blackout-linho-400x280-premium-shopee-8ks0bmlf4i',
      'mini-compressor-ar-portatil-recarregavel-digital-usb-calibrador-pneu-shopee-8vbqnfl1jl',
      'retrovisor-espelho-moto-bmw-f800-gs-rosca-honda-haste-curta-shopee-a00eaqfjge',
      'kit-3-calca-pantalona-feminina-wide-leg-elastico-shopee-aajemjeglh',
    ]
    const novos = seedProducts.filter((p) => LEVA_20E_IDS.includes(p.id))
    expect(novos).toHaveLength(5)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    // Preços lidos dos anúncios em 20/12/2026. Cortina = valor no Pix
    // (outros métodos: R$ 204,90). Mochila varia R$ 50,99–55,99 por cor;
    // compressor "de" R$ 129,99, retrovisor "de" R$ 43,90 e kit calça
    // "de" R$ 113,00 (ofertas relâmpago).
    expect(novos.map((p) => p.priceCents)).toEqual([
      5099, 19466, 5998, 2793, 6554,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/8AYaP3MIPF',
      'https://s.shopee.com.br/8Ks0bMLf4I',
      'https://s.shopee.com.br/8VBQnfL1jL',
      'https://s.shopee.com.br/A00EaQFJge',
      'https://s.shopee.com.br/AAJemjEgLh',
    ])
    expect(
      novos.every((p) => p.imageUrl?.includes('img.susercontent.com')),
    ).toBe(true)
    expect(novos.map((p) => p.category)).toEqual([
      'moda',
      'casa',
      'automotivo',
      'automotivo',
      'moda',
    ])
    // A cortina blackout é produto diferente da Cortina de LED Fada
    // (decorativa) já cadastrada.
    const cortinas = seedProducts.filter((p) => p.name.includes('Cortina'))
    expect(cortinas.length).toBeGreaterThanOrEqual(2)
    const blackout = novos.find((p) => p.id.includes('blackout'))
    expect(blackout!.name).toContain('Blackout')
    const retrovisor = novos.find((p) => p.id.includes('retrovisor'))
    expect(retrovisor!.name).toContain('Retrovisor')
  })
  it('tem os 5 da Shopee de 20/12 (mais procurados, 6ª leva) com link dele, preço e foto real', () => {
    const LEVA_20F_IDS = [
      'iphone-17-256gb-5g-tela-63-48mp-shopee-80faeetpfz',
      'fire-tv-stick-hd-2-geracao-2026-amazon-alexa-shopee-8vbqp9rveg',
      'gift-card-playstation-store-150-digital-shopee-8ks0cqsyzf',
      'microfone-lapela-hollyland-lark-m2-combo-duo-shopee-aajeodlah2',
      'caixa-som-jbl-go-4-bluetooth-portatil-prova-dagua-shopee-a00ebumdc1',
    ]
    const novos = seedProducts.filter((p) => LEVA_20F_IDS.includes(p.id))
    expect(novos).toHaveLength(5)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    // Preços lidos dos anúncios em 20/12/2026, todos no Pix: iPhone =
    // Pix com cupom (R$ 6.899,00 sem cupom; oferta relâmpago), Fire TV
    // Stick (outros métodos: R$ 293,54), Gift Card = valor de face,
    // Hollyland (outros métodos: R$ 707,88; oferta relâmpago) e JBL
    // (outros métodos: R$ 384,90).
    expect(novos.map((p) => p.priceCents)).toEqual([
      634900, 27887, 15000, 65125, 36566,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/80FAEETpfZ',
      'https://s.shopee.com.br/8VBQp9Rveg',
      'https://s.shopee.com.br/8Ks0cqSYzf',
      'https://s.shopee.com.br/AAJeoDLaH2',
      'https://s.shopee.com.br/A00EbuMDc1',
    ])
    expect(
      novos.every((p) => p.imageUrl?.includes('img.susercontent.com')),
    ).toBe(true)
    expect(novos.map((p) => p.category)).toEqual([
      'tecnologia',
      'tecnologia',
      'tecnologia',
      'tecnologia',
      'tecnologia',
    ])
    // O Gift Card é produto digital (código), não mídia física.
    const giftCard = novos.find((p) => p.id.includes('gift-card'))
    expect(giftCard!.name).toContain('Gift Card')
    const iphone = novos.find((p) => p.id.includes('iphone'))
    expect(iphone!.name).toContain('iPhone 17')
    const jbl = novos.find((p) => p.id.includes('jbl'))
    expect(jbl!.name).toContain('JBL Go 4')
  })
  it('tem os 6 da Shopee de 20/12 (mais procurados, 7ª leva) com link dele, preço e foto real', () => {
    const LEVA_20G_IDS = [
      'bundle-nintendo-switch-2-mario-kart-world-preto-shopee-3b9utrdhq4',
      'notebook-samsung-galaxy-book4-np750xgk-core-5-8gb-512gb-shopee-30quhyelb3',
      'geladeira-brastemp-frost-free-385l-duplex-inox-brm46mk-shopee-2qx45feyw2',
      'ar-condicionado-samsung-split-inverter-windfree-ai-12000-btus-shopee-2gddswfbr1',
      'smart-tv-samsung-50-crystal-uhd-4k-un50u8000-shopee-3qpbh5baug',
      'camiseta-brasil-torcedor-copa-2026-dry-fit-similar-shopee-a00ecr8kcn',
    ]
    const novos = seedProducts.filter((p) => LEVA_20G_IDS.includes(p.id))
    expect(novos).toHaveLength(6)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    // Preços lidos dos anúncios em 20/12/2026: Switch 2 = Pix com
    // cupom (R$ 4.199,00 sem cupom), Book4 = Pix (outros métodos:
    // R$ 4.749,00), Brastemp = Pix com cupom (R$ 2.934,00 sem cupom),
    // WindFree = Pix (outros métodos: R$ 2.277,17; sob encomenda,
    // envio após 5 dias), TV = Pix (outros métodos: R$ 2.752,99) e
    // camiseta (preço "de" R$ 39,87).
    expect(novos.map((p) => p.priceCents)).toEqual([
      382628, 436908, 251528, 209500, 253275, 2393,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/3B9uTrdhq4',
      'https://s.shopee.com.br/30qUHYeLB3',
      'https://s.shopee.com.br/2qX45FeyW2',
      'https://s.shopee.com.br/2gDdswfbr1',
      'https://s.shopee.com.br/3qPbH5bAUG',
      'https://s.shopee.com.br/A00EcR8kcN',
    ])
    expect(
      novos.every((p) => p.imageUrl?.includes('img.susercontent.com')),
    ).toBe(true)
    expect(novos.map((p) => p.category)).toEqual([
      'tecnologia',
      'tecnologia',
      'casa',
      'casa',
      'tecnologia',
      'moda',
    ])
    // A camiseta é modelo SIMILAR de torcedor, não a camisa oficial:
    // o nome e a descrição deixam isso explícito.
    const camiseta = novos.find((p) => p.id.includes('camiseta-brasil'))
    expect(camiseta!.name).toContain('Não Oficial')
    expect(camiseta!.description).toContain('Não é a camisa oficial')
    const switch2 = novos.find((p) => p.id.includes('switch-2'))
    expect(switch2!.name).toContain('Nintendo Switch 2')
    const tv = novos.find((p) => p.id.includes('smart-tv'))
    expect(tv!.name).toContain('UN50U8000')
  })
  it('tem os 3 do Mercado Livre de 20/12 (diversificação) com link dele, preço e foto real', () => {
    const LEVA_20ML_IDS = [
      'kit-karsselle-shampoo-1l-condicionador-1l-mascara-500g-collagen-2pzfibh',
      'amazon-echo-dot-5-geracao-com-alexa-preto-charcoal-1sefsnn',
      'google-gemini-advanced-ai-pro-digital-18-meses-24fvtj4',
    ]
    const novos = seedProducts.filter((p) => LEVA_20ML_IDS.includes(p.id))
    expect(novos).toHaveLength(3)
    expect(novos.every((p) => p.platform === 'mercado-livre')).toBe(true)
    // Preços lidos dos anúncios em 20/12/2026: Karssellé R$ 56,99;
    // Echo Dot R$ 391,92 (preço "de" R$ 649,00); Gemini R$ 284,90
    // (preço "de" R$ 299,90 com cupom).
    expect(novos.map((p) => p.priceCents)).toEqual([5699, 39192, 28490])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://meli.la/2PzfibH',
      'https://meli.la/1SEfsnN',
      'https://meli.la/24FVtJ4',
    ])
    expect(novos.every((p) => p.imageUrl?.includes('mlstatic.com'))).toBe(
      true,
    )
    expect(novos.map((p) => p.category)).toEqual([
      'beleza',
      'tecnologia',
      'tecnologia',
    ])
    // A grafia da marca no anúncio do ML é "Karssellé".
    const kit = novos.find((p) => p.id.includes('karsselle'))
    expect(kit!.name).toContain('Karssellé')
    const echo = novos.find((p) => p.id.includes('echo-dot'))
    expect(echo!.name).toContain('Echo Dot 5ª Geração')
    const gemini = novos.find((p) => p.id.includes('gemini'))
    expect(gemini!.name).toContain('Gemini Advanced')
  })
  it('tem os 2 de ferramentas do Mercado Livre de 20/12 com link dele, preço e foto real', () => {
    const LEVA_20ML_FERRAMENTAS_IDS = [
      'jogo-de-chave-boca-e-estrela-combinada-aco-6-22mm-12-pecas-25h73cl',
      'esmerilhadeira-angular-bosch-gws-700-710w-115mm-127v-2qqdyfb',
    ]
    const novos = seedProducts.filter((p) =>
      LEVA_20ML_FERRAMENTAS_IDS.includes(p.id),
    )
    expect(novos).toHaveLength(2)
    expect(novos.every((p) => p.platform === 'mercado-livre')).toBe(true)
    // Preços lidos dos anúncios em 20/12/2026: jogo de chaves
    // R$ 64,98 (preço "de" R$ 119,90); esmerilhadeira Bosch
    // R$ 395,81.
    expect(novos.map((p) => p.priceCents)).toEqual([6498, 39581])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://meli.la/25h73cL',
      'https://meli.la/2QQDYfb',
    ])
    expect(novos.every((p) => p.imageUrl?.includes('mlstatic.com'))).toBe(
      true,
    )
    expect(novos.map((p) => p.category)).toEqual([
      'ferramentas',
      'ferramentas',
    ])
    const chaves = novos.find((p) => p.id.includes('chave-boca'))
    expect(chaves!.name).toContain('6–22mm')
    const esmerilhadeira = novos.find((p) =>
      p.id.includes('esmerilhadeira'),
    )
    expect(esmerilhadeira!.name).toContain('Bosch GWS 700')
  })
  it('tem os 4 de ferramentas do Mercado Livre de 20/12 (leva 2) com link dele, preço e foto', () => {
    const LEVA2_20ML_FERRAMENTAS_IDS = [
      'mini-soprador-de-ar-turbo-davely-130000rpm-usb-c-recarregavel-1psavkx',
      'pistola-de-pintura-eletrica-hvlp-1250l-600w-tpp150-the-black-tools-2bnuxte',
      'kit-eletricista-tramontina-9-pecas-1rn1r7w',
      'kit-ferro-de-solda-60w-regulagem-estanho-fluxo-pontas-extras-1aqz4fo',
    ]
    const novos = seedProducts.filter((p) =>
      LEVA2_20ML_FERRAMENTAS_IDS.includes(p.id),
    )
    expect(novos).toHaveLength(4)
    expect(novos.every((p) => p.platform === 'mercado-livre')).toBe(true)
    // Preços lidos dos anúncios em 20/12/2026: soprador Davely
    // R$ 46,90 (preço "de" R$ 96,00); pistola HVLP R$ 193,09
    // (preço "de" R$ 299,90); kit Tramontina R$ 148,90; kit de
    // solda R$ 55,00.
    expect(novos.map((p) => p.priceCents)).toEqual([
      4690, 19309, 14890, 5500,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://meli.la/1pSavkx',
      'https://meli.la/2BNUXTE',
      'https://meli.la/1rn1R7W',
      'https://meli.la/1AQZ4Fo',
    ])
    expect(novos.every((p) => p.imageUrl?.includes('mlstatic.com'))).toBe(
      true,
    )
    expect(novos.map((p) => p.category)).toEqual([
      'ferramentas',
      'ferramentas',
      'ferramentas',
      'ferramentas',
    ])
    const soprador = novos.find((p) => p.id.includes('soprador'))
    expect(soprador!.name).toContain('Davely')
    const pistola = novos.find((p) => p.id.includes('pistola'))
    expect(pistola!.name).toContain('The Black Tools')
    const tramontina = novos.find((p) => p.id.includes('tramontina'))
    expect(tramontina!.name).toContain('Tramontina 9 Peças')
    const solda = novos.find((p) => p.id.includes('solda'))
    expect(solda!.name).toContain('Ferro de Solda 60W')
  })
  it('tem os 7 do Mercado Livre de 20/12 (mais compartilhados) com link dele, preço e foto', () => {
    const LEVA_20ML_COMPARTILHADOS_IDS = [
      'kit-10-cuecas-boxer-lupo-algodao-1nponp8',
      'patinete-infantil-3-rodas-dobravel-led-atentu-1ukroto',
      'kit-9-pares-meias-puma-algodao-sapatilha-invisivel-2lgbzfj',
      'cortador-fatiador-ralador-de-legumes-16-pecas-mandolin-inox-2rrccgr',
      'perfume-arabe-asad-bourbon-lattafa-100ml-masculino-2zayizq',
      'kit-caipirinha-profissional-7-pecas-inox-coqueteleira-750ml-1nklt69',
      'kit-eudora-siage-cauterizacao-dos-fios-2uhspay',
    ]
    const novos = seedProducts.filter((p) =>
      LEVA_20ML_COMPARTILHADOS_IDS.includes(p.id),
    )
    expect(novos).toHaveLength(7)
    expect(novos.every((p) => p.platform === 'mercado-livre')).toBe(true)
    // Preços lidos dos anúncios em 20/12/2026: cuecas Lupo
    // R$ 175,49 (preço "de" R$ 449,99); patinete ATENTU R$ 52,90
    // (preço "de" R$ 78,99); meias Puma R$ 69,80 (preço "de"
    // R$ 199,98); cortador 16 peças R$ 39,77 (preço "de"
    // R$ 59,90); Asad Bourbon R$ 246,79 (preço "de" R$ 329,00);
    // kit caipirinha R$ 71,01 (preço "de" R$ 78,90); kit Eudora
    // Siàge R$ 166,99.
    expect(novos.map((p) => p.priceCents)).toEqual([
      17549, 5290, 6980, 3977, 24679, 7101, 16699,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://meli.la/1NPoNp8',
      'https://meli.la/1uKRoTo',
      'https://meli.la/2LgbZFJ',
      'https://meli.la/2RrCCGR',
      'https://meli.la/2ZaYizq',
      'https://meli.la/1NKLT69',
      'https://meli.la/2UHsPAY',
    ])
    expect(novos.every((p) => p.imageUrl?.includes('mlstatic.com'))).toBe(
      true,
    )
    expect(novos.map((p) => p.category)).toEqual([
      'moda',
      'casa',
      'moda',
      'cozinha',
      'beleza',
      'cozinha',
      'beleza',
    ])
    const cuecas = novos.find((p) => p.id.includes('cuecas'))
    expect(cuecas!.name).toContain('Lupo')
    const patinete = novos.find((p) => p.id.includes('patinete'))
    expect(patinete!.name).toContain('ATENTU')
    const meias = novos.find((p) => p.id.includes('meias'))
    expect(meias!.name).toContain('Puma')
    const asad = novos.find((p) => p.id.includes('asad'))
    expect(asad!.name).toContain('Lattafa')
    const eudora = novos.find((p) => p.id.includes('eudora'))
    expect(eudora!.name).toContain('Siàge')
  })
  it('tem os 6 do Mercado Livre de 20/12 (mais compartilhados, parte 2) com link dele, preço e foto', () => {
    const LEVA_20ML_COMPARTILHADOS_B_IDS = [
      'colchao-inflavel-casal-o2flow-inflador-aveludado-200kg-1tp6ndn',
      'dispenser-detergente-3-em-1-porta-esponja-inox-2k7zvab',
      'escova-eletrica-limpeza-deckcasa-jy-6010-3000mah-1zgljyw',
      'relogio-parede-led-digital-alarme-sensor-umidade-1xqqbhq',
      'smart-tv-samsung-32-hd-led-ls32h5000-14xs4bv',
      'copo-termico-gigante-1-2l-inox-tampa-canudo-2i5yzng',
    ]
    const novos = seedProducts.filter((p) =>
      LEVA_20ML_COMPARTILHADOS_B_IDS.includes(p.id),
    )
    expect(novos).toHaveLength(6)
    expect(novos.every((p) => p.platform === 'mercado-livre')).toBe(true)
    // Preços lidos dos anúncios em 20/12/2026: colchão O2Flow
    // R$ 129,90 (preço "de" R$ 179,90); dispenser R$ 36,77
    // (preço "de" R$ 69,90); escova DeckCasa R$ 59,99 (preço
    // "de" R$ 77,99); relógio de parede R$ 129,90 (preço "de"
    // R$ 216,50); Smart TV Samsung 32" R$ 1.073,79 (preço "de"
    // R$ 2.000,00); copo térmico 1,2L R$ 48,99.
    expect(novos.map((p) => p.priceCents)).toEqual([
      12990, 3677, 5999, 12990, 107379, 4899,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://meli.la/1tp6ndN',
      'https://meli.la/2K7zVab',
      'https://meli.la/1ZgLJYw',
      'https://meli.la/1xqqbhq',
      'https://meli.la/14Xs4Bv',
      'https://meli.la/2i5YznG',
    ])
    expect(novos.every((p) => p.imageUrl?.includes('mlstatic.com'))).toBe(
      true,
    )
    expect(novos.map((p) => p.category)).toEqual([
      'casa',
      'cozinha',
      'casa',
      'casa',
      'tecnologia',
      'cozinha',
    ])
    const colchao = novos.find((p) => p.id.includes('colchao'))
    expect(colchao!.name).toContain('O2Flow')
    const escova = novos.find((p) => p.id.includes('escova'))
    expect(escova!.name).toContain('DeckCasa')
    const tv = novos.find((p) => p.id.includes('smart-tv'))
    expect(tv!.name).toContain('LS32H5000')
    // A Smart TV 32" do ML é produto diferente da 50" da Shopee.
    const tvs = seedProducts.filter((p) => p.name.includes('Smart TV'))
    expect(new Set(tvs.map((p) => p.id)).size).toBe(tvs.length)
    expect(tvs.length).toBeGreaterThanOrEqual(2)
  })
  it('tem os 2 do Mercado Livre de 20/12 (selo MAIS COMPARTILHADO) com link dele, preço e foto', () => {
    const LEVA_20ML_COMPARTILHADOS_C_IDS = [
      'kit-12-toucas-cetim-anti-frizz-dormir-reutilizaveis-2jf8z4y',
      'ventilador-mesa-ventisol-turbo-30cm-52w-6-pas-2n4gkpz',
    ]
    const novos = seedProducts.filter((p) =>
      LEVA_20ML_COMPARTILHADOS_C_IDS.includes(p.id),
    )
    expect(novos).toHaveLength(2)
    expect(novos.every((p) => p.platform === 'mercado-livre')).toBe(true)
    // Preços lidos dos anúncios em 20/12/2026: kit 12 toucas de
    // cetim R$ 29,99 (comissão de 16% exibida no hub); ventilador
    // Ventisol Turbo 30cm R$ 109,00 (preço "de" R$ 141,55;
    // comissão de 5% exibida no hub). Os dois têm o selo
    // "MAIS COMPARTILHADO" na Central de Afiliados dele.
    expect(novos.map((p) => p.priceCents)).toEqual([2999, 10900])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://meli.la/2Jf8z4y',
      'https://meli.la/2n4gKpZ',
    ])
    expect(novos.every((p) => p.imageUrl?.includes('mlstatic.com'))).toBe(
      true,
    )
    expect(novos.map((p) => p.category)).toEqual(['beleza', 'casa'])
    const toucas = novos.find((p) => p.id.includes('toucas'))
    expect(toucas!.name).toContain('Cetim')
    const ventisol = novos.find((p) => p.id.includes('ventisol'))
    expect(ventisol!.name).toContain('Ventisol')
    // O Ventisol 30cm é produto diferente dos ventiladores já
    // cadastrados (teto com luz e Electrolux 40cm, da Shopee).
    const ventiladores = seedProducts.filter((p) =>
      p.name.includes('Ventilador'),
    )
    expect(new Set(ventiladores.map((p) => p.id)).size).toBe(
      ventiladores.length,
    )
    expect(ventiladores.length).toBeGreaterThanOrEqual(3)
  })
  it('tem a Caixa de Som Torre Pulse SP518 da Shopee de 20/12 com link dele e foto real', () => {
    const novo = seedProducts.find(
      (p) =>
        p.id ===
        'caixa-som-torre-pulse-sp518-2000w-bluetooth-led-shopee-3qpbu7vxra',
    )
    expect(novo).toBeDefined()
    expect(novo!.platform).toBe('shopee')
    expect(novo!.category).toBe('tecnologia')
    // Preço anunciado por ele ao compartilhar o link em 20/12/2026:
    // R$ 938,31 (41% de desconto). A página do anúncio não pôde
    // ser lida nesta sessão, então o preço fica A CONFIRMAR.
    expect(novo!.priceCents).toBe(93831)
    expect(novo!.affiliateUrl).toBe('https://s.shopee.com.br/3qPbU7VxRa')
    // Foto real do anúncio recuperada do CDN oficial da Shopee
    // em 20/12/2026 (mesma foto usada no vídeo do produto, arquivo
    // local conferido byte a byte). Entrou como capa ilustrativa
    // KR (imageUrl null) e foi corrigida no mesmo dia.
    expect(novo!.imageUrl).toBe(
      'https://down-br.img.susercontent.com/file/br-11134207-820m3-mnx6v3u4prlw0e',
    )
    expect(novo!.name).toContain('Pulse SP518')
    // Produto diferente da única caixa de som já cadastrada
    // (JBL Go 4, portátil, também da Shopee).
    const caixas = seedProducts.filter((p) =>
      p.name.startsWith('Caixa de Som'),
    )
    expect(new Set(caixas.map((p) => p.id)).size).toBe(caixas.length)
    expect(caixas.length).toBe(2)
  })
  it('tem os 7 do Mercado Livre de 21/12 (lote 1 do Radar ML 50) com link dele e preço', () => {
    const LEVA_21ML_RADAR1_IDS = [
      'smartphone-samsung-galaxy-a07-256gb-8gb-violeta-2nhmwzm',
      'xbox-cartao-presente-100-gift-card-digital-2zfacuv',
      'kit-2-refis-agua-electrolux-acqua-pure-pe12-1jtjk4h',
      'bravecto-caes-20-40kg-1000mg-msd-1xq2fas',
      'ssd-kingston-nv3-1tb-m2-nvme-pcie-4-27t2pqr',
      'roku-streaming-stick-hd-controle-por-voz-2rny5z8',
      'robo-aspirador-wap-robot-w90-2n7qioh',
    ]
    const novos = seedProducts.filter((p) =>
      LEVA_21ML_RADAR1_IDS.includes(p.id),
    )
    expect(novos).toHaveLength(7)
    expect(novos.every((p) => p.platform === 'mercado-livre')).toBe(true)
    // Preços conferidos em fontes públicas em 21/12/2026 (a página
    // do ML não pôde ser lida diretamente): Galaxy A07 R$ 1.589,00
    // (página do produto); Xbox Gift Card R$ 100,00 (valor de
    // face); refis Electrolux R$ 159,99 (página do produto);
    // Bravecto R$ 216,47 (página do produto); SSD NV3 1TB
    // R$ 1.109,00; Roku Stick HD R$ 189,91; robô WAP W90
    // R$ 269,00 (monitoramentos de preço de dez/2026).
    expect(novos.map((p) => p.priceCents)).toEqual([
      158900, 10000, 15999, 21647, 110900, 18991, 26900,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://meli.la/2nHMWzm',
      'https://meli.la/2ZFACuv',
      'https://meli.la/1jTjK4h',
      'https://meli.la/1xq2FAs',
      'https://meli.la/27t2Pqr',
      'https://meli.la/2rnY5z8',
      'https://meli.la/2N7Qioh',
    ])
    expect(novos.map((p) => p.category)).toEqual([
      'tecnologia',
      'games',
      'casa',
      'pet',
      'tecnologia',
      'tecnologia',
      'casa',
    ])
    // Fotos reais do CDN do ML (formato -O), validadas e
    // conferidas visualmente — inclusive o Xbox Gift Card, que entrou
    // sem foto em 21/12 e ganhou a foto real em 27/12/2026 (og:image
    // da página social dele no ML).
    const comFoto = novos.filter((p) => p.imageUrl)
    expect(comFoto).toHaveLength(7)
    expect(comFoto.every((p) => p.imageUrl?.includes('mlstatic.com'))).toBe(
      true,
    )
    const xbox = novos.find((p) => p.id.includes('xbox'))
    expect(xbox!.imageUrl).toContain('D_NQ_NP_622449-MLA121722467684_122026-O')
    const bravecto = novos.find((p) => p.id.includes('bravecto'))
    expect(bravecto!.name).toContain('Bravecto')
    const ssd = novos.find((p) => p.id.includes('ssd-kingston'))
    expect(ssd!.name).toContain('NV3 1TB')
  })
  it('tem 5 dos 6 Shopee fortes de 27/12 com link dele gerado no painel e foto real', () => {
    const LEVA_27_IDS = [
      'alto-falante-triaxial-jbl-multisystem-6trms80-a00pyau5rq',
      'bicicleta-infantil-nathor-aro-12-aajpktts6t',
      'livro-mulheres-com-deus-365-dias-de-fe-auwg9vsbqz',
      'macaquinho-fitness-alcinha-blackout-blends-9kkilmwcnm',
      'camera-seguranca-jl-protec-4k-8mp-2-lentes-w9kf9bufh',
    ]
    const novos = seedProducts.filter((p) => LEVA_27_IDS.includes(p.id))
    expect(novos).toHaveLength(5)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    // Preços conferidos nos anúncios em 26/12/2026: JBL R$ 319,00
    // (R$ 303,05 no Pix); Nathor R$ 237,50 no Pix; Livro
    // R$ 16,60 (de R$ 39,90); Macaquinho R$ 44,99 (de R$ 47,99);
    // Câmera R$ 168,15 no Pix.
    expect(novos.map((p) => p.priceCents)).toEqual([
      31900, 23750, 1660, 4499, 16815,
    ])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/A00PYau5RQ',
      'https://s.shopee.com.br/AAJpkttS6T',
      'https://s.shopee.com.br/AUwg9VsBQZ',
      'https://s.shopee.com.br/9KkilMwcnM',
      'https://s.shopee.com.br/W9KF9BuFH',
    ])
    expect(novos.map((p) => p.category)).toEqual([
      'automotivo',
      'brinquedos',
      'papelaria',
      'moda',
      'tecnologia',
    ])
    // Fotos reais dos anúncios, validadas (HTTP 200) em 27/12.
    expect(
      novos.every(
        (p) =>
          p.imageUrl?.includes('shopee.com.br/file/') ||
          p.imageUrl?.includes('img.susercontent.com'),
      ),
    ).toBe(true)
    // O 6º do lote (Capa de Telefone à Prova D'água para Banheiro
    // com Bluetooth) ficou pendente: a foto real retornou 404 no
    // CDN da Shopee — NÃO está no catálogo.
    expect(
      seedProducts.some((p) => p.affiliateUrl?.includes('AKdFxCsolW')),
    ).toBe(false)
  })
  it('tem 3 dos 4 Shopee fortes da tarde de 27/12 com link dele gerado no painel e foto real', () => {
    const LEVA_TARDE_IDS = [
      'conjunto-lingerie-tule-coracao-bordado-anabella-9pgzu3ffhg',
      'macaquinho-feminino-tecido-alfaiataria-rl-modas-9fnzhkgicf',
      'conjunto-plus-size-renda-tule-paris-anabella-9v495rgvxe',
    ]
    const novos = seedProducts.filter((p) => LEVA_TARDE_IDS.includes(p.id))
    expect(novos).toHaveLength(3)
    expect(novos.every((p) => p.platform === 'shopee')).toBe(true)
    expect(novos.every((p) => p.category === 'moda')).toBe(true)
    // Preços conferidos nos anúncios em 27/12/2026: Lingerie
    // Anabella R$ 35,90; Macaquinho Alfaiataria R$ 143,80;
    // Plus Size Paris R$ 36,90.
    expect(novos.map((p) => p.priceCents)).toEqual([3590, 14380, 3690])
    expect(novos.map((p) => p.affiliateUrl)).toEqual([
      'https://s.shopee.com.br/9pgzU3FfHg',
      'https://s.shopee.com.br/9fNZHkGIcf',
      'https://s.shopee.com.br/9V495RGvxe',
    ])
    // Fotos reais dos anúncios, validadas (HTTP 200) em 27/12.
    expect(
      novos.every((p) => p.imageUrl?.includes('shopee.com.br/file/')),
    ).toBe(true)
    // O 4º do lote (Kit 2 Conjuntos Academia Anjostore10, link
    // 9Kkit8HZId) ficou pendente: a foto real retornou 404 nos
    // dois CDNs da Shopee — NÃO está no catálogo.
    expect(
      seedProducts.some((p) => p.affiliateUrl?.includes('9Kkit8HZId')),
    ).toBe(false)
  })
})
