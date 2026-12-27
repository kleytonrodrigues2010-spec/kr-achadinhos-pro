import { Link } from '@tanstack/react-router'
  import { BadgeInfo, FlaskConical } from 'lucide-react'
import { cn } from '@/lib/utils'

export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-gold/50 bg-gold/15 px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wider text-foreground',
        className,
      )}
      title="Produto demonstrativo: preço ilustrativo e sem link de afiliado real"
    >
      <FlaskConical className="size-3" aria-hidden />
      Demonstrativo
    </span>
  )
}

export function DemoNotice({ className }: { className?: string }) {
  return (
    <div
      role="note"
      className={cn(
        'flex items-start gap-3 rounded-xl border border-gold/40 bg-gold/10 px-4 py-3 text-sm',
        className,
      )}
    >
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
      <p>
        <strong>Catálogo demonstrativo.</strong>{' '}
        <span className="text-muted-foreground">
          Os produtos exibidos são exemplos: preços ilustrativos, sem descontos,
          avaliações ou links de afiliado reais. Os produtos reais serão
          cadastrados pela área administrativa.
        </span>
      </p>
    </div>
  )
}

/** Aviso de transparência sobre o recebimento de comissões. */
export function AffiliateDisclosure({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <p
      role="note"
      className={cn(
        'flex items-start gap-2 rounded-xl bg-muted p-3 text-xs text-muted-foreground',
        className,
      )}
    >
      <BadgeInfo className="mt-0.5 size-3.5 shrink-0 text-highlight" aria-hidden />
      <span>
        <strong className="text-foreground">Transparência:</strong> o KR Achadinhos PRO
        recebe comissão da Shopee, do Mercado Livre ou do TikTok Shop quando você
        compra por nossos links de afiliado, sem custo extra para você.
        {!compact && (
          <>
            {' '}A compra, o pagamento, o frete e as trocas acontecem sempre na
            plataforma oficial. Preços podem mudar na loja.{' '}
            <Link to="/aviso-de-afiliados" className="font-semibold text-highlight underline-offset-2 hover:underline">
              Saiba mais
            </Link>
          </>
        )}
      </span>
    </p>
  )
}
