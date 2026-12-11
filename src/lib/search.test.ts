import { describe, expect, it } from 'vitest'
import { products } from '@/data/fixtures'
import { formatBRL, normalize } from '@/lib/format'
import { filterProducts, scoreProduct } from '@/lib/search'
import { generateSocialText, whatsappUrl } from '@/lib/share'

describe('formatação', () => {
  it('formata centavos em reais', () => {
    expect(formatBRL(8990)).toBe('R$ 89,90')
    expect(formatBRL(123456)).toBe('R$ 1.234,56')
  })
  it('remove acentos e caixa', () => {
    expect(normalize('  Óleo Fritadeira ')).toBe('oleo fritadeira')
  })
})

describe('busca inteligente', () => {
  it('ignora acentos e aceita sinônimos', () => {
    const ids = filterProducts(products, { q: 'relógio' }).map((p) => p.id)
    expect(ids).toContain('demo-smartwatch')
    expect(filterProducts(products, { q: 'airfryer' })[0].id).toBe('demo-fritadeira-ar')
  })
  it('encontra por prefixo e exige todas as palavras', () => {
    expect(filterProducts(products, { q: 'fritad' }).map((p) => p.id)).toEqual(['demo-fritadeira-ar'])
    expect(filterProducts(products, { q: 'fone inexistentexyz' })).toHaveLength(0)
  })
  it('consulta vazia devolve pontuação neutra', () => {
    expect(scoreProduct(products[0], '   ')).toBe(1)
  })
})

describe('filtros', () => {
  it('filtra por plataforma, categoria e preço', () => {
    const r = filterProducts(products, { plataforma: 'shopee', categoria: 'tecnologia', preco: '50-150' })
    expect(r.map((p) => p.id)).toEqual(['demo-fone-bluetooth'])
  })
  it('ordena por menor preço', () => {
    const r = filterProducts(products, { ordem: 'menor-preco' })
    for (let i = 1; i < r.length; i++) expect(r[i].priceCents).toBeGreaterThanOrEqual(r[i - 1].priceCents)
  })
})

describe('textos de divulgação', () => {
  it('identifica produto demonstrativo e link de afiliado', () => {
    const t = generateSocialText(products[0], 'instagram', 'informativo', 'https://exemplo.test')
    expect(t).toContain('Produto demonstrativo')
    expect(t).toContain('valor ilustrativo')
    expect(t).toContain('Link de afiliado')
    expect(t).toContain('https://exemplo.test/produto/demo-fone-bluetooth')
  })
  it('monta URL do WhatsApp codificada', () => {
    expect(whatsappUrl('Olá & tchau')).toBe('https://wa.me/?text=Ol%C3%A1%20%26%20tchau')
  })
})
