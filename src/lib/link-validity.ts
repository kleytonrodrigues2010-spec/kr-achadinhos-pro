import type { PlatformId, Product } from '@/lib/types'

/** Links de afiliado do TikTok Shop vencem 100 dias após serem gerados. */
export const TIKTOK_LINK_VALIDITY_DAYS = 100
/** Quantos dias antes do vencimento o painel passa a avisar. */
export const EXPIRY_WARNING_DAYS = 15

const DAY_MS = 24 * 60 * 60 * 1000

export type LinkStatus = 'sem-link' | 'sem-validade' | 'valido' | 'vencendo' | 'vencido'

export interface LinkValidity {
  status: LinkStatus
  expiresAt: string | null
  /** Dias inteiros restantes até o vencimento (negativo quando vencido). */
  daysLeft: number | null
}

/** Soma `days` dias a uma data ISO (ou AAAA-MM-DD) e devolve ISO. */
export function addDays(dateIso: string, days: number): string {
  return new Date(new Date(dateIso).getTime() + days * DAY_MS).toISOString()
}

/**
 * Calcula o vencimento padrão de um link. Para o TikTok Shop é obrigatório
 * (criação + 100 dias); nas outras plataformas vale o informado pelo administrador.
 */
export function defaultExpiry(
  platform: PlatformId,
  createdAt: string | null,
  informedExpiry: string | null,
): string | null {
  if (platform === 'tiktok-shop' && createdAt) {
    const limit = addDays(createdAt, TIKTOK_LINK_VALIDITY_DAYS)
    // o administrador pode antecipar, nunca estender além dos 100 dias
    if (informedExpiry && new Date(informedExpiry) < new Date(limit)) return informedExpiry
    return limit
  }
  return informedExpiry
}

export function linkValidity(
  p: Pick<Product, 'affiliateUrl' | 'affiliateLinkExpiresAt'>,
  now: Date = new Date(),
): LinkValidity {
  if (!p.affiliateUrl) return { status: 'sem-link', expiresAt: null, daysLeft: null }
  if (!p.affiliateLinkExpiresAt) {
    return { status: 'sem-validade', expiresAt: null, daysLeft: null }
  }
  const ms = new Date(p.affiliateLinkExpiresAt).getTime() - now.getTime()
  const daysLeft = Math.ceil(ms / DAY_MS)
  const status: LinkStatus =
    ms <= 0 ? 'vencido' : daysLeft <= EXPIRY_WARNING_DAYS ? 'vencendo' : 'valido'
  return { status, expiresAt: p.affiliateLinkExpiresAt, daysLeft }
}

/** Link que pode ser usado agora (nulo se não houver ou se já venceu). */
export function activeAffiliateUrl(
  p: Pick<Product, 'affiliateUrl' | 'affiliateLinkExpiresAt'>,
  now: Date = new Date(),
): string | null {
  return linkValidity(p, now).status === 'vencido' ? null : p.affiliateUrl
}

export const linkStatusLabels: Record<LinkStatus, string> = {
  'sem-link': 'Sem link',
  'sem-validade': 'Sem vencimento',
  valido: 'Válido',
  vencendo: 'Vence em breve',
  vencido: 'Vencido',
}
