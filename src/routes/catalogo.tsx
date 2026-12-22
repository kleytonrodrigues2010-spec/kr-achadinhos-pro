import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Search, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AffiliateDisclosure, DemoNotice } from '@/components/demo-notice'
import { ProductGrid } from '@/components/product-card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PlatformMark } from '@/components/platform-badge'
import { categories, platforms, priceRanges } from '@/data/fixtures'
import { getCatalog } from '@/lib/data'
import { filterProducts, type ProductFilters, type SortId } from '@/lib/search'
import { pageHead } from '@/lib/seo'
import { cn } from '@/lib/utils'
import type { CategoryId, PlatformId, PriceRangeId } from '@/lib/types'

const sortOptions: { id: SortId; label: string }[] = [
  { id: 'relevancia', label: 'Mais relevantes' },
  { id: 'menor-preco', label: 'Menor preço' },
  { id: 'maior-preco', label: 'Maior preço' },
]

function pick<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T | undefined {
  return typeof value === 'string' &&
    (allowed as readonly string[]).includes(value)
    ? (value as T)
    : undefined
}

export const Route = createFileRoute('/catalogo')({
  validateSearch: (search: Record<string, unknown>): ProductFilters => ({
    q:
      typeof search.q === 'string' && search.q.trim()
        ? search.q.slice(0, 80)
        : undefined,
    plataforma: pick<PlatformId>(
      search.plataforma,
      platforms.map((p) => p.id),
    ),
    categoria: pick<CategoryId>(
      search.categoria,
      categories.map((c) => c.id),
    ),
    preco: pick<PriceRangeId>(
      search.preco,
      priceRanges.map((r) => r.id),
    ),
    ordem: pick<SortId>(
      search.ordem,
      sortOptions.map((s) => s.id),
    ),
  }),
  head: () =>
    pageHead({
      title: 'Catálogo de produtos',
      description:
        'Pesquise achadinhos da Shopee, do Mercado Livre e do TikTok Shop por categoria, plataforma e faixa de preço.',
      path: '/catalogo',
    }),
  loader: () => getCatalog(),
  component: Catalogo,
})

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none',
        active
          ? 'border-neon bg-neon text-navy'
          : 'bg-card text-muted-foreground hover:border-neon/60 hover:text-foreground',
      )}
    >
      {children}
    </button>
  )
}

function Catalogo() {
  const { products } = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = useNavigate({ from: '/catalogo' })
  const q = search.q ?? ''
  const [showFilters, setShowFilters] = useState(false)

  // A URL é a fonte única da consulta, inclusive para a busca do cabeçalho.
  const setQ = (value: string) =>
    void navigate({
      search: (prev) => ({ ...prev, q: value.slice(0, 80) || undefined }),
      replace: true,
    })

  const results = useMemo(
    () => filterProducts(products, search),
    [products, search],
  )

  const set = (patch: Partial<ProductFilters>) =>
    void navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true })

  const activeCount = [
    search.plataforma,
    search.categoria,
    search.preco,
  ].filter(Boolean).length
  const hasAny = activeCount > 0 || !!search.q

  const categoryLabel = categories.find((c) => c.id === search.categoria)?.label

  return (
    <main className="mx-auto max-w-content px-4 py-10 sm:px-6">
      <header className="mb-6">
        <h1 className="text-3xl font-extrabold sm:text-4xl">
          {categoryLabel
            ? `Catálogo: ${categoryLabel}`
            : 'Catálogo de produtos'}
        </h1>
        <p className="mt-2 text-muted-foreground">
          Pesquise por nome, característica ou uso — a busca entende sinônimos e
          ignora acentos.
        </p>
      </header>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Pesquisar no catálogo</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ex.: fone sem fio, airfryer, suporte para carro…"
            className="h-12 rounded-xl pl-11 text-base"
          />
        </label>
        <div className="flex gap-3">
          <Select
            value={search.ordem ?? 'relevancia'}
            onValueChange={(v) =>
              set({ ordem: v === 'relevancia' ? undefined : (v as SortId) })
            }
          >
            <SelectTrigger
              className="h-12! w-full rounded-xl sm:w-48"
              aria-label="Ordenar por"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((o) => (
                <SelectItem key={o.id} value={o.id}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            className="h-12 rounded-xl lg:hidden"
            onClick={() => setShowFilters((s) => !s)}
            aria-expanded={showFilters}
            aria-controls="filtros"
          >
            <SlidersHorizontal />
            Filtros{activeCount > 0 && ` (${activeCount})`}
          </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[15rem_1fr]">
        <aside
          id="filtros"
          aria-label="Filtros"
          className={cn('space-y-6 lg:block', showFilters ? 'block' : 'hidden')}
        >
          <FilterGroup title="Plataforma">
            <Chip
              active={!search.plataforma}
              onClick={() => set({ plataforma: undefined })}
            >
              Todas
            </Chip>
            {platforms.map((p) => (
              <Chip
                key={p.id}
                active={search.plataforma === p.id}
                onClick={() =>
                  set({
                    plataforma: search.plataforma === p.id ? undefined : p.id,
                  })
                }
              >
                <span className="inline-flex items-center gap-1.5">
                  <PlatformMark platform={p.id} className="size-4" />
                  {p.label}
                </span>
              </Chip>
            ))}
          </FilterGroup>
          <FilterGroup title="Categoria">
            <Chip
              active={!search.categoria}
              onClick={() => set({ categoria: undefined })}
            >
              Todas
            </Chip>
            {categories.map((c) => (
              <Chip
                key={c.id}
                active={search.categoria === c.id}
                onClick={() =>
                  set({
                    categoria: search.categoria === c.id ? undefined : c.id,
                  })
                }
              >
                {c.label}
              </Chip>
            ))}
          </FilterGroup>
          <FilterGroup title="Preço">
            <Chip
              active={!search.preco}
              onClick={() => set({ preco: undefined })}
            >
              Qualquer
            </Chip>
            {priceRanges.map((r) => (
              <Chip
                key={r.id}
                active={search.preco === r.id}
                onClick={() =>
                  set({ preco: search.preco === r.id ? undefined : r.id })
                }
              >
                {r.label}
              </Chip>
            ))}
          </FilterGroup>
          {hasAny && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                void navigate({ search: {}, replace: true })
              }}
            >
              <X /> Limpar filtros
            </Button>
          )}
        </aside>

        <section aria-live="polite" aria-label="Resultados">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">{results.length}</strong>{' '}
              {results.length === 1
                ? 'produto encontrado'
                : 'produtos encontrados'}
              {search.q && <> para “{search.q}”</>}
            </p>
          </div>
          {results.length > 0 ? (
            <ProductGrid products={results} />
          ) : (
            <div className="grid place-items-center rounded-2xl border border-dashed px-6 py-16 text-center">
              <SearchX
                className="mb-3 size-10 text-muted-foreground"
                aria-hidden
              />
              <h2 className="text-lg font-semibold">
                Nenhum produto encontrado
              </h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Tente outras palavras ou remova algum filtro.
              </p>
              <Button
                className="mt-4"
                variant="outline"
                onClick={() => {
                  void navigate({ search: {}, replace: true })
                }}
              >
                Ver todos os produtos
              </Button>
            </div>
          )}
          {results.some((p) => p.isDemo) && <DemoNotice className="mt-8" />}
          <AffiliateDisclosure className="mt-4" />
        </section>
      </div>
    </main>
  )
}

function FilterGroup({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <fieldset>
      <legend className="mb-2.5 text-xs font-bold tracking-wider text-muted-foreground uppercase">
        {title}
      </legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}
