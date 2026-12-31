import { Link } from '@tanstack/react-router'
import { Zap } from 'lucide-react'
import { AffiliateButton } from '@/components/affiliate-button'
import { DemoBadge } from '@/components/demo-notice'
import { FavoriteButton } from '@/components/favorite-button'
import { PlatformBadge } from '@/components/platform-badge'
import { ProductVisual } from '@/components/product-visual'
import { ShareWhatsAppButton } from '@/components/share-whatsapp-button'
import { getCategory } from '@/data/fixtures'
import { formatBRL } from '@/lib/format'
import type { Product } from '@/lib/types'

export function ProductCard({ product }: { product: Product }) {
  const category = getCategory(product.category)
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border bg-card shadow-card transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1.5 hover:border-neon/60 hover:shadow-neon motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <Link
        to="/produto/$id"
        params={{ id: product.id }}
        className="relative block outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        aria-label={`Ver detalhes: ${product.name}`}
      >
        <ProductVisual product={product} className="transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
        {/* Profundidade suave na base da foto + brilho que atravessa no hover */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/25 to-transparent" aria-hidden />
        <div className="card-sheen pointer-events-none absolute inset-0" aria-hidden />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <PlatformBadge platform={product.platform} />
          {product.dealOfDay && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-200 via-gold to-amber-400 px-2.5 py-1 text-[0.7rem] font-extrabold tracking-wide text-gold-foreground uppercase shadow-gold ring-1 ring-white/50">
              <Zap className="size-3 fill-current" aria-hidden />
              Promoção do dia
            </span>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[0.7rem] font-bold tracking-widest text-highlight uppercase">{category?.label}</span>
          {product.isDemo && <DemoBadge />}
        </div>
        <h3 className="line-clamp-2 text-base font-semibold leading-snug">
          <Link to="/produto/$id" params={{ id: product.id }} className="hover:text-highlight">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto rounded-2xl bg-muted/70 px-4 py-3 shadow-price">
          <p className="text-[0.65rem] font-bold tracking-widest text-muted-foreground uppercase">
            Por apenas
          </p>
          <p className="font-display text-[1.85rem] leading-tight font-extrabold tracking-tight">
            {formatBRL(product.priceCents)}
          </p>
          {product.isDemo && (
            <p className="text-xs text-muted-foreground">Valor ilustrativo</p>
          )}
        </div>
        <div className="flex gap-2">
          <AffiliateButton
            product={product}
            size="sm"
            compact
            className="h-10 min-w-0 flex-1 text-sm font-bold shadow-neon-sm [&>svg:last-of-type]:hidden"
          />
          <FavoriteButton product={product} className="size-10 shrink-0" />
          <ShareWhatsAppButton product={product} className="size-10 shrink-0" />
        </div>
      </div>
    </article>
  )
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
