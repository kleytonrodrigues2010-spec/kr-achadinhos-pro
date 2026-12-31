import { createFileRoute, Link } from '@tanstack/react-router'
import { AlertTriangle, BookOpen, ImageOff, Plus, Radar } from 'lucide-react'
import { formatDateBR } from '@/components/link-status-badge'
import { PlatformMark } from '@/components/platform-badge'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Button } from '@/components/ui/button'
import { platforms } from '@/data/fixtures'
import { summarizeByPlatform } from '@/lib/commissions'
import { formatBRL } from '@/lib/format'
import { catalogMediaLabel, catalogMediaReview } from '@/lib/catalog-media'
import { EXPIRY_WARNING_DAYS, linkValidity, TIKTOK_LINK_VALIDITY_DAYS } from '@/lib/link-validity'
import { listAdminProducts, listCommissions } from '@/lib/data'

export const Route = createFileRoute('/admin/')({
  loader: async () => {
    const [products, commissions] = await Promise.all([listAdminProducts(), listCommissions()])
    return { products, commissions }
  },
  component: AdminHome,
})

function AdminHome() {
  const { products, commissions } = Route.useLoaderData()
  const totals = summarizeByPlatform(commissions, platforms.map((p) => p.id))
  const media = catalogMediaReview(products)
  const alerts = products
    .map((p) => ({ p, v: linkValidity(p) }))
    .filter(({ v }) => v.status === 'vencendo' || v.status === 'vencido')
    .sort((a, b) => (a.v.daysLeft ?? 0) - (b.v.daysLeft ?? 0))

  return (
    <main className="space-y-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Painel</h1>
          <p className="text-muted-foreground">Produtos, links de afiliado e comissões das três plataformas.</p>
        </div>
        <Button asChild>
          <Link to="/admin/produtos/novo" search={{}}><Plus /> Cadastrar produto</Link>
        </Button>
      </header>

      <section className="rounded-2xl border border-highlight/40 bg-highlight/10 p-5">
        <h2 className="mb-1 inline-flex items-center gap-2 text-lg font-bold">
          <Radar className="size-5 text-highlight" aria-hidden /> Radar de Promoções
        </h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Produtos rentáveis e mais procurados no TikTok Shop, Mercado Livre e Shopee, com busca
          direta na loja e rascunho pronto para cadastrar com o seu link de afiliado.
        </p>
        <Button asChild><Link to="/admin/radar"><Radar /> Abrir o Radar</Link></Button>
      </section>

      {alerts.length > 0 && (
        <section aria-labelledby="alertas" className="rounded-2xl border border-gold/50 bg-gold/10 p-5">
          <h2 id="alertas" className="mb-3 inline-flex items-center gap-2 text-lg font-bold">
            <AlertTriangle className="size-5 text-gold" aria-hidden />
            Links de afiliado vencendo ou vencidos
          </h2>
          <ul className="space-y-2 text-sm">
            {alerts.map(({ p, v }) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-background/70 px-3 py-2">
                <span className="inline-flex items-center gap-2">
                  <PlatformMark platform={p.platform} className="size-4" />
                  <strong>{p.name}</strong>
                </span>
                <span className="inline-flex items-center gap-3">
                  <span className={v.status === 'vencido' ? 'font-semibold text-destructive' : 'font-semibold'}>
                    {v.status === 'vencido'
                      ? `Venceu em ${formatDateBR(v.expiresAt!)}`
                      : `Vence em ${v.daysLeft} ${v.daysLeft === 1 ? 'dia' : 'dias'} (${formatDateBR(v.expiresAt!)})`}
                  </span>
                  <Link to="/admin/produtos/$id" params={{ id: p.id }} className="font-semibold text-highlight hover:underline">
                    Renovar link
                  </Link>
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            O aviso aparece {EXPIRY_WARNING_DAYS} dias antes do vencimento. Links vencidos desativam
            o botão de compra no site até serem renovados.
          </p>
        </section>
      )}

      <section aria-labelledby="midia-pendente" className="rounded-2xl border bg-card p-5 sm:p-6">
        <h2 id="midia-pendente" className="mb-2 inline-flex items-center gap-2 text-xl font-bold">
          <ImageOff className="size-5 text-highlight" aria-hidden /> Fotos e mídia do catálogo
        </h2>
        <dl className="mb-4 grid grid-cols-1 gap-3 min-[360px]:grid-cols-3">
          <div className="rounded-xl bg-muted/70 p-3">
            <dt className="text-xs text-muted-foreground">Publicados</dt>
            <dd className="text-2xl font-bold tabular-nums">{media.published}</dd>
          </div>
          <div className="rounded-xl bg-muted/70 p-3">
            <dt className="text-xs text-muted-foreground">URL cadastrada</dt>
            <dd className="text-2xl font-bold tabular-nums">{media.registered}</dd>
          </div>
          <div className="rounded-xl bg-muted/70 p-3">
            <dt className="text-xs text-muted-foreground">Foto pendente</dt>
            <dd className="text-2xl font-bold tabular-nums text-highlight">{media.pending.length}</dd>
          </div>
        </dl>
        <p className="mb-4 text-sm text-muted-foreground">
          Confira a foto exata, a variante e os direitos de divulgação no canal oficial antes de cadastrar.
          Uma URL cadastrada não significa foto conferida. Não são feitas consultas ou alterações automáticas.
        </p>
        {media.pending.length ? (
          <ul className="space-y-2">
            {media.pending.map(({ product, status }) => (
              <li key={product.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-background/70 p-3">
                <div className="min-w-0 flex-1">
                  <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                    <PlatformMark platform={product.platform} className="size-4" />
                    {catalogMediaLabel[status]}
                  </span>
                  <p className="break-words text-sm font-semibold">{product.name}</p>
                </div>
                <Button asChild variant="outline" size="sm">
                  <Link to="/admin/produtos/$id" params={{ id: product.id }}>Conferir foto</Link>
                </Button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">Não há produtos publicados com mídia pendente pela regra local.</p>
        )}
      </section>

      <section aria-labelledby="por-plataforma">
        <h2 id="por-plataforma" className="mb-4 text-xl font-bold">Resumo por plataforma</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {platforms.map((pl) => {
            const list = products.filter((p) => p.platform === pl.id)
            const active = list.filter((p) => ['valido', 'sem-validade', 'vencendo'].includes(linkValidity(p).status)).length
            const t = totals[pl.id]
            return (
              <div key={pl.id} className="rounded-2xl border bg-card p-5">
                <div className="mb-4 flex items-center gap-2">
                  <PlatformMark platform={pl.id} className="size-7" />
                  <h3 className="font-bold">{pl.label}</h3>
                </div>
                <dl className="grid grid-cols-2 gap-3 text-sm">
                  <div><dt className="text-muted-foreground">Produtos</dt><dd className="text-xl font-extrabold">{list.length}</dd></div>
                  <div><dt className="text-muted-foreground">Links ativos</dt><dd className="text-xl font-extrabold">{active}</dd></div>
                  <div><dt className="text-muted-foreground">Comissões pendentes</dt><dd className="font-semibold">{formatBRL(t.pendente + t.aprovada)}</dd></div>
                  <div><dt className="text-muted-foreground">Comissões pagas</dt><dd className="font-semibold">{formatBRL(t.paga)}</dd></div>
                </dl>
              </div>
            )
          })}
        </div>
        <p className="mt-3 text-sm text-muted-foreground">
          Total geral (sem canceladas): <strong className="text-foreground">{formatBRL(totals.geral.total)}</strong> em {totals.geral.count} lançamentos.{' '}
          <Link to="/admin/comissoes" className="font-semibold text-highlight hover:underline">Ver comissões</Link>
        </p>
      </section>

      <Instructions />
    </main>
  )
}

function Instructions() {
  return (
    <section aria-labelledby="instrucoes" className="rounded-2xl border bg-card p-5 sm:p-6">
      <h2 id="instrucoes" className="mb-1 inline-flex items-center gap-2 text-xl font-bold">
        <BookOpen className="size-5 text-highlight" aria-hidden /> Como cadastrar produtos e links de afiliado
      </h2>
      <p className="mb-4 text-sm text-muted-foreground">
        Use somente dados que você confirmou na página oficial do produto. Não invente preços,
        descontos, avaliações ou links.
      </p>
      <Accordion type="multiple" defaultValue={['passo-a-passo']} className="text-sm">
        <AccordionItem value="passo-a-passo">
          <AccordionTrigger>1. Passo a passo do cadastro</AccordionTrigger>
          <AccordionContent>
            <ol className="list-decimal space-y-2 pl-5 text-muted-foreground">
              <li>Abra o produto no site ou app oficial da plataforma e confira nome, preço atual e características.</li>
              <li>Gere o link de afiliado no painel oficial de afiliados da plataforma (veja abaixo) e copie-o.</li>
              <li>Em <Link to="/admin/produtos/novo" search={{}} className="text-highlight hover:underline">Cadastrar produto</Link>, escolha a plataforma, preencha os dados e cole o link.</li>
              <li>Informe a <strong>data em que o link foi gerado</strong>. Para o TikTok Shop o vencimento é calculado automaticamente ({TIKTOK_LINK_VALIDITY_DAYS} dias).</li>
              <li>Envie uma foto própria ou cole a URL da imagem oficial do produto (CDNs da Shopee, Mercado Livre ou TikTok Shop), desde que você tenha autorização para usá-la.</li>
              <li>Para o comparador de preços, use o mesmo <strong>código de comparação</strong> no mesmo produto cadastrado em plataformas diferentes.</li>
              <li>Marque “Destaque” ou “Oferta do dia” se quiser exibi-lo na página inicial, e salve.</li>
            </ol>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="shopee">
          <AccordionTrigger>2. Links da Shopee</AccordionTrigger>
          <AccordionContent className="space-y-2 text-muted-foreground">
            <p>Acesse o programa <strong>Shopee Afiliados</strong> com a sua conta aprovada, procure o produto e use “Obter link”.</p>
            <p>Domínios aceitos: <code>shopee.com.br</code> e o encurtador oficial <code>shope.ee</code>. Imagens: <code>*.susercontent.com</code>.</p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="ml">
          <AccordionTrigger>3. Links do Mercado Livre</AccordionTrigger>
          <AccordionContent className="space-y-2 text-muted-foreground">
            <p>No <strong>Programa de Afiliados do Mercado Livre</strong>, use o gerador de links (ou a barra de afiliado ao navegar logado) para criar o link do produto.</p>
            <p>Domínios aceitos: <code>mercadolivre.com.br</code>, <code>mercadolivre.com</code> e <code>meli.la</code>. Imagens: <code>*.mlstatic.com</code>.</p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="tiktok">
          <AccordionTrigger>4. Links do TikTok Shop (validade de {TIKTOK_LINK_VALIDITY_DAYS} dias)</AccordionTrigger>
          <AccordionContent className="space-y-2 text-muted-foreground">
            <p>No <strong>TikTok Shop Afiliados</strong> (Central de Afiliados / Creator Center), adicione o produto à sua vitrine e copie o link de compartilhamento do produto.</p>
            <p>
              Os links do TikTok Shop <strong>vencem {TIKTOK_LINK_VALIDITY_DAYS} dias após serem gerados</strong>.
              O painel avisa {EXPIRY_WARNING_DAYS} dias antes; gere um novo link na plataforma, cole no produto e atualize a data de criação.
              Após o vencimento, o botão “Comprar no TikTok Shop” fica desativado automaticamente.
            </p>
            <p>Domínios aceitos: <code>tiktok.com</code> (incluindo <code>vt.tiktok.com</code> e <code>shop.tiktok.com</code>) e <code>tiktokshop.com</code>. Imagens: <code>*.ibyteimg.com</code>, <code>*.tiktokcdn.com</code>.</p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="comissoes">
          <AccordionTrigger>5. Comissões</AccordionTrigger>
          <AccordionContent className="space-y-2 text-muted-foreground">
            <p>
              Lance as comissões em <Link to="/admin/comissoes" className="text-highlight hover:underline">Comissões</Link> copiando os
              valores do relatório oficial de cada plataforma. O site não acessa as contas de afiliado nem coleta dados automaticamente.
            </p>
            <p>Atualize o status (pendente → aprovada → paga, ou cancelada) conforme o relatório da loja.</p>
          </AccordionContent>
        </AccordionItem>
        <AccordionItem value="regras">
          <AccordionTrigger>6. Regras importantes</AccordionTrigger>
          <AccordionContent>
            <ul className="list-disc space-y-2 pl-5 text-muted-foreground">
              <li>Compras e pagamentos acontecem sempre nas plataformas oficiais; o site apenas direciona.</li>
              <li>Não use robôs ou coleta automática de preços sem autorização das plataformas — atualize os preços manualmente.</li>
              <li>Respeite os termos de cada programa de afiliados, inclusive regras de divulgação e uso de imagens.</li>
              <li>O aviso de comissão é exibido automaticamente no site e nos textos/roteiros gerados.</li>
            </ul>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  )
}
