import { linkStatusLabels, linkValidity } from '@/lib/link-validity'
import type { Product } from '@/lib/types'
import { cn } from '@/lib/utils'

const styles = {
  'sem-link': 'border-border text-muted-foreground',
  'sem-validade': 'border-border text-muted-foreground',
  valido: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  vencendo: 'border-gold/60 bg-gold/15 text-foreground',
  vencido: 'border-destructive/50 bg-destructive/10 text-destructive',
} as const

export function formatDateBR(iso: string): string {
  return new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' })
}

export function LinkStatusBadge({ product, className }: { product: Product; className?: string }) {
  const v = linkValidity(product)
  const detail =
    v.expiresAt && v.daysLeft !== null
      ? v.daysLeft > 0
        ? ` · ${v.daysLeft} ${v.daysLeft === 1 ? 'dia' : 'dias'}`
        : ` · em ${formatDateBR(v.expiresAt)}`
      : ''
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold whitespace-nowrap',
        styles[v.status],
        className,
      )}
      title={v.expiresAt ? `Vence em ${formatDateBR(v.expiresAt)}` : undefined}
    >
      {linkStatusLabels[v.status]}
      {detail}
    </span>
  )
}
