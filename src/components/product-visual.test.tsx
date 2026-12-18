import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { seedProducts } from '@/data/seed-products'
import { ProductVisual } from '@/components/product-visual'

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
})
