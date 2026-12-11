import { categoryGradients, categoryIcons } from '@/components/category-icon'
import { cn } from '@/lib/utils'
import type { Product } from '@/lib/types'

/** Imagem do produto (URL direta da CDN/Storage), ou arte da categoria sem imagem. */
export function ProductVisual({
  product,
  className,
  width = 480,
  priority = false,
}: {
  product: Product
  className?: string
  width?: number
  priority?: boolean
}) {
  const Icon = categoryIcons[product.category]
  // URLs legadas /imagens/* (Netlify Blobs) não existem mais: usa a arte da categoria
  if (product.imageUrl && /^https:\/\//.test(product.imageUrl)) {
    const src = product.imageUrl
    return (
      <img
        src={src}
        alt={product.name}
        width={width}
        height={width}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={cn('aspect-square w-full object-cover', className)}
      />
    )
  }
  return (
    <div
      className={cn(
        'relative grid aspect-square w-full place-items-center overflow-hidden bg-navy',
        className,
      )}
      aria-hidden
    >
      <div className="bg-grid absolute inset-0 opacity-60" />
      <div
        className={cn(
          'absolute inset-0 bg-gradient-to-br',
          categoryGradients[product.category],
        )}
      />
      <div className="absolute -right-10 -bottom-10 size-40 rounded-full bg-neon/10 blur-2xl" />
      <Icon className="relative size-1/3 text-neon drop-shadow-[0_0_18px_rgba(34,211,238,0.55)]" strokeWidth={1.4} />
    </div>
  )
}
