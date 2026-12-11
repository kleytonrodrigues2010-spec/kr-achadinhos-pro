import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'
import { ProductForm } from '@/components/admin/product-form'
import { getAdminProduct } from '@/lib/data'

export const Route = createFileRoute('/admin/produtos/$id')({
  loader: async ({ params }) => {
    const product = await getAdminProduct({ data: { id: params.id } })
    if (!product) throw notFound()
    return product
  },
  component: EditProduct,
})

function EditProduct() {
  const product = Route.useLoaderData()
  return (
    <main>
      <Link to="/admin/produtos" search={{}} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" aria-hidden /> Produtos
      </Link>
      <h1 className="mb-6 text-3xl font-extrabold">Editar produto</h1>
      {/* key força recriar o formulário ao trocar de produto */}
      <ProductForm key={product.id + product.updatedAt} initial={product} />
    </main>
  )
}
