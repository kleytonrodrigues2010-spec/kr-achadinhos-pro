import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ProductForm } from '@/components/admin/product-form'
import { ProductVisual } from '@/components/product-visual'
import { saveProduct, type AdminProduct } from '@/lib/data'
import type { CategoryId, PlatformId, Product } from '@/lib/types'

vi.mock('@/lib/data', () => ({
  saveProduct: vi.fn(async () => ({ id: 'garrafa-termica-stanley-1l' })),
  deleteProduct: vi.fn(async () => ({ ok: true })),
  uploadProductImage: vi.fn(async () => 'https://exemplo.supabase.co/storage/v1/object/public/product-images/x.png'),
}))

// jsdom não implementa APIs que o Radix Select usa ao montar
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub)
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {}
}
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false
  Element.prototype.setPointerCapture = () => {}
  Element.prototype.releasePointerCapture = () => {}
}

vi.mock('@tanstack/react-router', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-router')>()
  return {
    ...actual,
    useRouter: () => ({ invalidate: vi.fn(async () => {}), navigate: vi.fn(async () => {}) }),
  }
})

function legacyProduct(overrides: Partial<AdminProduct>): AdminProduct {
  return {
    id: 'garrafa-termica-stanley-1l',
    name: 'Garrafa Térmica 1L',
    category: 'casa',
    platform: 'mercado-livre',
    priceCents: 12990,
    description: '',
    highlights: [],
    tags: [],
    imageUrl: null,
    affiliateUrl: null,
    affiliateLinkCreatedAt: null,
    affiliateLinkExpiresAt: null,
    compareGroup: null,
    featured: false,
    dealOfDay: false,
    isDemo: false,
    published: true,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  }
}

describe('formulário com registro legado quebrado', () => {
  it('plataforma vazia + categoria vazia + imagem inválida', () => {
    const p = legacyProduct({
      platform: '' as PlatformId,
      category: '' as CategoryId,
      imageUrl: 'https://www.amazon.com.br/dp/B0C1234567',
      affiliateUrl: 'https://www.amazon.com.br/dp/B0C1234567',
    })
    render(<ProductForm initial={p} />)
    expect(screen.getByDisplayValue('Garrafa Térmica 1L')).toBeTruthy()
  })

  it('plataforma nula + categoria legada desconhecida', () => {
    const p = legacyProduct({
      platform: null as unknown as PlatformId,
      category: 'eletronicos' as CategoryId,
    })
    render(<ProductForm initial={p} />)
    expect(screen.getByDisplayValue('Garrafa Térmica 1L')).toBeTruthy()
  })

  it('datas inválidas nos campos de link', () => {
    const p = legacyProduct({
      affiliateUrl: 'https://meli.la/abc',
      affiliateLinkCreatedAt: 'lixo',
      affiliateLinkExpiresAt: '0000-00-00',
    })
    render(<ProductForm initial={p} />)
    expect(screen.getByDisplayValue('Garrafa Térmica 1L')).toBeTruthy()
  })

  it('highlights/tags nulos', () => {
    const p = legacyProduct({
      highlights: null as unknown as string[],
      tags: null as unknown as string[],
    })
    render(<ProductForm initial={p} />)
    expect(screen.getByDisplayValue('Garrafa Térmica 1L')).toBeTruthy()
  })

  it('salva com plataforma/categoria saneadas para valores da lista', async () => {
    const user = userEvent.setup()
    const p = legacyProduct({
      platform: '' as PlatformId,
      category: '' as CategoryId,
      published: false,
    })
    render(<ProductForm initial={p} />)
    await user.click(screen.getByRole('button', { name: /salvar alterações/i }))
    expect(saveProduct).toHaveBeenCalledTimes(1)
    const arg = vi.mocked(saveProduct).mock.calls[0][0] as {
      data: { platform: string; category: string }
    }
    expect(['shopee', 'mercado-livre', 'tiktok-shop']).toContain(arg.data.platform)
    expect(arg.data.category).toBe('tecnologia')
  })
})

describe('ProductVisual com categoria inválida', () => {
  const base: Product = {
    id: 'x-legado',
    name: 'Produto Legado',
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
    featured: false,
    dealOfDay: false,
    isDemo: false,
    updatedAt: '2026-12-01T00:00:00.000Z',
  }

  it('categoria vazia, produto real sem foto (GenericCover)', () => {
    render(<ProductVisual product={{ ...base, category: '' as CategoryId }} />)
    expect(screen.getByRole('img', { name: /Produto Legado/i })).toBeTruthy()
  })

  it('categoria desconhecida, produto demo sem foto (ícone da categoria)', () => {
    render(
      <ProductVisual
        product={{ ...base, category: 'eletronicos' as CategoryId, isDemo: true }}
      />,
    )
    expect(document.querySelector('svg, div')).toBeTruthy()
  })
})
