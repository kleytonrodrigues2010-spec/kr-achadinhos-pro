import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'
import { ProductForm } from '@/components/admin/product-form'

export const Route = createFileRoute('/admin/produtos/novo')({
  validateSearch: (
    search: Record<string, unknown>,
  ): { platform?: string; category?: string; name?: string; tags?: string; rascunho?: string } => ({
    platform: typeof search.platform === 'string' ? search.platform : undefined,
    category: typeof search.category === 'string' ? search.category : undefined,
    name: typeof search.name === 'string' ? search.name : undefined,
    tags: typeof search.tags === 'string' ? search.tags : undefined,
    rascunho: search.rascunho === '1' || search.rascunho === 1 ? '1' : undefined,
  }),
  component: NewProduct,
})

function NewProduct() {
  const search = Route.useSearch()
  return (
    <main>
      <Link to="/admin/produtos" search={{}} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" aria-hidden /> Produtos
      </Link>
      <h1 className="mb-6 text-3xl font-extrabold">{search.rascunho ? 'Rascunho do Radar de Promoções' : 'Cadastrar produto'}</h1>
      {search.rascunho && (
        <p className="mb-6 rounded-2xl border border-gold/50 bg-gold/10 p-4 text-sm">
          Este rascunho veio do Radar e nasce <strong>despublicado</strong>. Confira preço e foto no
          anúncio real, cole <strong>o seu link de afiliado</strong> e só então marque “Publicado no
          site”. Sem o seu link, a comissão não cai para você.
        </p>
      )}
      <ProductForm initial={null} prefill={search} />
    </main>
  )
}
