import { catalogPlatform } from '@/lib/catalog-compat'
import type { Commission, CommissionStatus, PlatformId } from '@/lib/types'

export type CommissionTotals = Record<CommissionStatus, number> & { total: number; count: number }

const empty = (): CommissionTotals => ({
  pendente: 0,
  aprovada: 0,
  paga: 0,
  cancelada: 0,
  total: 0,
  count: 0,
})

/**
 * Soma as comissões por plataforma e status. `total` considera apenas
 * pendentes, aprovadas e pagas (canceladas ficam de fora).
 */
export function summarizeByPlatform(
  list: Commission[],
  platformIds: PlatformId[],
): Record<PlatformId, CommissionTotals> & { geral: CommissionTotals } {
  const out = Object.fromEntries(platformIds.map((id) => [id, empty()])) as Record<
    PlatformId,
    CommissionTotals
  >
  const geral = empty()
  for (const c of list) {
    for (const t of [out[c.platform], geral]) {
      if (!t) continue
      t[c.status] += c.amountCents
      t.count += 1
      if (c.status !== 'cancelada') t.total += c.amountCents
    }
  }
  return { ...out, geral }
}

/** Filtra por mês no formato AAAA-MM (vazio = todos). */
export function filterByMonth(list: Commission[], month: string): Commission[] {
  return month ? list.filter((c) => c.date.startsWith(month)) : list
}

/** Adaptador explícito: nunca soma status ou plataforma desconhecidos como se fossem válidos. */
export interface CommissionRow {
  id: number
  date: string
  platform: string
  product_id: string | null
  amount_cents: number
  status: string
  notes?: string | null
}
export function normalizeCommissionStatus(value: string): CommissionStatus | null {
  if (value === 'confirmada') return 'aprovada'
  return value === 'pendente' || value === 'aprovada' || value === 'paga' || value === 'cancelada' ? value : null
}
export function mapCommissionRow(row: CommissionRow): Commission {
  const platform = catalogPlatform(row.platform)
  const status = normalizeCommissionStatus(row.status)
  if (!platform || !status || !Number.isSafeInteger(row.id) || !Number.isSafeInteger(row.amount_cents) || row.amount_cents < 0) {
    throw new Error('Registro de comissão incompatível; revise a origem antes de calcular totais.')
  }
  return { id: row.id, date: row.date, platform, productId: row.product_id, amountCents: row.amount_cents, status, notes: row.notes ?? '' }
}
