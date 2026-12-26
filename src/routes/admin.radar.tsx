import { createFileRoute, Link } from '@tanstack/react-router'
import { ExternalLink, FilePlus2, Radar, ShieldAlert } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PlatformMark } from '@/components/platform-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { categories, platforms } from '@/data/fixtures'
import { draftSearchParams, filterRadar, radarOpportunities, radarScore, storeSearchUrl } from '@/lib/radar'
import type { CategoryId, PlatformId } from '@/lib/types'

export const Route = createFileRoute('/admin/radar')({
  component: RadarPage,
})

function Stars({ value, label }: { value: number; label: string }) {
  return (
    <span aria-label={`${label}: ${value} de 5`} className="text-sm tracking-tight">
      {'●'.repeat(value)}
      <span className="text-muted-foreground/40">{'●'.repeat(5 - value)}</span>
    </span>
  )
}

function RadarPage() {
  const [platform, setPlatform] = useState<PlatformId | 'todas'>('todas')
  const [category, setCategory] = useState<CategoryId | 'todas'>('todas')
  const [query, setQuery] = useState('')
  const [custom, setCustom] = useState('')

  const list = useMemo(
    () => filterRadar(radarOpportunities, { platform, category, query }),
    [platform, category, query],
  )

  return (
    <main className="space-y-8">
      <header>
        <h1 className="inline-flex items-center gap-2 text-3xl font-extrabold">
          <Radar className="size-8 text-highlight" aria-hidden /> Radar de Promoções
        </h1>
        <p className="mt-1 max-w-3xl text-muted-foreground">
          Produtos rentáveis e mais procurados no <strong>TikTok Shop</strong>,{' '}
          <strong>Mercado Livre</strong> e <strong>Shopee</strong>. Toque em “Buscar na loja” para ver
          os anúncios reais, escolha um, gere <strong>o seu link de afiliado</strong> no painel da
          plataforma e toque em “Criar rascunho” para cadastrar no KR Achadinhos.
        </p>
      </header>

      <section className="flex items-start gap-3 rounded-2xl border border-gold/50 bg-gold/10 p-5 text-sm">
        <ShieldAlert className="mt-0.5 size-5 shrink-0 text-gold" aria-hidden />
        <div className="space-y-1">
          <p className="font-bold">Regra do radar: nada publica sem o seu link</p>
          <p className="text-muted-foreground">
            O radar sugere <strong>termos</strong> de busca — ele não inventa preço, foto nem comissão.
            A comissão só vale quando você confirma no seu painel de afiliado (Shopee: procure a maior{' '}
            <strong>Comissão Extra</strong> em Oferta de Loja; TikTok Shop: a comissão é do vendedor;
            Mercado Livre: confira a tabela da categoria no painel). O rascunho nasce{' '}
            <strong>despublicado</strong> e só vai ao ar com seu link, preço e foto confirmados.
          </p>
        </div>
      </section>

      <section aria-label="Filtros do radar" className="space-y-4 rounded-2xl border bg-card p-5">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Plataforma">
          <Button type="button" size="sm" variant={platform === 'todas' ? 'default' : 'outline'} onClick={() => setPlatform('todas')}>
            Todas as lojas
          </Button>
          {platforms.filter((p) => p.id !== 'amazon').map((p) => (
            <Button key={p.id} type="button" size="sm" variant={platform === p.id ? 'default' : 'outline'} onClick={() => setPlatform(p.id)}>
              <PlatformMark platform={p.id} className="size-4" /> {p.label}
            </Button>
          ))}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm font-medium">
            Categoria
            <select
              className="flex h-10 w-full rounded-md border bg-background px-3 text-sm"
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryId | 'todas')}
            >
              <option value="todas">Todas</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm font-medium">
            Filtrar termo
            <Input placeholder="ex.: escova, lençol, garrafa…" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="radar-custom">Buscar produto nas lojas (Amazon: busca manual)</label>
          <Input id="radar-custom" placeholder="Digite o produto, ex.: mini aspirador" value={custom} onChange={(e) => setCustom(e.target.value)} />
          <div className="flex flex-wrap gap-2">
            {platforms.map((p) => (
              <Button key={p.id} asChild size="sm" variant="outline" disabled={!custom.trim()}>
                <a href={storeSearchUrl(p.id, custom || 'ofertas')} target="_blank" rel="noopener noreferrer">
                  <PlatformMark platform={p.id} className="size-4" /> Buscar {p.prep} {p.label} <ExternalLink className="size-3.5" aria-hidden />
                </a>
              </Button>
            ))}
          </div>
        </div>
      </section>

      <section aria-label="Oportunidades do radar">
        <h2 className="mb-4 text-xl font-bold">
          {list.length} {list.length === 1 ? 'oportunidade' : 'oportunidades'} (melhor nota primeiro)
        </h2>
        {list.length === 0 ? (
          <p className="rounded-2xl border bg-card p-5 text-muted-foreground">
            Nada com esse filtro. Limpe a busca ou escolha outra loja/categoria.
          </p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {list.map((o) => (
              <li key={o.id} className="flex flex-col gap-3 rounded-2xl border bg-card p-5">
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-bold">
                    <PlatformMark platform={o.platform} className="size-6" />
                    {platforms.find((p) => p.id === o.platform)?.label}
                  </span>
                  <span className="rounded-full bg-highlight/15 px-2.5 py-1 text-sm font-extrabold text-highlight" aria-label={`Nota do radar ${radarScore(o)} de 100`}>
                    {radarScore(o)}/100
                  </span>
                </div>
                <h3 className="text-lg font-extrabold capitalize">{o.term}</h3>
                <p className="text-sm text-muted-foreground">{o.why}</p>
                <dl className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <dt className="text-muted-foreground">Procura</dt>
                    <dd><Stars value={o.demand} label="Procura" /></dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Potencial de ganho</dt>
                    <dd><Stars value={o.profit} label="Potencial de ganho" /></dd>
                  </div>
                </dl>
                <p className="text-xs text-muted-foreground">
                  {o.commissionReference ?? 'Comissão: confirmar no seu painel de afiliado antes de divulgar.'}
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                  <Button asChild size="sm" variant="outline">
                    <a href={storeSearchUrl(o.platform, o.term)} target="_blank" rel="noopener noreferrer">
                      Buscar na loja <ExternalLink className="size-3.5" aria-hidden />
                    </a>
                  </Button>
                  <Button asChild size="sm">
                    <Link to="/admin/produtos/novo" search={draftSearchParams(o)}>
                      <FilePlus2 className="size-4" aria-hidden /> Criar rascunho
                    </Link>
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
