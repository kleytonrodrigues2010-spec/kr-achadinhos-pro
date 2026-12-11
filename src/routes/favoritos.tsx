import { createFileRoute, Link } from '@tanstack/react-router'
import { Heart, Trash2 } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { ProductGrid } from '@/components/product-card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useFavorites } from '@/hooks/use-favorites'
import { pageHead } from '@/lib/seo'
import { getCatalog } from '@/lib/data'

export const Route = createFileRoute('/favoritos')({
  head: () =>
    pageHead({
      title: 'Meus favoritos',
      description: 'Sua lista de achadinhos favoritos, salva neste navegador.',
      path: '/favoritos',
      noindex: true,
    }),
  loader: () => getCatalog(),
  component: Favoritos,
})

const noop = () => () => {}

function Favoritos() {
  const { products } = Route.useLoaderData()
  const { ids, clear } = useFavorites()
  const hydrated = useSyncExternalStore(noop, () => true, () => false)
  const list = products.filter((p) => ids.includes(p.id))

  return (
    <main className="mx-auto max-w-content px-4 py-10 sm:px-6">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">Meus favoritos</h1>
          <p className="mt-2 text-muted-foreground">
            Salvos apenas neste navegador — nenhum cadastro necessário.
          </p>
        </div>
        {list.length > 0 && (
          <Button variant="outline" onClick={clear}>
            <Trash2 /> Limpar lista
          </Button>
        )}
      </header>

      {!hydrated ? (
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="space-y-3 rounded-2xl border p-4">
              <Skeleton className="aspect-square w-full" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-7 w-1/2" />
            </div>
          ))}
        </div>
      ) : list.length > 0 ? (
        <ProductGrid products={list} />
      ) : (
        <div className="grid place-items-center rounded-2xl border border-dashed px-6 py-16 text-center">
          <Heart className="mb-3 size-10 text-muted-foreground" aria-hidden />
          <h2 className="text-lg font-semibold">Sua lista está vazia</h2>
          <p className="mt-1 max-w-sm text-sm text-muted-foreground">
            Toque no coração de qualquer produto para guardá-lo aqui.
          </p>
          <Button asChild className="mt-4">
            <Link to="/catalogo" search={{}}>Explorar catálogo</Link>
          </Button>
        </div>
      )}
    </main>
  )
}
