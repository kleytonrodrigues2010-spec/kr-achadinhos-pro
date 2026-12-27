import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { seedProducts } from '@/data/seed-products'
import { ProductVisual } from '@/components/product-visual'
import type { Product } from '@/lib/types'

describe('capas dos produtos sem foto', () => {
  it('todo produto real sem imagem ganha capa ilustrativa própria', () => {
    const semFoto = seedProducts.filter((p) => !p.imageUrl)
    expect(semFoto.length).toBeGreaterThan(0)
    for (const p of semFoto) {
      const { unmount } = render(<ProductVisual product={p} />)
      const trecho = p.name.slice(0, 12).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      expect(screen.getByRole('img', { name: new RegExp(trecho, 'i') })).toBeTruthy()
      expect(screen.getByText(/arte ilustrativa/i)).toBeTruthy()
      unmount()
    }
  })

  it('produto com foto real continua mostrando a foto, não a capa', () => {
    const comFoto = seedProducts.find((p) => p.imageUrl)
    expect(comFoto).toBeTruthy()
    render(<ProductVisual product={comFoto!} />)
    const img = screen.getByRole('img', { name: comFoto!.name }) as HTMLImageElement
    expect(img.src).toBe(comFoto!.imageUrl)
  })

  it('foto com erro é substituída por capa e uma URL nova é tentada', () => {
    const p = { ...seedProducts[0], isDemo: false, imageUrl: 'https://example.test/foto-quebrada.jpg' }
    const { rerender } = render(<ProductVisual product={p} />)
    fireEvent.error(screen.getByRole('img', { name: p.name }))
    expect(screen.getByRole('img', { name: `Capa ilustrativa de ${p.name}` })).toBeTruthy()
    expect(screen.getByText(/arte ilustrativa/i)).toBeTruthy()
    rerender(<ProductVisual product={{ ...p, imageUrl: 'https://example.test/nova-foto.jpg' }} />)
    expect((screen.getByRole('img', { name: p.name }) as HTMLImageElement).src).toBe('https://example.test/nova-foto.jpg')
  })

  it('placeholder conhecido com categoria e plataforma legadas não derruba a vitrine', () => {
    const p = { ...seedProducts[0], name: 'Fone de Ouvido Bluetooth TWS', isDemo: false,
      platform: 'mercadolivre', category: 'eletronicos',
      imageUrl: 'https://http2.mlstatic.com/D_NQ_NP_2X_fone-tws.webp',
    } as unknown as Product
    render(<ProductVisual product={p} />)
    expect(screen.getByRole('img', { name: `Capa ilustrativa de ${p.name}` })).toBeTruthy()
    expect(screen.getByText(/Mercado Livre · arte ilustrativa/i)).toBeTruthy()
  })

  it('produto real de categoria e plataforma antigas desconhecidas recebe capa neutra', () => {
    const p = { ...seedProducts[0], id: 'tenis-corrida-leve', name: 'Tênis de Corrida Leve', isDemo: false,
      platform: 'amazon', category: 'esportes', imageUrl: null,
    } as unknown as Product
    render(<ProductVisual product={p} />)
    expect(screen.getByRole('img', { name: `Capa ilustrativa de ${p.name}` })).toBeTruthy()
    expect(screen.getByText(/Loja · arte ilustrativa/i)).toBeTruthy()
    expect(screen.queryByText(/TikTok Shop · arte ilustrativa/i)).toBeNull()
  })
})
