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
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-neon/60 hover:shadow-[0_10px_40px_-12px_rgba(34,211,238,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <Link
        to="/produto/$id"
        params={{ id: product.id }}
        className="relative block outline-none"
        aria-label={`Ver detalhes: ${product.name}`}
      >
        <ProductVisual product={product} className="transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none" />
        <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
          <PlatformBadge platform={product.platform} />
          {product.dealOfDay && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2 py-0.5 text-[0.7rem] font-bold text-gold-foreground">
              <Zap className="size-3 fill-current" aria-hidden />
              Promoção do dia
            </span>
          )}
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-highlight">{category?.label}</span>
          {product.isDemo && <DemoBadge />}
        </div>
        <h3 className="line-clamp-2 text-base font-semibold leading-snug">
          <Link to="/produto/$id" params={{ id: product.id }} className="hover:text-highlight">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto">
          <p className="font-display text-2xl font-extrabold tracking-tight">
            {formatBRL(product.priceCents)}
          </p>
          {product.isDemo && (
            <p className="text-xs text-muted-foreground">Valor ilustrativo</p>
          )}
        </div>
        <div className="flex gap-2">
          <AffiliateButton product={product} size="sm" compact className="h-9 flex-1" />
          <FavoriteButton product={product} />
          <ShareWhatsAppButton product={product} />
        </div>
      </div>
    </article>
  )
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  )
}
