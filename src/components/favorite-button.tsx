import { Heart } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useFavorites } from '@/hooks/use-favorites'
import { cn } from '@/lib/utils'
import type { Product } from '@/lib/types'

export function FavoriteButton({
  product,
  withLabel = false,
  className,
}: {
  product: Product
  withLabel?: boolean
  className?: string
}) {
  const { isFavorite, toggle } = useFavorites()
  const active = isFavorite(product.id)
  const label = active ? 'Remover dos favoritos' : 'Salvar nos favoritos'
  return (
    <Button
      type="button"
      variant="outline"
      size={withLabel ? 'default' : 'icon'}
      aria-pressed={active}
      aria-label={withLabel ? undefined : label}
      title={label}
      className={cn(active && 'border-pink-500/60 text-pink-500', className)}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        const added = toggle(product.id)
        toast(added ? 'Salvo nos favoritos' : 'Removido dos favoritos', {
          description: product.name,
        })
      }}
    >
      <Heart className={cn(active && 'fill-current')} />
      {withLabel && (active ? 'Favoritado' : 'Favoritar')}
    </Button>
  )
}
