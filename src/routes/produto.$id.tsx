import { createFileRoute, Link, notFound } from '@tanstack/react-router'
import { CheckCircle2, ChevronLeft, Clapperboard, Link2, Sparkles, Zap } from 'lucide-react'
import { toast } from 'sonner'
import { AffiliateButton } from '@/components/affiliate-button'
import { AffiliateDisclosure, DemoBadge } from '@/components/demo-notice'
import { PriceComparisonTable } from '@/components/price-comparison'
import { FavoriteButton } from '@/components/favorite-button'
import { PlatformBadge } from '@/components/platform-badge'
import { ProductGrid } from '@/components/product-card'
import { ProductVisual } from '@/components/product-visual'
import { ShareWhatsAppButton } from '@/components/share-whatsapp-button'
import { Button } from '@/components/ui/button'
import { getCategory, getPlatform, onPlatform } from '@/data/fixtures'
import { comparisonFor } from '@/lib/compare'
import { formatBRL } from '@/lib/format'
import { pageHead } from '@/lib/seo'
import { SITE_URL } from '@/lib/share'
import { getCatalog, getCatalogProduct } from '@/lib/data'

export const Route = createFileRoute('/produto/$id')({
  loader: async ({ params }) => {
    const [product, catalog] = await Promise.all([
      getCatalogProduct({ data: { id: params.id } }),
      getCatalog(),
    ])
    if (!product) throw notFound()
    return { product, products: catalog.products }
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {}
    const p = loaderData.product
    const head = pageHead({
      title: p.name,
      description: p.description,
      path: `/produto/${p.id}`,
      // produtos demonstrativos não devem ser indexados por buscadores
      noindex: p.isDemo,
    })
    if (p.isDemo) return head
    return {
      ...head,
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: p.name,
            description: p.description,
            category: getCategory(p.category)?.label,
            url: `${SITE_URL}/produto/${p.id}`,
            ...(p.imageUrl
              ? { image: p.imageUrl.startsWith('/') ? `${SITE_URL}${p.imageUrl}` : p.imageUrl }
              : {}),
            offers: {
              '@type': 'Offer',
              priceCurrency: 'BRL',
              price: (p.priceCents / 100).toFixed(2),
              seller: { '@type': 'Organization', name: getPlatform(p.platform)?.label },
            },
          }),
        },
      ],
    }
  },
  component: ProductPage,
})

function ProductPage() {
  const { product, products } = Route.useLoaderData()
  const category = getCategory(product.category)
  const comparison = comparisonFor(product, products)
  const related = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .concat(products.filter((p) => p.category !== product.category && p.featured))
    .slice(0, 4)

  return (
    <main className="mx-auto max-w-content px-4 py-8 sm:px-6">
      <nav aria-label="Trilha" className="mb-6 flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
        <Link to="/catalogo" search={{}} className="inline-flex items-center gap-1 hover:text-foreground">
          <ChevronLeft className="size-4" aria-hidden /> Catálogo
        </Link>
        <span aria-hidden>/</span>
        <Link to="/catalogo" search={{ categoria: product.category }} className="hover:text-foreground">
          {category?.label}
        </Link>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="overflow-hidden rounded-3xl border shadow-card">
          <ProductVisual product={product} width={900} priority />
        </div>

        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <PlatformBadge platform={product.platform} />
            {product.dealOfDay && (
              <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-gold-foreground">
                <Zap className="size-3 fill-current" aria-hidden /> Oferta do dia
              </span>
            )}
            {product.isDemo && <DemoBadge />}
          </div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">{product.name}</h1>

          <div className="relative overflow-hidden rounded-3xl border bg-card p-5 shadow-card sm:p-6">
            <div
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-neon via-gold to-neon opacity-80"
              aria-hidden
            />
            <p className="text-[0.65rem] font-bold tracking-widest text-muted-foreground uppercase">
              Por apenas
            </p>
            <p className="font-display mt-1 text-5xl font-extrabold tracking-tight">
              {formatBRL(product.priceCents)}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {product.isDemo
                ? 'Valor ilustrativo de um produto demonstrativo.'
                : `Preço informado no cadastro em ${new Date(product.updatedAt).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}. Confirme o valor final ${onPlatform(product.platform)}.`}
            </p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <AffiliateButton product={product} size="lg" className="font-bold shadow-neon sm:flex-1" />
              <div className="flex gap-3">
                <FavoriteButton product={product} withLabel className="h-10 flex-1" />
                <ShareWhatsAppButton product={product} withLabel className="h-10 flex-1" />
                <Button
                  variant="outline"
                  size="icon-lg"
                  aria-label="Copiar link da página"
                  title="Copiar link da página"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(window.location.href)
                      toast.success('Link copiado')
                    } catch {
                      toast.error('Não foi possível copiar o link')
                    }
                  }}
                >
                  <Link2 />
                </Button>
              </div>
            </div>
            {product.isDemo ? (
              <p className="mt-3 text-xs text-muted-foreground">
                O botão da loja será ativado quando um link de afiliado real for cadastrado.
              </p>
            ) : (
              <p className="mt-3 text-xs text-muted-foreground">
                Você conclui a compra e o pagamento {onPlatform(product.platform)}, no site ou app oficial.
              </p>
            )}
          </div>

          <div>
            <h2 className="mb-2 text-lg font-bold">Descrição</h2>
            <p className="text-muted-foreground">{product.description}</p>
          </div>

          <div>
            <h2 className="mb-2 text-lg font-bold">Destaques</h2>
            <ul className="space-y-2">
              {product.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-highlight" aria-hidden /> {h}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button asChild variant="secondary">
              <Link to="/gerador" search={{ produto: product.id }}>
                <Sparkles /> Gerar texto de divulgação
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/roteiros" search={{ produto: product.id }}>
                <Clapperboard /> Roteiro para vídeo curto
              </Link>
            </Button>
          </div>

          <AffiliateDisclosure />
        </div>
      </div>

      {comparison && (
        <section aria-labelledby="comparador" className="mt-12">
          <h2 id="comparador" className="mb-2 text-2xl font-extrabold">Compare entre as plataformas</h2>
          <div aria-hidden className="mb-3 h-[5px] w-20 rounded-full bg-gradient-to-r from-neon via-neon/70 to-gold shadow-[0_0_14px_rgb(34_211_238/0.45)]" />
          <p className="mb-5 text-sm text-muted-foreground">
            Preços informados no cadastro de cada oferta. Confirme sempre o valor final na loja.
          </p>
          <PriceComparisonTable comparison={comparison} currentId={product.id} />
        </section>
      )}

      {related.length > 0 && (
        <section aria-labelledby="relacionados" className="mt-16">
          <h2 id="relacionados" className="text-2xl font-extrabold">Você também pode gostar</h2>
          <div aria-hidden className="mt-3 mb-5 h-[5px] w-20 rounded-full bg-gradient-to-r from-neon via-neon/70 to-gold shadow-[0_0_14px_rgb(34_211_238/0.45)]" />
          <ProductGrid products={related} />
        </section>
      )}
    </main>
  )
}
