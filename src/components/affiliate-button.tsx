import { Clock, ExternalLink, Lock } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { PlatformMark } from '@/components/platform-badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import type { Product } from '@/lib/types'
import { onPlatform } from '@/data/fixtures'
import { linkValidity } from '@/lib/link-validity'

const noop = () => () => {}
// instante estável por carregamento de página (o servidor usa a hora da requisição)
const loadedAt = Date.now()

/** Texto do botão: "Comprar na Shopee", "Comprar no Mercado Livre", "Comprar no TikTok Shop". */
export function buyLabel(product: Pick<Product, 'platform'>): string {
  return `Comprar ${onPlatform(product.platform)}`
}

/**
 * Botão de acesso ao link de afiliado. A compra e o pagamento acontecem sempre
 * na plataforma oficial. Produtos sem link cadastrado (como os demonstrativos)
 * ou com link vencido exibem o botão desativado.
 */
export function AffiliateButton({
  product,
  size = 'default',
  className,
  compact = false,
}: {
  product: Product
  size?: 'default' | 'sm' | 'lg'
  className?: string
  /** Em cartões pequenos mostra só "Comprar". */
  compact?: boolean
}) {
  // o vencimento é recalculado no navegador, para não depender do HTML em cache
  const now = useSyncExternalStore(noop, () => loadedAt, () => 0)
  const validity = linkValidity(product, now ? new Date(now) : undefined)
  const label = compact ? 'Comprar' : buyLabel(product)

  if (!product.affiliateUrl || validity.status === 'vencido') {
    const expired = validity.status === 'vencido'
    return (
      <Button
        type="button"
        size={size}
        disabled
        className={cn('w-full', className)}
        title={expired ? 'O link de afiliado venceu e está sendo atualizado' : 'Link de afiliado ainda não cadastrado'}
      >
        {expired ? <Clock /> : <Lock />}
        {expired ? 'Link em atualização' : 'Link demonstrativo'}
      </Button>
    )
  }
  return (
    <Button asChild size={size} className={cn('w-full font-semibold', className)}>
      <a
        href={product.affiliateUrl}
        target="_blank"
        rel="sponsored noopener noreferrer"
        aria-label={compact ? `${buyLabel(product)} (link de afiliado)` : undefined}
        title={`${buyLabel(product)} (link de afiliado, abre o site oficial)`}
      >
        <PlatformMark platform={product.platform} className="size-4" />
        {label}
        <ExternalLink />
      </a>
    </Button>
  )
}
