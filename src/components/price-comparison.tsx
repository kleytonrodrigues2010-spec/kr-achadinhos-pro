import { Link } from '@tanstack/react-router'
import { Trophy } from 'lucide-react'
import { AffiliateButton } from '@/components/affiliate-button'
import { PlatformMark, platformLabels } from '@/components/platform-badge'
import { formatBRL } from '@/lib/format'
import type { PriceComparison } from '@/lib/compare'
import { cn } from '@/lib/utils'

/** Tabela de preços do mesmo produto nas plataformas (somente dados reais cadastrados). */
export function PriceComparisonTable({
  comparison,
  currentId,
}: {
  comparison: PriceComparison
  currentId?: string
}) {
  return (
    <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
      {comparison.offers.map((offer, i) => {
        const cheapest = i === 0
        const diff = offer.priceCents - comparison.cheapest.priceCents
        return (
          <li
            key={offer.id}
            className={cn(
              'grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3 p-4 sm:grid-cols-[auto_1fr_auto_12rem]',
              cheapest && 'bg-neon/5',
            )}
          >
            <PlatformMark platform={offer.platform} className="size-9" />
            <div className="min-w-0">
              <p className="font-semibold">
                {platformLabels[offer.platform]}
                {offer.id === currentId && (
                  <span className="ml-2 text-xs font-normal text-muted-foreground">(esta página)</span>
                )}
              </p>
              <Link
                to="/produto/$id"
                params={{ id: offer.id }}
                className="block truncate text-sm text-muted-foreground hover:text-foreground"
              >
                {offer.name}
              </Link>
              <p className="text-xs text-muted-foreground">
                Preço informado em{' '}
                {new Date(offer.updatedAt).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })}
              </p>
            </div>
            <div className="col-span-2 flex items-baseline gap-2 sm:col-span-1 sm:block sm:text-right">
              <p className="font-display text-2xl font-extrabold">{formatBRL(offer.priceCents)}</p>
              {cheapest ? (
                <p className="inline-flex items-center gap-1 text-xs font-bold text-highlight">
                  <Trophy className="size-3.5" aria-hidden /> Menor preço
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">+ {formatBRL(diff)}</p>
              )}
            </div>
            <div className="col-span-2 sm:col-span-1">
              <AffiliateButton product={offer} size="sm" className="h-9" />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
