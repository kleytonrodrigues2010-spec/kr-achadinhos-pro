import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, CalendarDays } from 'lucide-react'
import { campaignArtLoaders } from '@/assets/campaign-art'
import {
  CAMPAIGNS,
  INSTITUTIONAL_BANNER,
  campaignMatchesProduct,
  campaignProductCount,
  getActiveCampaign,
  getNextCampaign,
  type Campaign,
} from '@/data/campaigns'
import type { CategoryId, Product } from '@/lib/types'

/**
 * Para onde o botão da campanha leva: filtro do catálogo com produtos
 * relacionados quando houver; senão, a página de ofertas.
 */
function campaignTarget(campaign: Campaign, products: Product[]) {
  if (campaignProductCount(campaign, products) === 0) return { to: '/ofertas' as const, search: undefined }
  for (const category of campaign.categories) {
    if (products.some((p) => p.category === category && campaignMatchesProduct(campaign, p))) {
      return { to: '/catalogo' as const, search: { categoria: category as CategoryId } }
    }
  }
  if (campaign.keywords.length) {
    return { to: '/catalogo' as const, search: { q: campaign.keywords[0] } }
  }
  return { to: '/ofertas' as const, search: undefined }
}

function useCampaignArt(id: string) {
  const [art, setArt] = useState<string | null>(null)
  useEffect(() => {
    let alive = true
    const loader = campaignArtLoaders[id]
    if (loader) {
      loader()
        .then((m) => {
          if (alive) setArt(m.default)
        })
        .catch(() => {})
    }
    return () => {
      alive = false
    }
  }, [id])
  return art
}

/** Banner hero sazonal: mostra a campanha ativa na data, ou o banner 365. */
export function SeasonalBanner({ products, now }: { products: Product[]; now?: Date }) {
  const date = now ?? new Date()
  const campaign = getActiveCampaign(date)
  const next = getNextCampaign(date)
  const banner = campaign
    ? {
        id: campaign.id,
        emoji: campaign.emoji,
        badge: `Campanha do momento • ${campaign.name}`,
        title: campaign.title,
        subtitle: campaign.subtitle,
        ctaLabel: campaign.ctaLabel,
        gradient: campaign.gradient,
      }
    : {
        id: INSTITUTIONAL_BANNER.id,
        emoji: INSTITUTIONAL_BANNER.emoji,
        badge: 'Promoções o ano inteiro',
        title: INSTITUTIONAL_BANNER.title,
        subtitle: INSTITUTIONAL_BANNER.subtitle,
        ctaLabel: INSTITUTIONAL_BANNER.ctaLabel,
        gradient: INSTITUTIONAL_BANNER.gradient,
      }
  const art = useCampaignArt(banner.id)
  const target = campaign
    ? campaignTarget(campaign, products)
    : ({ to: '/ofertas', search: undefined } as const)
  const related = campaign ? campaignProductCount(campaign, products) : 0

  return (
    <section
      aria-label={campaign ? `Campanha atual: ${campaign.name}` : 'KR Ofertas 365'}
      className="relative overflow-hidden rounded-3xl border border-gold/30 bg-navy text-white shadow-hero ring-1 ring-white/10"
    >
      {/* Arte da campanha (fundo) + gradiente de leitura */}
      <div className={`absolute inset-0 bg-gradient-to-br ${banner.gradient}`} aria-hidden />
      {/* Brilho dourado sutil no canto da arte */}
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_85%_0%,rgb(250_204_21/0.16),transparent_70%)]"
        aria-hidden
      />
      {art && (
        <img
          src={art}
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover object-[70%_center]"
          loading="lazy"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-[#050914] via-[#050914]/78 to-transparent" aria-hidden />
      {/* Linha dourada de acabamento na base do banner */}
      <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-gold/70 via-gold/25 to-transparent" aria-hidden />
      <div className="relative flex max-w-2xl flex-col justify-center p-6 sm:min-h-[21rem] sm:p-10 lg:p-12">
        <p className="inline-flex items-center gap-2 self-start rounded-full border border-gold/60 bg-black/45 px-3.5 py-1.5 text-xs font-bold tracking-widest text-gold uppercase shadow-lg backdrop-blur">
          <span aria-hidden>{banner.emoji}</span> {banner.badge}
        </p>
        <h2 className="font-display mt-4 text-4xl leading-[1.02] font-extrabold drop-shadow-[0_2px_16px_rgb(0_0_0/0.55)] sm:text-6xl">
          {banner.title}
        </h2>
        <p className="mt-3 max-w-xl text-base text-slate-200 sm:text-lg">{banner.subtitle}</p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          {target.to === '/catalogo' ? (
            <Link
              to="/catalogo"
              search={target.search}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-200 via-gold to-amber-400 px-6 py-3.5 font-display text-base font-extrabold text-gold-foreground shadow-xl transition-all duration-200 outline-none hover:scale-[1.03] hover:shadow-gold-lg hover:brightness-105 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:scale-100"
            >
              {banner.ctaLabel} <ArrowRight className="size-4" aria-hidden />
            </Link>
          ) : (
            <Link
              to="/ofertas"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-200 via-gold to-amber-400 px-6 py-3.5 font-display text-base font-extrabold text-gold-foreground shadow-xl transition-all duration-200 outline-none hover:scale-[1.03] hover:shadow-gold-lg hover:brightness-105 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:scale-100"
            >
              {banner.ctaLabel} <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
          {campaign && related > 0 && (
            <span className="text-sm font-semibold text-slate-200">
              {related} {related === 1 ? 'achadinho relacionado' : 'achadinhos relacionados'} no catálogo
            </span>
          )}
          {!campaign && next && (
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-200">
              <CalendarDays className="size-4 text-neon" aria-hidden />
              Próxima campanha: {next.campaign.name} ({next.campaign.monthsLabel})
            </span>
          )}
        </div>
      </div>
    </section>
  )
}

/** Faixa "Calendário de Promoções 365" com os cards das campanhas do ano. */
export function CampaignCalendar({ products, now }: { products: Product[]; now?: Date }) {
  const date = now ?? new Date()
  const active = getActiveCampaign(date)
  return (
    <section aria-labelledby="calendario-365">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 id="calendario-365" className="font-display text-2xl font-extrabold sm:text-3xl">
            📅 Calendário de Promoções <span className="text-gold">365</span>
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Cada data especial do ano ganha um banner e ofertas próprias aqui na loja.
          </p>
        </div>
      </div>
      <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <ul className="flex min-w-max gap-3">
          {CAMPAIGNS.map((c) => {
            const isActive = active?.id === c.id
            const target = campaignTarget(c, products)
            const card = (
              <>
                <span className="text-3xl" aria-hidden>
                  {c.emoji}
                </span>
                <span className="font-display mt-2 block leading-tight font-extrabold text-white">
                  {c.name}
                </span>
                <span className="mt-1 block text-xs font-semibold text-white/85">
                  🗓️ {c.monthsLabel}
                </span>
                {isActive && (
                  <span className="absolute top-2 right-2 rounded-full bg-gold px-2 py-0.5 text-[0.6rem] font-extrabold tracking-wider text-gold-foreground uppercase">
                    Agora
                  </span>
                )}
              </>
            )
            const classes = `relative block w-36 shrink-0 rounded-2xl bg-gradient-to-br ${c.gradient} p-4 shadow-lg transition-all duration-200 outline-none hover:-translate-y-0.5 hover:scale-[1.03] hover:shadow-lift focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100 ${
              isActive ? 'ring-3 ring-gold' : 'ring-1 ring-white/15'
            }`
            return (
              <li key={c.id}>
                {target.to === '/catalogo' ? (
                  <Link to="/catalogo" search={target.search} className={classes} aria-label={`${c.name} (${c.monthsLabel})${isActive ? ' — campanha atual' : ''}`}>
                    {card}
                  </Link>
                ) : (
                  <Link to="/ofertas" className={classes} aria-label={`${c.name} (${c.monthsLabel})${isActive ? ' — campanha atual' : ''}`}>
                    {card}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
