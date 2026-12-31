import { Link } from '@tanstack/react-router'
import { ArrowUp, Info } from 'lucide-react'
import { LogoMark } from '@/components/logo'
import { PlatformMark } from '@/components/platform-badge'
import { categories, platforms } from '@/data/fixtures'

const navLinkClass =
  'inline-block transition-all duration-200 hover:translate-x-0.5 hover:text-highlight motion-reduce:transition-none motion-reduce:hover:translate-x-0'
const headingClass =
  'font-display relative mb-4 pl-3.5 text-sm font-bold tracking-wide before:absolute before:top-1/2 before:left-0 before:h-4 before:w-1 before:-translate-y-1/2 before:rounded-full before:bg-gradient-to-b before:from-neon before:to-gold'

export function SiteFooter() {
  return (
    <footer className="relative mt-20 border-t bg-card/50">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-neon via-gold to-neon opacity-70"
      />
      <div className="mx-auto max-w-content px-4 py-12 sm:px-6">
        <div className="mb-10 flex items-start gap-3.5 rounded-2xl border border-gold/25 bg-background p-5 text-sm shadow-card">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-navy text-neon">
            <Info className="size-4" aria-hidden />
          </span>
          <p className="text-muted-foreground">
            <strong className="text-foreground">Transparência:</strong> o KR
            Achadinhos PRO participa dos programas de afiliados da Shopee, do
            Mercado Livre e do TikTok Shop. Ao comprar por nossos links, recebemos
            uma comissão da loja, sem custo adicional para você. A compra e o
            pagamento acontecem sempre na plataforma oficial; preços e
            disponibilidade são definidos pelas lojas e podem mudar a qualquer
            momento.{' '}
            <Link to="/aviso-de-afiliados" className="font-medium text-highlight underline-offset-4 hover:underline">
              Saiba mais
            </Link>
          </p>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <LogoMark className="size-10" />
              <span className="font-display text-lg font-extrabold">
                KR Achadinhos <span className="text-gold">PRO</span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Achados inteligentes, economia de verdade.
            </p>
            <ul aria-label="Plataformas parceiras" className="flex items-center gap-2 pt-1">
              {platforms.map((p) => (
                <li
                  key={p.id}
                  className="grid size-9 place-items-center rounded-full border bg-background shadow-card"
                  title={p.label}
                >
                  <PlatformMark platform={p.id} className="size-5" />
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={headingClass}>Navegação</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/catalogo" search={{}} className={navLinkClass}>Catálogo</Link></li>
              <li><Link to="/ofertas" className={navLinkClass}>Promoções do Dia</Link></li>
              <li><Link to="/favoritos" className={navLinkClass}>Favoritos</Link></li>
              <li><Link to="/comparador" className={navLinkClass}>Comparador de preços</Link></li>
              <li><Link to="/gerador" className={navLinkClass}>Gerador de textos</Link></li>
              <li><Link to="/roteiros" className={navLinkClass}>Roteiros de vídeo</Link></li>
            </ul>
          </div>
          <div>
            <h2 className={headingClass}>Categorias</h2>
            <ul className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link to="/catalogo" search={{ categoria: c.id }} className={navLinkClass}>
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className={headingClass}>Institucional</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/privacidade" className={navLinkClass}>Política de privacidade</Link></li>
              <li><Link to="/aviso-de-afiliados" className={navLinkClass}>Aviso sobre links de afiliados</Link></li>
              <li><Link to="/admin" className={navLinkClass}>Área administrativa</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-6">
          <p className="max-w-2xl text-xs text-muted-foreground">
            © {new Date().getFullYear()} KR Achadinhos PRO. Shopee, Mercado Livre e TikTok Shop são
            marcas de seus respectivos proprietários; este site não é afiliado
            oficialmente a essas empresas além dos programas de afiliados.
          </p>
          <a
            href="#conteudo"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-highlight transition-colors duration-200 hover:text-foreground"
          >
            <ArrowUp className="size-3.5" aria-hidden /> Voltar ao topo
          </a>
        </div>
      </div>
    </footer>
  )
}
