import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Search, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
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

function pick<T extends string>(value: unknown, allowed: readonly T[]): T | undefined {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : undefined
}

export const Route = createFileRoute('/catalogo')({
  validateSearch: (search: Record<string, unknown>): ProductFilters => ({
    q: typeof search.q === 'string' && search.q.trim() ? search.q.slice(0, 80) : undefined,
    plataforma: pick<PlatformId>(search.plataforma, platforms.map((p) => p.id)),
    categoria: pick<CategoryId>(search.categoria, categories.map((c) => c.id)),
    preco: pick<PriceRangeId>(search.preco, priceRanges.map((r) => r.id)),
    ordem: pick<SortId>(search.ordem, sortOptions.map((s) => s.id)),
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
        'rounded-full border px-3.5 py-2 text-sm font-medium transition-all duration-200 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100',
        active
          ? 'border-neon bg-neon font-semibold text-navy shadow-neon-sm'
          : 'bg-card text-muted-foreground hover:-translate-y-px hover:border-neon/60 hover:text-foreground motion-reduce:hover:translate-y-0',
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
  const [q, setQ] = useState(search.q ?? '')
  const [showFilters, setShowFilters] = useState(false)

  // mantém o campo sincronizado quando a busca muda pela URL (ex.: busca do cabeçalho)
  useEffect(() => {
    setQ((prev) => ((prev.trim() || undefined) === search.q ? prev : (search.q ?? '')))
  }, [search.q])

  // atualiza a URL enquanto digita, com pequeno atraso
  useEffect(() => {
    const t = setTimeout(() => {
      const next = q.trim() || undefined
      if (next !== search.q) {
        void navigate({ search: (prev) => ({ ...prev, q: next }), replace: true })
      }
    }, 250)
    return () => clearTimeout(t)
  }, [q, search.q, navigate])

  const results = useMemo(() => filterProducts(products, search), [products, search])

  const set = (patch: Partial<ProductFilters>) =>
    void navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true })

  const activeCount = [search.plataforma, search.categoria, search.preco].filter(Boolean).length
  const hasAny = activeCount > 0 || !!search.q

  const categoryLabel = categories.find((c) => c.id === search.categoria)?.label

  return (
    <main className="mx-auto max-w-content px-4 py-10 sm:px-6 sm:py-12">
      <header className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-[2.6rem] sm:leading-tight">
          {categoryLabel ? `Catálogo: ${categoryLabel}` : 'Catálogo de produtos'}
        </h1>
        <div
          aria-hidden
          className="mt-3 h-[5px] w-20 rounded-full bg-gradient-to-r from-neon via-neon/70 to-gold shadow-[0_0_14px_rgb(34_211_238/0.45)]"
        />
        <p className="mt-3 max-w-2xl text-muted-foreground sm:text-lg">
          Pesquise por nome, característica ou uso — a busca entende sinônimos e
          ignora acentos.
        </p>
      </header>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Pesquisar no catálogo</span>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ex.: fone sem fio, airfryer, suporte para carro…"
            className="h-12 rounded-2xl pl-11 text-base shadow-card"
          />
        </label>
        <div className="flex gap-3">
          <Select value={search.ordem ?? 'relevancia'} onValueChange={(v) => set({ ordem: v === 'relevancia' ? undefined : (v as SortId) })}>
            <SelectTrigger className="h-12! w-full rounded-xl sm:w-48" aria-label="Ordenar por">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((o) => (
                <SelectItem key={o.id} value={o.id}>{o.label}</SelectItem>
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
            <Chip active={!search.plataforma} onClick={() => set({ plataforma: undefined })}>Todas</Chip>
            {platforms.map((p) => (
              <Chip key={p.id} active={search.plataforma === p.id} onClick={() => set({ plataforma: search.plataforma === p.id ? undefined : p.id })}>
                <span className="inline-flex items-center gap-1.5">
                  <PlatformMark platform={p.id} className="size-4" />
                  {p.label}
                </span>
              </Chip>
            ))}
          </FilterGroup>
          <FilterGroup title="Categoria">
            <Chip active={!search.categoria} onClick={() => set({ categoria: undefined })}>Todas</Chip>
            {categories.map((c) => (
              <Chip key={c.id} active={search.categoria === c.id} onClick={() => set({ categoria: search.categoria === c.id ? undefined : c.id })}>
                {c.label}
              </Chip>
            ))}
          </FilterGroup>
          <FilterGroup title="Preço">
            <Chip active={!search.preco} onClick={() => set({ preco: undefined })}>Qualquer</Chip>
            {priceRanges.map((r) => (
              <Chip key={r.id} active={search.preco === r.id} onClick={() => set({ preco: search.preco === r.id ? undefined : r.id })}>
                {r.label}
              </Chip>
            ))}
          </FilterGroup>
          {hasAny && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setQ('')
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
              {results.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
              {search.q && <> para “{search.q}”</>}
            </p>
          </div>
          {results.length > 0 ? (
            <ProductGrid products={results} />
          ) : (
            <div className="grid place-items-center rounded-2xl border border-dashed bg-card/60 px-6 py-16 text-center">
              <span className="mb-4 grid size-16 place-items-center rounded-full bg-navy text-neon">
                <SearchX className="size-8" aria-hidden />
              </span>
              <h2 className="text-lg font-semibold">Nenhum produto encontrado</h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Tente outras palavras ou remova algum filtro.
              </p>
              <Button
                className="mt-4"
                variant="outline"
                onClick={() => {
                  setQ('')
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

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="relative mb-2.5 pl-3 text-xs font-bold tracking-wider text-muted-foreground uppercase before:absolute before:top-1/2 before:left-0 before:h-3.5 before:w-1 before:-translate-y-1/2 before:rounded-full before:bg-gradient-to-b before:from-neon before:to-gold">{title}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  )
}
