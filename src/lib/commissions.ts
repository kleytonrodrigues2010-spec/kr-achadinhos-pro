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
