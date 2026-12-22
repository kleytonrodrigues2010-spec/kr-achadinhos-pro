import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Tag,
} from 'lucide-react'
import {
  brasilDate,
  campaignsForYear,
  campaignState,
  campaignProducts,
} from '@/lib/campaigns'
import type { Product } from '@/lib/types'
import { ProductGrid } from '@/components/product-card'

export function CampaignShowcase({ products }: { products: Product[] }) {
  const today = brasilDate()
  const year = Number(today.slice(0, 4))
  const [viewYear, setViewYear] = useState(year)
  const calendar = campaignsForYear(viewYear)
  const defaultId =
    calendar.find((c) => campaignState(c, today) === 'active')?.id ??
    calendar.find((c) => campaignState(c, today) === 'upcoming')?.id ??
    calendar[0].id
  const [selected, setSelected] = useState(defaultId)
  const startIndex = calendar.findIndex((item) => item.id === defaultId)
  const orderedCalendar = [
    ...calendar.slice(startIndex),
    ...calendar.slice(0, startIndex),
  ]
  const c = calendar.find((x) => x.id === selected) ?? calendar[0]
  const state = campaignState(c, today)
  const matches = campaignProducts(products, c, today, new Date())
  const seasonalArt =
    c.id === 'natal'
      ? import.meta.env.BASE_URL + 'campaigns/natal.webp'
      : undefined
  const changeYear = (next: number) => {
    setViewYear(next)
    setSelected(
      campaignsForYear(next).find((x) => campaignState(x, today) === 'active')
        ?.id ?? 'escolar',
    )
  }
  return (
    <section
      id="calendario-365"
      aria-label="KR Ofertas 365"
      className="scroll-mt-24 bg-navy text-white"
    >
      <div className="mx-auto max-w-content px-4 py-6 sm:px-6 sm:py-10">
        <div className="relative overflow-hidden rounded-3xl border border-neon/40 bg-gradient-to-br from-[#06101f] via-[#0c253a] to-[#092c42] p-6 shadow-xl sm:p-10">
          <div className="relative grid gap-5 md:grid-cols-[1.2fr_1fr] md:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-gold px-3 py-1 text-xs font-bold text-navy">
                <CalendarDays className="size-4" /> KR OFERTAS 365
              </span>
              <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight sm:text-5xl">
                Ofertas para cada{' '}
                <span className="text-gold">momento do ano</span>
              </h2>
              <p className="mt-3 text-slate-200">{c.description}</p>
              <p className="mt-2 text-sm text-slate-300">
                Campanhas temáticas • Preço e disponibilidade sujeitos à
                confirmação.
              </p>
              <a
                href="#vitrine-campanha"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 font-bold text-navy"
              >
                Explorar achadinhos <ArrowRight className="size-5" />
              </a>
            </div>
            <div
              className="relative flex min-h-56 items-center justify-center overflow-hidden rounded-2xl border border-neon/35 p-5"
              style={{
                background: 'linear-gradient(135deg,' + c.color + ',#061422)',
              }}
            >
              {seasonalArt && (
                <img
                  src={seasonalArt}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              {seasonalArt && (
                <div className="absolute inset-0 bg-gradient-to-r from-[#061422]/95 via-[#061422]/50 to-transparent" />
              )}
              <div
                className={
                  'relative z-10 ' +
                  (seasonalArt ? 'mr-auto max-w-[60%]' : 'text-center')
                }
                aria-live="polite"
              >
                <span aria-hidden className="block text-5xl sm:text-7xl">
                  {c.emoji}
                </span>
                <p className="mt-3 text-2xl font-extrabold sm:text-3xl">
                  {c.title}
                </p>
                <p className="mt-2 text-sm text-white/90">
                  {state === 'active'
                    ? 'Campanha em destaque'
                    : state === 'upcoming'
                      ? 'Próxima temporada'
                      : 'Calendário de referência'}
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-7 flex items-center justify-between gap-2">
          <h2 className="text-xl font-extrabold sm:text-2xl">
            <CalendarDays className="mr-2 inline size-6 text-gold" /> Calendário{' '}
            <span className="text-gold">365</span>
          </h2>
          <div className="flex items-center gap-2">
            <button
              disabled={viewYear <= year}
              onClick={() => changeYear(viewYear - 1)}
              aria-label="Ano anterior"
              className="rounded-full border p-2 disabled:opacity-30"
            >
              <ChevronLeft className="size-4" />
            </button>
            <span className="font-bold">{viewYear}</span>
            <button
              disabled={viewYear >= year + 1}
              onClick={() => changeYear(viewYear + 1)}
              aria-label="Próximo ano"
              className="rounded-full border p-2 disabled:opacity-30"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>
        </div>
        <div className="mt-4 grid grid-flow-col auto-cols-[132px] gap-3 overflow-x-auto pb-3 sm:auto-cols-[150px]">
          {orderedCalendar.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={c.id === item.id}
              aria-label={item.title + ' — ' + item.period}
              onClick={() => setSelected(item.id)}
              style={{
                background:
                  'linear-gradient(155deg,' + item.color + ',#0a1425)',
              }}
              className={
                'min-h-36 rounded-xl border p-3 text-left text-white transition ' +
                (c.id === item.id
                  ? 'border-gold ring-2 ring-gold'
                  : 'border-white/20 hover:border-neon')
              }
            >
              <span aria-hidden className="block text-4xl">
                {item.emoji}
              </span>
              <span className="mt-2 block font-extrabold leading-tight">
                {item.title}
              </span>
              <span className="mt-1 block text-xs text-white/90">
                {item.period}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div
        id="vitrine-campanha"
        className="scroll-mt-24 bg-background text-foreground"
      >
        <div className="mx-auto max-w-content px-4 py-7 sm:px-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">
              <Tag className="mr-2 inline size-5 text-highlight" />
              {c.title} — seleção por categoria
            </h2>
            <Link
              to="/catalogo"
              search={
                c.categories.length === 1 ? { categoria: c.categories[0] } : {}
              }
              className="text-sm font-semibold text-highlight"
            >
              Ver catálogo completo
            </Link>
          </div>
          {matches.length > 0 ? (
            <ProductGrid products={matches} />
          ) : (
            <p className="rounded-xl border bg-card p-4 text-muted-foreground">
              Ainda não temos produtos com links cadastrados nesta seleção.
              Confira o catálogo enquanto novas ofertas são revisadas.
            </p>
          )}
          <p className="mt-3 text-xs text-muted-foreground">
            Publicidade: o KR pode receber comissão por compras feitas pelos
            links de afiliado. Confirme o preço na plataforma.
          </p>
        </div>
      </div>
    </section>
  )
}
