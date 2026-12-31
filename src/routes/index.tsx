import { Link } from '@tanstack/react-router'
import { createFileRoute } from '@tanstack/react-router'
import {
  ArrowRight,
  BadgeCheck,
  CircleDollarSign,
  Clapperboard,
  Flame,
  Heart,
  MessageCircle,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Zap,
} from 'lucide-react'
import { categoryIcons } from '@/components/category-icon'
import { AffiliateDisclosure, DemoNotice } from '@/components/demo-notice'
import { PlatformMark } from '@/components/platform-badge'
import { ProductGrid } from '@/components/product-card'
import { CampaignCalendar, SeasonalBanner } from '@/components/seasonal-banner'
import { ShareSiteBar } from '@/components/share-site-bar'
import { WhatsAppCommunityCard } from '@/components/whatsapp-community'
import { HeaderSearch } from '@/components/site-header'
import { SectionHeading } from '@/components/section-heading'
import { Button } from '@/components/ui/button'
import { categories, platforms } from '@/data/fixtures'
import { buildComparisons } from '@/lib/compare'
import { pageHead, SITE_NAME } from '@/lib/seo'
import { getCatalog } from '@/lib/data'

export const Route = createFileRoute('/')({
  head: () =>
    pageHead({
      title: SITE_NAME,
      description:
        'Achadinhos selecionados da Shopee, do Mercado Livre e do TikTok Shop: ofertas em destaque, promoções do dia, comparador de preços, busca inteligente e filtros por categoria e preço.',
      path: '/',
    }),
  loader: () => getCatalog(),
  component: Home,
})

function Stat({
  label,
  value,
  tone,
}: {
  label: string
  value: number
  tone: 'neon' | 'gold'
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/5 p-4 transition-colors duration-200 hover:border-neon/40 hover:bg-white/[0.07]">
      <p
        className={
          tone === 'neon'
            ? 'font-display text-4xl font-extrabold text-neon'
            : 'font-display text-4xl font-extrabold text-gold'
        }
      >
        {value}
      </p>
      <p className="mt-1 text-xs text-slate-300">{label}</p>
    </div>
  )
}

function Home() {
  const { products } = Route.useLoaderData()
  const flagged = products.filter((p) => p.featured)
  // Sem destaque marcado no admin, mostra os reais (com foto primeiro)
  const featured = flagged.length
    ? flagged
    : [...products]
        .sort((a, b) => Number(!!b.imageUrl) - Number(!!a.imageUrl))
        .slice(0, 8)
  const deals = products.filter((p) => p.dealOfDay)
  const isDemoOnly = products.every((p) => p.isDemo)
  const comparisons = buildComparisons(products).length
  return (
    <main>
      {/* Hero / dashboard */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="bg-grid bg-grid-fade absolute inset-0" aria-hidden />
        <div
          className="absolute -top-40 -left-32 size-[28rem] rounded-full bg-neon/20 blur-3xl"
          aria-hidden
        />
        <div
          className="absolute -right-24 -bottom-40 size-[24rem] rounded-full bg-gold/15 blur-3xl"
          aria-hidden
        />
        <div className="relative mx-auto grid max-w-content gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-12">
          <div>
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-neon/40 bg-neon/10 px-3.5 py-1.5 text-xs font-semibold text-neon shadow-lg backdrop-blur">
              <Zap className="size-3.5 fill-gold text-gold" aria-hidden />
              Shopee + Mercado Livre + TikTok Shop em um só lugar
            </p>
            <h1 className="font-display text-[2.6rem] leading-[1.04] font-extrabold tracking-tight sm:text-6xl lg:text-[4.35rem]">
              Achadinhos <span className="text-gradient-neon">inteligentes</span>,
              <br className="hidden sm:block" /> economia{' '}
              <span className="text-gradient-gold">de verdade</span>.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300">
              Os melhores achadinhos da Shopee, do Mercado Livre e do TikTok
              Shop, selecionados a dedo — com busca inteligente e comparador de
              preços. A compra é feita sempre no site oficial da loja.
            </p>
            <div className="mt-7 max-w-lg rounded-full bg-white/[0.07] p-1.5 shadow-2xl ring-1 ring-white/15 backdrop-blur [&_input]:h-12 [&_input]:border-transparent [&_input]:bg-white/10 [&_input]:text-base [&_input]:text-white [&_input]:shadow-none [&_input]:placeholder:text-slate-400 [&_input]:focus-visible:ring-2 [&_input]:focus-visible:ring-neon">
              <HeaderSearch />
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="font-semibold transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <Link to="/catalogo" search={{}}>
                  Explorar catálogo <ArrowRight />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-gold/60 bg-transparent font-semibold text-gold transition-all duration-200 hover:-translate-y-0.5 hover:bg-gold hover:text-gold-foreground hover:shadow-gold motion-reduce:transition-none motion-reduce:hover:translate-y-0 dark:bg-transparent"
              >
                <Link to="/catalogo" search={{}}>
                  <Zap /> Ver achadinhos
                </Link>
              </Button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-hero backdrop-blur sm:p-6">
            <div
              className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-neon via-gold to-neon opacity-80"
              aria-hidden
            />
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                <span className="size-2 rounded-full bg-neon shadow-[0_0_10px_rgb(34_211_238/0.9)]" aria-hidden />
                Painel do catálogo
              </h2>
              {isDemoOnly && (
                <span className="rounded-full bg-gold/20 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-gold">
                  Demonstração
                </span>
              )}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Stat
                label="Produtos no catálogo"
                value={products.length}
                tone="neon"
              />
              <Stat label="Em destaque" value={featured.length} tone="gold" />
              <Stat label="Categorias" value={categories.length} tone="gold" />
              <Stat label="Plataformas" value={platforms.length} tone="neon" />
            </div>
            <ul
              aria-label="Produtos por plataforma"
              className="mt-3 grid grid-cols-3 gap-2"
            >
              {platforms.map((pl) => (
                <li key={pl.id}>
                  <Link
                    to="/catalogo"
                    search={{ plataforma: pl.id }}
                    className="flex flex-col items-center gap-1 rounded-xl border border-white/10 bg-white/5 px-2 py-3 text-center transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-neon/60 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-neon motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <PlatformMark platform={pl.id} className="size-7" />
                    <span className="font-display text-xl font-extrabold text-white">
                      {products.filter((p) => p.platform === pl.id).length}
                    </span>
                    <span className="text-[0.7rem] leading-tight text-slate-300">
                      {pl.label}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="mt-5 space-y-2.5 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                <Search className="size-4 text-neon" aria-hidden /> Busca com
                sinônimos e sem acentos
              </li>
              <li className="flex items-center gap-2">
                <Heart className="size-4 text-neon" aria-hidden /> Lista de
                favoritos no seu navegador
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="size-4 text-neon" aria-hidden />{' '}
                Compartilhamento direto no WhatsApp
              </li>
              <li className="flex items-center gap-2">
                <Scale className="size-4 text-neon" aria-hidden /> Comparador de
                preços{' '}
                {comparisons > 0
                  ? `(${comparisons} ${comparisons === 1 ? 'produto' : 'produtos'})`
                  : 'com dados reais'}
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="size-4 text-neon" aria-hidden /> Aviso
                transparente sobre comissões
              </li>
            </ul>
          </div>

          {/* Faixa de confiança */}
          <ul
            aria-label="Compromissos da loja"
            className="grid grid-cols-2 gap-x-4 gap-y-4 border-t border-white/10 pt-7 lg:col-span-2 lg:grid-cols-4"
          >
            {[
              { icon: BadgeCheck, text: 'Produtos verificados' },
              { icon: CircleDollarSign, text: 'Preços conferidos' },
              { icon: Store, text: 'Links oficiais das lojas' },
              { icon: ShieldCheck, text: 'Compra sempre no site oficial' },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold/40 bg-gold/10 text-gold">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span className="text-sm font-semibold text-slate-100">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mx-auto max-w-content space-y-16 px-4 pt-10 sm:space-y-20 sm:px-6">
        {/* Promoções sazonais logo no topo: campanha do momento + calendário 365 */}
        <SeasonalBanner products={products} />
        <CampaignCalendar products={products} />
        {/* Compartilhamento da loja */}
        <ShareSiteBar />
        {/* Comunidade pública da loja no WhatsApp */}
        <WhatsAppCommunityCard />

        {products.some((p) => p.isDemo) && <DemoNotice />}

        {/* Categorias */}
        <section aria-labelledby="categorias">
          <SectionHeading
            id="categorias"
            title="Categorias"
            subtitle="Encontre achadinhos por tipo de produto"
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {categories.map((c) => {
              const Icon = categoryIcons[c.id]
              const count = products.filter((p) => p.category === c.id).length; if (count === 0) return null
              return (
                <Link
                  key={c.id}
                  to="/catalogo"
                  search={{ categoria: c.id }}
                  className="group flex items-center gap-3 rounded-xl border bg-card p-4 shadow-card transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-neon/60 hover:shadow-lift focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-navy text-neon transition-transform duration-200 group-hover:scale-110 motion-reduce:transition-none">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{c.label}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {count} {count === 1 ? 'produto' : 'produtos'}
                    </span>
                  </span>
                </Link>
              )
            })}
          </div>
        </section>

        {/* Destaques */}
        <section aria-labelledby="destaques">
          <SectionHeading
            id="destaques"
            title="Ofertas em destaque"
            subtitle="Seleção da curadoria KR Achadinhos PRO"
            action={
              <Link
                to="/catalogo"
                search={{}}
                className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-highlight shadow-card transition-all duration-200 outline-none hover:-translate-y-px hover:border-neon/60 hover:text-foreground hover:shadow-lift focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                Ver catálogo completo
                <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
              </Link>
            }
          />
          <ProductGrid products={featured} />
        </section>

        {/* Promoções do dia — só aparece com produto real marcado no admin */}
        {deals.length > 0 && (
          <section
            aria-labelledby="ofertas-do-dia"
            className="rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/10 via-transparent to-neon/10 p-5 sm:p-8"
          >
            <SectionHeading
              id="ofertas-do-dia"
              title={
                <span className="inline-flex items-center gap-2">
                  <Flame className="size-6 fill-gold text-gold" aria-hidden />{' '}
                  Promoções do Dia
                </span>
              }
              subtitle="Os achadinhos escolhidos para hoje"
              action={
                <Link
                  to="/ofertas"
                  className="group inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-highlight shadow-card transition-all duration-200 outline-none hover:-translate-y-px hover:border-neon/60 hover:text-foreground hover:shadow-lift focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  Ver todas
                  <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
                </Link>
              }
            />
            <ProductGrid products={deals.slice(0, 8)} />
          </section>
        )}

        {/* Ferramentas */}
        <section
          aria-labelledby="ferramentas"
          className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
        >
          <h2 id="ferramentas" className="sr-only">
            Ferramentas
          </h2>
          <Link
            to="/gerador"
            className="group rounded-2xl border bg-card p-6 shadow-card transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-neon/60 hover:shadow-lift focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <Sparkles className="mb-3 size-7 text-gold" aria-hidden />
            <h3 className="text-xl font-bold">
              Gerador de textos para divulgação
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Crie posts para WhatsApp, Instagram, Facebook, Telegram e X a
              partir dos dados do produto, já com o aviso de link de afiliado.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-highlight">
              Abrir gerador{' '}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
          <Link
            to="/roteiros"
            className="group rounded-2xl border bg-card p-6 shadow-card transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-neon/60 hover:shadow-lift focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <Clapperboard className="mb-3 size-7 text-gold" aria-hidden />
            <h3 className="text-xl font-bold">Roteiros para vídeos curtos</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Roteiros cena a cena para TikTok, Reels e Shorts, com legenda,
              hashtags e identificação de publicidade.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-highlight">
              Criar roteiro{' '}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
          <Link
            to="/comparador"
            className="group rounded-2xl border bg-card p-6 shadow-card transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-neon/60 hover:shadow-lift focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <Scale className="mb-3 size-7 text-neon" aria-hidden />
            <h3 className="text-xl font-bold">Comparador de preços</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Veja o mesmo produto na Shopee, no Mercado Livre e no TikTok Shop
              lado a lado, quando houver preços reais cadastrados.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-highlight">
              Comparar preços{' '}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
          <Link
            to="/aviso-de-afiliados"
            className="group rounded-2xl border bg-card p-6 shadow-card transition-all duration-200 outline-none hover:-translate-y-0.5 hover:border-neon/60 hover:shadow-lift focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <ShieldCheck className="mb-3 size-7 text-neon" aria-hidden />
            <h3 className="text-xl font-bold">
              Transparência em primeiro lugar
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Saiba como funcionam os links de afiliados, por que os preços
              podem mudar e como tratamos seus dados.
            </p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-highlight">
              Ler aviso{' '}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </section>
        <AffiliateDisclosure />
      </div>
    </main>
  )
}
