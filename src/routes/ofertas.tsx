import { createFileRoute } from '@tanstack/react-router'
import { MessageCircle, Zap } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { AffiliateDisclosure, DemoNotice } from '@/components/demo-notice'
import { ProductGrid } from '@/components/product-card'
import { Button } from '@/components/ui/button'
import { pageHead } from '@/lib/seo'
import { generateDealsListText, SITE_URL, whatsappUrl } from '@/lib/share'
import { getCatalog } from '@/lib/data'

export const Route = createFileRoute('/ofertas')({
  head: () =>
    pageHead({
      title: 'Ofertas do dia',
      description: 'Os achadinhos da Shopee, do Mercado Livre e do TikTok Shop selecionados para hoje.',
      path: '/ofertas',
    }),
  loader: () => getCatalog(),
  component: Ofertas,
})

const noopSubscribe = () => () => {}

function Ofertas() {
  const { products } = Route.useLoaderData()
  const deals = products.filter((p) => p.dealOfDay)
  const origin = useSyncExternalStore(noopSubscribe, () => window.location.origin, () => SITE_URL)
  const today = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'America/Sao_Paulo',
  }).format(new Date())
  return (
    <main className="mx-auto max-w-content px-4 py-10 sm:px-6">
      <header className="mb-8 overflow-hidden rounded-3xl bg-navy p-6 text-white sm:p-10">
        <p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-gold capitalize" suppressHydrationWarning>
          <Zap className="size-4 fill-current" aria-hidden /> {today}
        </p>
        <h1 className="text-3xl font-extrabold sm:text-5xl">
          Ofertas do <span className="text-neon text-glow">dia</span>
        </h1>
        <p className="mt-3 max-w-xl text-slate-300">
          A seleção de hoje, escolhida pela curadoria. Confira sempre o preço
          final na loja antes de comprar.
        </p>
        {deals.length > 0 && (
          <Button asChild className="mt-5 bg-emerald-500 font-semibold text-white hover:bg-emerald-600">
            <a
              href={whatsappUrl(generateDealsListText(deals, 'Ofertas do dia', origin))}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle /> Compartilhar ofertas no WhatsApp
            </a>
          </Button>
        )}
      </header>
      {deals.some((p) => p.isDemo) && <DemoNotice className="mb-6" />}
      {deals.length > 0 ? (
        <ProductGrid products={deals} />
      ) : (
        <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
          Nenhuma oferta do dia cadastrada no momento. Volte mais tarde!
        </p>
      )}
      <AffiliateDisclosure className="mt-8" />
    </main>
  )
}
