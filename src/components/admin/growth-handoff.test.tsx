import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { AdminProduct } from '@/lib/data'
import { GrowthHandoff } from './growth-handoff'

const product: AdminProduct = {
  id: 'fixture-growth', name: 'Organizador de gavetas', category: 'casa', platform: 'shopee',
  priceCents: 2990, description: '', highlights: [], tags: [], imageUrl: null,
  affiliateUrl: 'https://s.shopee.com.br/TESTE-NAO-PUBLICAR?x=a%2Fb',
  affiliateLinkCreatedAt: '2026-12-26T03:00:00Z', affiliateLinkExpiresAt: null,
  compareGroup: null, featured: false, dealOfDay: false, isDemo: false, published: false,
  updatedAt: '2026-12-26T12:00:00Z', createdAt: '2026-12-26T12:00:00Z',
}
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })
describe('GrowthHandoff', () => {
  it('mostra as duas ferramentas e exclui demonstrações e itens sensíveis', () => {
    render(<GrowthHandoff products={[product, {...product, id:'demo', name:'Produto demonstrativo', isDemo:true}, {...product,id:'restricted',name:'Melatonina'}, {...product,id:'amazon',name:'Item Amazon',platform:'amazon',affiliateUrl:'https://amazon.com.br/dp/TESTE'}]} />)
    expect(screen.getByRole('link',{name:'Abrir Studio local'})).toHaveAttribute('href',expect.stringContaining('growth-studio/studio.html'))
    expect(screen.getByRole('link',{name:'Abrir Bridge PRO'})).toHaveAttribute('href',expect.stringContaining('bridge/'))
    expect(screen.getAllByRole('checkbox')).toHaveLength(1)
    expect(screen.queryByText('Melatonina')).not.toBeInTheDocument()
    expect(screen.queryByText('Item Amazon')).not.toBeInTheDocument()
  })
  it('exporta somente seleção confirmada com um arquivo local, sem editar o catálogo', async () => {
    const user=userEvent.setup()
    const createObjectURL=vi.fn(()=> 'blob:fixture')
    const revokeObjectURL=vi.fn()
    const NativeURL=URL
    vi.stubGlobal('URL',class extends NativeURL {static createObjectURL=createObjectURL;static revokeObjectURL=revokeObjectURL})
    const confirm=vi.spyOn(window,'confirm').mockReturnValue(false)
    const click=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{})
    render(<GrowthHandoff products={[product]} />)
    expect(screen.getByRole('button',{name:/Exportar 0/})).toBeDisabled()
    await user.click(screen.getByRole('checkbox'))
    await user.click(screen.getByRole('button',{name:/Exportar 1/}))
    expect(createObjectURL).not.toHaveBeenCalled()
    confirm.mockReturnValue(true)
    await user.click(screen.getByRole('button',{name:/Exportar 1/}))
    expect(createObjectURL).toHaveBeenCalledTimes(1)
    expect(click).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('status')).toHaveTextContent('Nenhum produto alterado ou anúncio publicado.')
  })
})
