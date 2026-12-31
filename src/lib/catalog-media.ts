import { isAllowedImageUrl } from './allowed-urls.ts'

export type CatalogMediaStatus = 'missing' | 'legacy-placeholder' | 'unsupported' | 'registered'

// A URL cadastrada é apenas um endereço aprovado sintaticamente. Não prova
// existência do arquivo, identidade da mercadoria nem autorização de uso.
// URLs do catálogo legado conferidas em 27/12/2026: arquivo inexistente ou placeholder do fornecedor.
// Não tentar carregar novamente até que o admin cadastre uma foto real diferente.
const KNOWN_LEGACY_PLACEHOLDER_IMAGES = new Set([
  'https://www.tiktok.com/shop/images/brinquedo-educativo.jpg',
  'https://cf.shopee.com.br/file/br-11134207-7r98o1d4e5f6',
  'https://cf.shopee.com.br/file/br-11134207-7r98o1z2x3y4',
  'https://http2.mlstatic.com/D_NQ_NP_2X_fone-tws.webp',
  'https://http2.mlstatic.com/D_NQ_NP_2X_garrafa-termica-1l.webp',
  'https://http2.mlstatic.com/D_NQ_NP_2X_kit-ferramentas.webp',
  'https://www.amazon.com.br/images/I/lampada-led-inteligente.jpg',
  'https://cf.shopee.com.br/file/br-11134207-7r98o1a1b2c3',
  'https://www.tiktok.com/shop/images/serum-vitamina-c.jpg',
  'https://www.amazon.com.br/images/I/tenis-corrida-leve.jpg',
])

export function catalogMediaStatus(src: string | null | undefined): CatalogMediaStatus {
  if (typeof src !== 'string' || !src.trim()) return 'missing'
  if (KNOWN_LEGACY_PLACEHOLDER_IMAGES.has(src.trim())) return 'legacy-placeholder'
  // Não enviar requisições para URLs não canônicas, credenciais, portas ou HTTP.
  if (src !== src.trim() || !src.startsWith('https://') || /^https:\/\/[^/?#]+:\d+(?:[/?#]|$)/.test(src)) return 'unsupported'
  try {
    const u = new URL(src)
    if (u.protocol !== 'https:' || u.username || u.password || u.port) return 'unsupported'
    // Mantém compatibilidade com as fotos reais já existentes no catálogo.
    // Não amplia o validador de novas imagens do painel.
    const existingShopeeCdn = /^https:\/\/cf\.shopee\.com\.br\/file\/[A-Za-z0-9_-]{12,180}$/.test(src)
    return isAllowedImageUrl(src) || existingShopeeCdn ? 'registered' : 'unsupported'
  } catch {
    return 'unsupported'
  }
}

export const catalogMediaLabel: Record<CatalogMediaStatus, string> = {
  missing: 'Sem foto cadastrada',
  'legacy-placeholder': 'Imagem antiga indisponível',
  unsupported: 'Endereço de imagem não aceito',
  registered: 'URL de foto cadastrada',
}

type MediaProduct = { id: string; name: string; platform: string; published: boolean; imageUrl: string | null }

export function catalogMediaReview<T extends MediaProduct>(products: readonly T[]) {
  const published = products.filter((product) => product.published)
  const pending = published
    .map((product) => ({ product, status: catalogMediaStatus(product.imageUrl) }))
    .filter(({ status }) => status !== 'registered')
    .sort((a, b) => a.product.platform.localeCompare(b.product.platform) ||
      a.product.name.localeCompare(b.product.name, 'pt-BR'))
  return { published: published.length, registered: published.length - pending.length, pending }
}
