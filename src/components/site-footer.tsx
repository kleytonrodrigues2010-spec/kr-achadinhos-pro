import { Link } from '@tanstack/react-router'
import { Info } from 'lucide-react'
import { LogoMark } from '@/components/logo'
import { categories } from '@/data/fixtures'

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t bg-card/50">
      <div className="mx-auto max-w-content px-4 py-10 sm:px-6">
        <div className="mb-8 flex items-start gap-3 rounded-xl border bg-background p-4 text-sm">
          <Info className="mt-0.5 size-4 shrink-0 text-highlight" aria-hidden />
          <p className="text-muted-foreground">
            <strong className="text-foreground">Transparência:</strong> o KR
            Achadinhos PRO participa dos programas de afiliados da Shopee, do
            Mercado Livre e do TikTok Shop. O catálogo também pode incluir links da Amazon. Ao comprar por links elegíveis, podemos receber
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
            <div className="flex items-center gap-2">
              <LogoMark className="size-8" />
              <span className="font-display font-extrabold">
                KR Achadinhos <span className="text-gold">PRO</span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              Achados inteligentes, economia de verdade.
            </p>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-semibold">Navegação</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/catalogo" search={{}} className="hover:text-foreground">Catálogo</Link></li>
              <li><Link to="/ofertas" className="hover:text-foreground">Promoções do Dia</Link></li>
              <li><Link to="/favoritos" className="hover:text-foreground">Favoritos</Link></li>
              <li><Link to="/comparador" className="hover:text-foreground">Comparador de preços</Link></li>
              <li><Link to="/gerador" className="hover:text-foreground">Gerador de textos</Link></li>
              <li><Link to="/roteiros" className="hover:text-foreground">Roteiros de vídeo</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-semibold">Categorias</h2>
            <ul className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link to="/catalogo" search={{ categoria: c.id }} className="hover:text-foreground">
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="mb-3 text-sm font-semibold">Institucional</h2>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><Link to="/privacidade" className="hover:text-foreground">Política de privacidade</Link></li>
              <li><Link to="/aviso-de-afiliados" className="hover:text-foreground">Aviso sobre links de afiliados</Link></li>
              <li><Link to="/admin" className="hover:text-foreground">Área administrativa</Link></li>
            </ul>
          </div>
        </div>
        <p className="mt-10 text-xs text-muted-foreground">
          © {new Date().getFullYear()} KR Achadinhos PRO. Shopee, Mercado Livre, TikTok Shop e Amazon são
          marcas de seus respectivos proprietários; este site não é afiliado
          oficialmente a essas empresas além dos programas de afiliados.
        </p>
      </div>
    </footer>
  )
}
