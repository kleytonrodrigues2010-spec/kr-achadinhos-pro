import { CampaignShowcase } from '@/components/campaign-showcase'
import { Link } from '@tanstack/react-router'
import { createFileRoute } from '@tanstack/react-router'
import {
  ArrowRight,
  Clapperboard,
  Flame,
  Scale,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { categoryIcons } from '@/components/category-icon'
import { AffiliateDisclosure, DemoNotice } from '@/components/demo-notice'
import { ProductGrid } from '@/components/product-card'
import { SectionHeading } from '@/components/section-heading'
import { categories } from '@/data/fixtures'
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
  return (
    <main>
      <CampaignShowcase products={products} />
      <div className="mx-auto max-w-content space-y-16 px-4 pt-8 sm:px-6">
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
              const count = products.filter((p) => p.category === c.id).length
              return (
                <Link
                  key={c.id}
                  to="/catalogo"
                  search={{ categoria: c.id }}
                  className="group flex items-center gap-3 rounded-xl border bg-card p-4 transition-colors hover:border-neon/60 motion-reduce:transition-none"
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-navy text-neon transition-transform group-hover:scale-105 motion-reduce:transition-none">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold">{c.label}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {count} produtos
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
                className="text-sm font-semibold text-highlight hover:underline"
              >
                Ver catálogo completo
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
                  className="text-sm font-semibold text-highlight hover:underline"
                >
                  Ver todas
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
            className="group rounded-2xl border bg-card p-6 transition-colors hover:border-neon/60"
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
            className="group rounded-2xl border bg-card p-6 transition-colors hover:border-neon/60"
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
            className="group rounded-2xl border bg-card p-6 transition-colors hover:border-neon/60"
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
            className="group rounded-2xl border bg-card p-6 transition-colors hover:border-neon/60"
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
