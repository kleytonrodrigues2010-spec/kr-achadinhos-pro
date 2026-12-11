import { MessageCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { generateSocialText, whatsappUrl } from '@/lib/share'
import { cn } from '@/lib/utils'
import type { Product } from '@/lib/types'

export function ShareWhatsAppButton({
  product,
  withLabel = false,
  className,
}: {
  product: Product
  withLabel?: boolean
  className?: string
}) {
  return (
    <Button
      type="button"
      variant="outline"
      size={withLabel ? 'default' : 'icon'}
      aria-label={withLabel ? undefined : 'Compartilhar no WhatsApp'}
      title="Compartilhar no WhatsApp"
      className={cn('hover:border-emerald-500/60 hover:text-emerald-500', className)}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        const text = generateSocialText(product, 'whatsapp', 'animado', window.location.origin)
        window.open(whatsappUrl(text), '_blank', 'noopener,noreferrer')
      }}
    >
      <MessageCircle />
      {withLabel && 'WhatsApp'}
    </Button>
  )
}
