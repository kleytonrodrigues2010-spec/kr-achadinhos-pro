import type { PlatformId } from '@/lib/types'

/**
 * Domínios oficiais aceitos para links de afiliado de cada plataforma.
 * Inclui os encurtadores gerados pelos próprios programas de afiliados.
 */
export const affiliateHosts: Record<PlatformId, string[]> = {
  shopee: ['shopee.com.br', 'shope.ee', 's.shopee.com.br'],
  'mercado-livre': ['mercadolivre.com.br', 'mercadolivre.com', 'meli.la'],
  'tiktok-shop': ['tiktok.com', 'tiktokshop.com', 'vt.tiktok.com'],
  amazon: ['amazon.com.br', 'amzn.to'],
}

/**
 * Servidores de imagem oficiais das plataformas (CDNs), além do bucket
 * product-images do Supabase Storage (validado pelo caminho abaixo).
 */
export const imageHosts: string[] = [
  'susercontent.com', // Shopee
  'mlstatic.com', // Mercado Livre
  'ibyteimg.com', // TikTok Shop
  'tiktokcdn.com', // TikTok Shop
  'tiktokcdn-us.com', // TikTok Shop
  'media-amazon.com', // Amazon
  'ssl-images-amazon.com', // Amazon
  'images-amazon.com', // Amazon
]

/** Trecho da URL pública das imagens enviadas pelo painel (Supabase Storage). */
export const UPLOADED_IMAGE_MARKER = '/storage/v1/object/public/product-images/'

function matchesHost(hostname: string, allowed: string[]): boolean {
  const host = hostname.toLowerCase()
  return allowed.some((d) => host === d || host.endsWith(`.${d}`))
}

function parseHttps(value: string): URL | null {
  try {
    if (/[\s\\]/.test(value)) return null
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password ? url : null
  } catch {
    return null
  }
}

/** Valida se o link pertence a um domínio oficial da plataforma escolhida. */
export function isAllowedAffiliateUrl(value: string, platform: PlatformId): boolean {
  const url = parseHttps(value.trim())
  return !!url && matchesHost(url.hostname, affiliateHosts[platform])
}

/** Aceita imagens enviadas pelo painel ou hospedadas nas CDNs oficiais das plataformas. */
export function isAllowedImageUrl(value: string): boolean {
  const url = parseHttps(value.trim())
  if (!url) return false
  // imagem enviada pelo painel: bucket público do Supabase Storage do projeto
  if (url.hostname.endsWith('.supabase.co')) {
    return url.pathname.startsWith(UPLOADED_IMAGE_MARKER)
  }
  // Caminhos legados observados no catálogo; não aceite páginas comuns como fotos.
  if (url.hostname === 'cf.shopee.com.br') return /^\/file\/[A-Za-z0-9_-]+$/.test(url.pathname)
  if (url.hostname === 'www.tiktok.com') return /^\/shop\/images\/[A-Za-z0-9_.-]+\.(?:jpg|jpeg|png|webp|gif)$/i.test(url.pathname)
  if (url.hostname === 'www.amazon.com.br') return /^\/images\/I\/[A-Za-z0-9_.-]+\.(?:jpg|jpeg|png|webp|gif)$/i.test(url.pathname)
  return matchesHost(url.hostname, imageHosts)
}
