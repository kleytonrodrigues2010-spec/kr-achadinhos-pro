import { createFileRoute, Link } from '@tanstack/react-router'
import { ExternalLink, Pencil, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { LinkStatusBadge } from '@/components/link-status-badge'
import { PlatformBadge } from '@/components/platform-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getCategory, platforms } from '@/data/fixtures'
import { formatBRL, normalize } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { PlatformId } from '@/lib/types'
import { listAdminProducts } from '@/lib/data'

export const Route = createFileRoute('/admin/produtos/')({
  validateSearch: (s: Record<string, unknown>): { salvo?: string } => ({
    salvo: typeof s.salvo === 'string' ? s.salvo.slice(0, 120) : undefined,
  }),
  loader: () => listAdminProducts(),
  component: AdminProducts,
})

function AdminProducts() {
  const products = Route.useLoaderData()
  const { salvo } = Route.useSearch()
  const [q, setQ] = useState('')
  const [platform, setPlatform] = useState<PlatformId | null>(null)
  const list = useMemo(
    () =>
      products.filter(
        (p) => (!platform || p.platform === platform) && (!q || normalize(p.name).includes(normalize(q))),
      ),
    [products, platform, q],
  )

  return (
    <main className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Produtos e links de afiliado</h1>
          <p className="text-muted-foreground">{products.length} produtos cadastrados</p>
        </div>
        <Button asChild>
          <Link to="/admin/produtos/novo" search={{}}><Plus /> Cadastrar produto</Link>
        </Button>
      </header>

      <div className="flex flex-wrap items-center gap-2">
        <Input
          type="search"
          placeholder="Buscar pelo nome…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-xs"
          aria-label="Buscar produto"
        />
        {[null, ...platforms.map((p) => p.id)].map((id) => (
          <button
            key={id ?? 'todas'}
            type="button"
            aria-pressed={platform === id}
            onClick={() => setPlatform(id)}
            className={cn(
              'rounded-full border px-3 py-1.5 text-sm font-medium',
              platform === id ? 'border-neon bg-neon text-navy' : 'bg-card text-muted-foreground hover:text-foreground',
            )}
          >
            {id ? platforms.find((p) => p.id === id)?.label : 'Todas'}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
          {products.length === 0
            ? 'Nenhum produto real cadastrado ainda. Os produtos demonstrativos do site não aparecem aqui.'
            : 'Nenhum produto encontrado com esses filtros.'}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border bg-card">
          <table className="w-full min-w-[46rem] text-sm">
            <thead className="border-b text-left text-xs tracking-wider text-muted-foreground uppercase">
              <tr>
                <th className="px-4 py-3 font-semibold">Produto</th>
                <th className="px-4 py-3 font-semibold">Plataforma</th>
                <th className="px-4 py-3 font-semibold">Preço</th>
                <th className="px-4 py-3 font-semibold">Link</th>
                <th className="px-4 py-3 font-semibold">Situação</th>
                <th className="px-4 py-3"><span className="sr-only">Ações</span></th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {list.map((p) => (
                <tr key={p.id} className={cn(salvo === p.id && 'bg-neon/5')}>
                  <td className="px-4 py-3">
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {getCategory(p.category)?.label}
                      {p.compareGroup && <> · comparação: <code>{p.compareGroup}</code></>}
                    </p>
                  </td>
                  <td className="px-4 py-3"><PlatformBadge platform={p.platform} /></td>
                  <td className="px-4 py-3 font-semibold whitespace-nowrap">{formatBRL(p.priceCents)}</td>
                  <td className="px-4 py-3"><LinkStatusBadge product={p} /></td>
                  <td className="px-4 py-3 text-xs">
                    {p.published ? 'Publicado' : 'Rascunho'}
                    {p.featured && ' · Destaque'}
                    {p.dealOfDay && ' · Oferta do dia'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      {p.published && (
                        <Button asChild variant="ghost" size="icon-sm" aria-label={`Ver ${p.name} no site`} title="Ver no site">
                          <Link to="/produto/$id" params={{ id: p.id }}><ExternalLink /></Link>
                        </Button>
                      )}
                      <Button asChild variant="outline" size="sm">
                        <Link to="/admin/produtos/$id" params={{ id: p.id }}><Pencil /> Editar</Link>
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  )
}
