import { createFileRoute, Link } from '@tanstack/react-router'
import { Scale } from 'lucide-react'
import { AffiliateDisclosure } from '@/components/demo-notice'
import { PlatformMark } from '@/components/platform-badge'
import { PriceComparisonTable } from '@/components/price-comparison'
import { Button } from '@/components/ui/button'
import { getCategory, platforms } from '@/data/fixtures'
import { buildComparisons } from '@/lib/compare'
import { formatBRL } from '@/lib/format'
import { pageHead } from '@/lib/seo'
import { getCatalog } from '@/lib/data'

export const Route = createFileRoute('/comparador')({
  head: () =>
    pageHead({
      title: 'Comparador de preços',
      description:
        'Compare o preço do mesmo produto na Shopee, no Mercado Livre e no TikTok Shop, com valores informados no cadastro.',
      path: '/comparador',
    }),
  loader: () => getCatalog(),
  component: Comparador,
})

function Comparador() {
  const { products } = Route.useLoaderData()
  const comparisons = buildComparisons(products)

  return (
    <main className="mx-auto max-w-content px-4 py-10 sm:px-6">
      <header className="mb-8 overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-10">
        <p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-neon">
          <Scale className="size-4" aria-hidden /> Comparador de preços
        </p>
        <h1 className="text-3xl font-extrabold sm:text-5xl">
          Mesmo produto, <span className="text-gold">três lojas</span>
        </h1>
        <p className="mt-3 max-w-2xl text-slate-300">
          Quando o mesmo produto está cadastrado em mais de uma plataforma, mostramos
          os preços lado a lado. Os valores são informados manualmente pela curadoria
          — nada é coletado automaticamente das lojas — e podem mudar a qualquer momento.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          {platforms.map((p) => (
            <span key={p.id} className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-sm">
              <PlatformMark platform={p.id} className="size-4" /> {p.label}
            </span>
          ))}
        </div>
      </header>

      {comparisons.length > 0 ? (
        <div className="space-y-10">
          {comparisons.map((c) => (
            <section key={c.group} aria-labelledby={`cmp-${c.group}`}>
              <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-highlight">{getCategory(c.cheapest.category)?.label}</p>
                  <h2 id={`cmp-${c.group}`} className="text-xl font-bold">{c.cheapest.name}</h2>
                </div>
                {c.spreadCents > 0 && (
                  <p className="text-sm text-muted-foreground">
                    Diferença entre as ofertas: <strong className="text-foreground">{formatBRL(c.spreadCents)}</strong>
                  </p>
                )}
              </div>
              <PriceComparisonTable comparison={c} />
            </section>
          ))}
        </div>
      ) : (
        <div className="grid place-items-center rounded-2xl border border-dashed px-6 py-16 text-center">
          <Scale className="mb-3 size-10 text-muted-foreground" aria-hidden />
          <h2 className="text-lg font-semibold">Ainda não há comparações disponíveis</h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            O comparador aparece quando o mesmo produto, com preço real, estiver
            cadastrado em pelo menos duas plataformas. Produtos demonstrativos não
            entram na comparação.
          </p>
          <Button asChild className="mt-4">
            <Link to="/catalogo" search={{}}>Ver catálogo</Link>
          </Button>
        </div>
      )}

      <AffiliateDisclosure className="mt-10" />
    </main>
  )
}
