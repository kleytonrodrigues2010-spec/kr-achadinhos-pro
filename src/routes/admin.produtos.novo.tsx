import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'
import { ProductForm } from '@/components/admin/product-form'

export const Route = createFileRoute('/admin/produtos/novo')({
  component: NewProduct,
})

function NewProduct() {
  return (
    <main>
      <Link to="/admin/produtos" search={{}} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" aria-hidden /> Produtos
      </Link>
      <h1 className="mb-6 text-3xl font-extrabold">Cadastrar produto</h1>
      <ProductForm initial={null} />
    </main>
  )
}
