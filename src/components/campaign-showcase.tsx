import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Gift,
  Heart,
  LayoutGrid,
  ShieldCheck,
  Sparkles,
  Tag,
  Zap,
} from 'lucide-react'
import {
  brasilDate,
  campaignsForYear,
  campaignState,
  campaignProducts,
} from '@/lib/campaigns'
import type { Product } from '@/lib/types'
import { ProductGrid } from '@/components/product-card'

const core = [
  'escolar',
  'carnaval',
  'pascoa',
  'maes',
  'junina',
  'pais',
  'criancas',
  'halloween',
  'black',
  'natal',
]
type Rect = [number, number, number, number]
// Artwork from the approved KR brand design, isolated with CSS. Labels and controls are real HTML.
const cardArt: Record<string, Rect> = {
  escolar: [29, 646, 166, 101],
  carnaval: [209, 624, 148, 123],
  pascoa: [371, 626, 147, 121],
  maes: [531, 646, 146, 100],
  junina: [691, 646, 147, 102],
  pais: [851, 645, 147, 102],
  criancas: [1013, 644, 145, 104],
  halloween: [1173, 624, 150, 123],
  black: [1338, 645, 143, 101],
  natal: [1494, 625, 148, 123],
}
const asset = (name: string) => import.meta.env.BASE_URL + 'campaigns/' + name
function Art({
  rect,
  school = false,
  className = '',
}: {
  rect: Rect
  school?: boolean
  className?: string
}) {
  const [x, y, w, h] = rect
  return (
    <div
      aria-hidden
      className={'kr-art ' + className}
      style={{ aspectRatio: w + '/' + h }}
    >
      <img
        alt=""
        draggable={false}
        src={asset(school ? 'kr-school.webp' : 'kr-reference.webp')}
        style={{
          width: (1672 / w) * 100 + '%',
          left: (-x / w) * 100 + '%',
          top: 0,
          transform: 'translateY(' + (-y / 941) * 100 + '%)',
        }}
      />
    </div>
  )
}
export function CampaignShowcase({ products }: { products: Product[] }) {
  const today = brasilDate()
  const year = Number(today.slice(0, 4))
  const [viewYear, setViewYear] = useState(year)
  const calendar = campaignsForYear(viewYear)
  const active =
    calendar.find((c) => campaignState(c, today) === 'active')?.id ?? 'escolar'
  const [selected, setSelected] = useState(active)
  const [slide, setSlide] = useState('overview')
  const [all, setAll] = useState(false)
  const c = calendar.find((x) => x.id === selected) ?? calendar[0]
  const matches = campaignProducts(products, c, today, new Date())
  const slides = [
    'overview',
    ...core,
    ...calendar.filter((x) => !core.includes(x.id)).map((x) => x.id),
  ]
  const mainCards = core
    .map((id) => calendar.find((x) => x.id === id)!)
    .filter(Boolean)
  const select = (id: string) => {
    setSlide(id)
    if (id !== 'overview') setSelected(id)
  }
  const move = (d: number) =>
    select(slides[(slides.indexOf(slide) + d + slides.length) % slides.length])
  const changeYear = (next: number) => {
    setViewYear(next)
    const id =
      campaignsForYear(next).find((x) => campaignState(x, today) === 'active')
        ?.id ?? 'escolar'
    setSelected(id)
    setSlide(id)
  }
  return (
    <section
      id="calendario-365"
      aria-label="KR Ofertas 365"
      className="kr-market"
    >
      <div className="kr-banner">
        <div className="kr-banner-inner" aria-live="polite">
          {slide === 'overview' ? (
            <>
              <Art rect={[76, 146, 394, 350]} className="kr-mascot" />
              <div className="kr-hero-copy">
                <h1>
                  KR Ofertas <em>365 —</em>
                </h1>
                <h2>Economia o ano inteiro</h2>
                <p>
                  As melhores promoções, datas especiais e achadinhos
                  <br className="hidden sm:block" /> das principais plataformas
                  em um só lugar!
                </p>
                <a href="#vitrine-campanha" className="kr-cta">
                  Ver ofertas <ArrowRight />
                </a>
              </div>
              <Art rect={[1187, 145, 405, 350]} className="kr-cart" />
            </>
          ) : (
            <>
              <div className="kr-season-copy">
                <h1>
                  Ofertas para cada <em>momento do ano</em>
                </h1>
                <p>{c.description}</p>
                <p className="kr-season-note">
                  {campaignState(c, today) === 'active'
                    ? 'Campanha da época'
                    : 'Calendário de campanhas'}{' '}
                  · confira condições na loja.
                </p>
                <a href="#vitrine-campanha" className="kr-cta">
                  Explorar achadinhos <ArrowRight />
                </a>
              </div>
              {slide === 'escolar' ? (
                <Art
                  school
                  rect={[610, 148, 1040, 400]}
                  className="kr-school-hero"
                />
              ) : (
                <div
                  className="kr-season-hero"
                  style={{ backgroundColor: c.color }}
                >
                  {slide === 'natal' ? (
                    <img src={asset('natal.webp')} alt="" />
                  ) : cardArt[c.id] ? (
                    <Art rect={cardArt[c.id]} />
                  ) : (
                    <span className="kr-season-emoji">{c.emoji}</span>
                  )}
                  <strong>{c.title}</strong>
                </div>
              )}
            </>
          )}
        </div>
        <button
          type="button"
          className="kr-arrow kr-prev"
          onClick={() => move(-1)}
          aria-label="Banner anterior"
        >
          <ChevronLeft />
        </button>
        <button
          type="button"
          className="kr-arrow kr-next"
          onClick={() => move(1)}
          aria-label="Próximo banner"
        >
          <ChevronRight />
        </button>
        <div className="kr-dots" aria-label="Banners em destaque">
          {['overview', 'escolar', 'natal', 'virada'].map((id, i) => (
            <button
              key={id}
              type="button"
              aria-label={
                ['Ofertas 365', 'Volta às aulas', 'Natal', 'Réveillon'][i]
              }
              aria-pressed={slide === id}
              onClick={() => select(id)}
            />
          ))}
        </div>
      </div>
      <div className="kr-calendar">
        <div className="kr-calendar-heading">
          <h2>
            <CalendarDays /> Calendário de Promoções <em>365</em>
          </h2>
          <div className="kr-year">
            <button
              disabled={viewYear <= year}
              onClick={() => changeYear(viewYear - 1)}
              aria-label="Ano anterior"
            >
              <ChevronLeft />
            </button>
            <b>{viewYear}</b>
            <button
              disabled={viewYear >= year + 1}
              onClick={() => changeYear(viewYear + 1)}
              aria-label="Próximo ano"
            >
              <ChevronRight />
            </button>
          </div>
        </div>
        <div className="kr-season-cards">
          {(all
            ? [...mainCards, ...calendar.filter((x) => !core.includes(x.id))]
            : mainCards
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={slide === item.id}
              aria-label={item.title + ' — ' + item.period}
              onClick={() => select(item.id)}
              className="kr-season-card"
              style={{ '--season': item.color } as React.CSSProperties}
            >
              <span className="kr-card-title">{item.title}</span>
              {cardArt[item.id] ? (
                <Art rect={cardArt[item.id]} />
              ) : (
                <span className="kr-card-emoji">{item.emoji}</span>
              )}
              <span className="kr-card-period">
                <CalendarDays />
                {item.period}
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="kr-all-campaigns"
          onClick={() => setAll(!all)}
        >
          {all ? 'Mostrar principais campanhas' : 'Ver todas as 16 campanhas'}{' '}
          <ChevronRight className="size-3" />
        </button>
        <div className="kr-benefits">
          <Link to="/ofertas">
            <Zap />
            <span>
              <b>Ofertas do Dia</b>
              <small>Condições na plataforma</small>
            </span>
          </Link>
          <Link to="/comparador">
            <Tag />
            <span>
              <b>Comparador</b>
              <small>Compare preços cadastrados</small>
            </span>
          </Link>
          <Link to="/aviso-de-afiliados">
            <ShieldCheck />
            <span>
              <b>Compra nas plataformas</b>
              <small>Links de afiliado</small>
            </span>
          </Link>
          <Link to="/catalogo" search={{}}>
            <Gift />
            <span>
              <b>Achadinhos PRO</b>
              <small>Seleção KR</small>
            </span>
          </Link>
          <Link to="/favoritos">
            <Heart />
            <span>
              <b>Favoritos</b>
              <small>Salve seus achados</small>
            </span>
          </Link>
          <Link to="/catalogo" search={{}}>
            <LayoutGrid />
            <span>
              <b>Ofertas por categoria</b>
              <small>Tecnologia, casa, moda e +</small>
            </span>
          </Link>
        </div>
      </div>
      <div
        id="vitrine-campanha"
        className="scroll-mt-36 bg-background text-foreground"
      >
        <div className="mx-auto max-w-content px-4 py-7 sm:px-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold">
              <Sparkles className="mr-2 inline size-5 text-highlight" />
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
          {matches.length ? (
            <ProductGrid products={matches} />
          ) : (
            <p className="rounded-xl border bg-card p-4 text-muted-foreground">
              Ainda não temos produtos com links cadastrados nesta seleção.
              Confira o catálogo enquanto novas ofertas são revisadas.
            </p>
          )}
          <p className="mt-3 text-xs text-muted-foreground">
            Publicidade: o KR pode receber comissão por compras feitas pelos
            links de afiliado. Confirme preço e disponibilidade na plataforma.
          </p>
        </div>
      </div>
    </section>
  )
}
