import { describe, expect, it } from 'vitest'
import { platforms, products } from '@/data/fixtures'
import { isAllowedAffiliateUrl, isAllowedImageUrl } from '@/lib/allowed-urls'
import { buildComparisons, comparisonFor } from '@/lib/compare'
import { summarizeByPlatform } from '@/lib/commissions'
import {
  activeAffiliateUrl,
  defaultExpiry,
  linkValidity,
  TIKTOK_LINK_VALIDITY_DAYS,
} from '@/lib/link-validity'
import { parseBRLToCents, productInputSchema } from '@/lib/product-input'
import { filterProducts } from '@/lib/search'
import { generateDealsListText, generateSocialText } from '@/lib/share'
import { generateVideoScript, videoScriptToText } from '@/lib/video-script'
import type { Commission, Product } from '@/lib/types'

const base: Product = {
  id: 'real-1',
  name: 'Fone X',
  category: 'tecnologia',
  platform: 'tiktok-shop',
  priceCents: 10000,
  description: 'Fone real',
  highlights: ['Bluetooth 5.3', 'Estojo'],
  tags: ['fone'],
  imageUrl: null,
  affiliateUrl: 'https://vt.tiktok.com/abc',
  affiliateLinkCreatedAt: '2026-01-01T03:00:00.000Z',
  affiliateLinkExpiresAt: null,
  compareGroup: 'fone-x',
  featured: false,
  dealOfDay: false,
  isDemo: false,
  updatedAt: '2026-12-01T12:00:00.000Z',
}

describe('plataformas', () => {
  it('inclui o TikTok Shop como terceira plataforma', () => {
    expect(platforms.map((p) => p.id)).toEqual(['shopee', 'mercado-livre', 'tiktok-shop', 'amazon'])
  })
  it('filtra o catálogo pelo TikTok Shop', () => {
    const list = filterProducts(products, { plataforma: 'tiktok-shop' })
    expect(list.length).toBeGreaterThan(0)
    expect(list.every((p) => p.platform === 'tiktok-shop')).toBe(true)
  })
  it('busca pelo nome da plataforma', () => {
    expect(filterProducts(products, { q: 'tiktok' }).every((p) => p.platform === 'tiktok-shop')).toBe(true)
  })
  it('demonstrativos do TikTok Shop não têm link nem comparação', () => {
    const demos = products.filter((p) => p.platform === 'tiktok-shop')
    expect(demos.every((p) => p.isDemo && p.affiliateUrl === null && p.compareGroup === null)).toBe(true)
  })
})

describe('validade dos links', () => {
  it('TikTok Shop vence 100 dias após a criação', () => {
    const exp = defaultExpiry('tiktok-shop', '2026-01-01T03:00:00.000Z', null)
    expect(exp).toBe('2026-04-11T03:00:00.000Z')
    expect(TIKTOK_LINK_VALIDITY_DAYS).toBe(100)
  })
  it('não permite estender o vencimento do TikTok Shop além de 100 dias', () => {
    expect(defaultExpiry('tiktok-shop', '2026-01-01T03:00:00.000Z', '2027-01-01T03:00:00.000Z')).toBe(
      '2026-04-11T03:00:00.000Z',
    )
  })
  it('outras plataformas usam o vencimento informado', () => {
    expect(defaultExpiry('shopee', '2026-01-01T03:00:00.000Z', null)).toBeNull()
  })
  it('avisa antes do vencimento e desativa depois', () => {
    const p = { ...base, affiliateLinkExpiresAt: '2026-04-11T03:00:00.000Z' }
    expect(linkValidity(p, new Date('2026-02-01T00:00:00Z')).status).toBe('valido')
    const soon = linkValidity(p, new Date('2026-04-01T03:00:00Z'))
    expect(soon.status).toBe('vencendo')
    expect(soon.daysLeft).toBe(10)
    expect(linkValidity(p, new Date('2026-04-12T00:00:00Z')).status).toBe('vencido')
    expect(activeAffiliateUrl(p, new Date('2026-04-12T00:00:00Z'))).toBeNull()
    expect(activeAffiliateUrl(p, new Date('2026-02-01T00:00:00Z'))).toBe(p.affiliateUrl)
  })
})

describe('URLs permitidas', () => {
  it('aceita somente domínios oficiais por plataforma', () => {
    expect(isAllowedAffiliateUrl('https://vt.tiktok.com/ZS123/', 'tiktok-shop')).toBe(true)
    expect(isAllowedAffiliateUrl('https://shop.tiktok.com/view/product/1', 'tiktok-shop')).toBe(true)
    expect(isAllowedAffiliateUrl('https://s.shopee.com.br/abc', 'shopee')).toBe(true)
    expect(isAllowedAffiliateUrl('https://shope.ee/abc', 'shopee')).toBe(true)
    expect(isAllowedAffiliateUrl('https://meli.la/abc', 'mercado-livre')).toBe(true)
    expect(isAllowedAffiliateUrl('https://vt.tiktok.com/abc', 'shopee')).toBe(false)
    expect(isAllowedAffiliateUrl('http://vt.tiktok.com/abc', 'tiktok-shop')).toBe(false)
    expect(isAllowedAffiliateUrl('https://tiktok.com.golpe.io/abc', 'tiktok-shop')).toBe(false)
    expect(isAllowedAffiliateUrl('https://faketiktok.com/abc', 'tiktok-shop')).toBe(false)
  })
  it('aceita imagens enviadas ou das CDNs oficiais', () => {
    expect(
      isAllowedImageUrl(
        'https://projeto.supabase.co/storage/v1/object/public/product-images/0b6c7f1e-aaaa-bbbb-cccc-111122223333.webp',
      ),
    ).toBe(true)
    expect(isAllowedImageUrl('https://p16-oec-va.ibyteimg.com/tos/x.jpeg')).toBe(true)
    expect(isAllowedImageUrl('https://down-br.img.susercontent.com/file/x')).toBe(true)
    expect(isAllowedImageUrl('https://http2.mlstatic.com/D_x.jpg')).toBe(true)
    expect(isAllowedImageUrl('https://example.com/x.jpg')).toBe(false)
    expect(isAllowedImageUrl('/imagens/../segredo')).toBe(false)
    expect(isAllowedImageUrl('https://projeto.supabase.co/storage/v1/object/public/outro/x.jpg')).toBe(false)
  })
})

describe('cadastro', () => {
  const input = {
    id: null,
    name: 'Fone X',
    category: 'tecnologia',
    platform: 'tiktok-shop',
    priceCents: 10000,
    description: '',
    highlights: [],
    tags: [],
    imageUrl: null,
    affiliateUrl: 'https://vt.tiktok.com/abc',
    affiliateLinkCreatedAt: '2026-12-01',
    affiliateLinkExpiresAt: null,
    compareGroup: null,
    featured: false,
    dealOfDay: false,
    published: true,
  }
  it('valida o link conforme a plataforma', () => {
    expect(productInputSchema.safeParse(input).success).toBe(true)
    expect(productInputSchema.safeParse({ ...input, platform: 'shopee' }).success).toBe(false)
  })
  it('exige a data de criação quando há link', () => {
    expect(productInputSchema.safeParse({ ...input, affiliateLinkCreatedAt: null }).success).toBe(false)
  })
  it('converte valores em reais para centavos', () => {
    expect(parseBRLToCents('R$ 1.234,56')).toBe(123456)
    expect(parseBRLToCents('89,9')).toBe(8990)
    expect(parseBRLToCents('19.90')).toBe(1990)
    expect(parseBRLToCents('')).toBeNull()
  })
})

describe('comparador de preços', () => {
  const shopee = { ...base, id: 's', platform: 'shopee' as const, priceCents: 9000, affiliateUrl: null }
  const ml = { ...base, id: 'm', platform: 'mercado-livre' as const, priceCents: 9500, compareGroup: 'Fone X' }
  it('agrupa o mesmo produto em plataformas diferentes, do menor ao maior preço', () => {
    const [c] = buildComparisons([base, shopee, ml])
    expect(c.offers.map((o) => o.platform)).toEqual(['shopee', 'mercado-livre', 'tiktok-shop'])
    expect(c.spreadCents).toBe(1000)
    expect(comparisonFor(base, [base, shopee, ml])?.cheapest.id).toBe('s')
  })
  it('ignora demonstrativos e grupos com uma só plataforma', () => {
    expect(buildComparisons([base, { ...shopee, isDemo: true }])).toEqual([])
    expect(buildComparisons(products)).toEqual([])
  })
})

describe('comissões', () => {
  it('soma separado por plataforma e ignora canceladas no total', () => {
    const list: Commission[] = [
      { id: 1, date: '2026-12-01', platform: 'tiktok-shop', productId: null, amountCents: 500, status: 'pendente', notes: '' },
      { id: 2, date: '2026-12-02', platform: 'tiktok-shop', productId: null, amountCents: 300, status: 'cancelada', notes: '' },
      { id: 3, date: '2026-12-02', platform: 'shopee', productId: null, amountCents: 1000, status: 'paga', notes: '' },
    ]
    const t = summarizeByPlatform(list, ['shopee', 'mercado-livre', 'tiktok-shop'])
    expect(t['tiktok-shop'].total).toBe(500)
    expect(t['tiktok-shop'].cancelada).toBe(300)
    expect(t.shopee.paga).toBe(1000)
    expect(t['mercado-livre'].count).toBe(0)
    expect(t.geral.total).toBe(1500)
  })
})

describe('textos e roteiros', () => {
  it('usa a preposição correta e o aviso de afiliado', () => {
    const text = generateSocialText(base, 'whatsapp', 'informativo')
    expect(text).toContain('no TikTok Shop')
    expect(text).toContain('Link de afiliado')
    const ml = generateSocialText({ ...base, platform: 'mercado-livre' }, 'x', 'direto')
    expect(ml).toContain('no Mercado Livre')
  })
  it('não divulga link vencido', () => {
    const expired = { ...base, affiliateLinkExpiresAt: '2020-01-01T00:00:00.000Z' }
    expect(generateSocialText(expired, 'whatsapp', 'direto')).not.toContain('vt.tiktok.com')
  })
  it('lista de ofertas para WhatsApp inclui o aviso de comissão', () => {
    const text = generateDealsListText([base], 'Ofertas do dia', 'https://exemplo.test')
    expect(text).toContain('https://exemplo.test/produto/real-1')
    expect(text).toContain('comissão')
  })
  it.each(['tiktok', 'reels', 'shorts'] as const)('roteiro %s tem #publi e CTA da rede', (format) => {
    const s = generateVideoScript(base, format, 30, 'achadinho')
    expect(s.hashtags).toContain('#publi')
    expect(s.caption).toContain('Link de afiliado')
    expect(s.scenes[0].time).toBe('0–3 s')
    expect(s.scenes.at(-1)?.time).toBe('27–30 s')
    expect(videoScriptToText(s)).toContain('Legenda')
  })
  it('roteiro não inventa dados além do cadastro', () => {
    const s = generateVideoScript(base, 'tiktok', 60, 'unboxing')
    const said = [s.caption, ...s.scenes.flatMap((sc) => [sc.visual, sc.speech])].join('\n')
    expect(said).not.toMatch(/desconto|estrelas|avalia|% off/i)
    expect(said).toContain('#TikTokShop')
    expect(s.scenes.at(-1)?.time).toBe('57–60 s')
  })
})
