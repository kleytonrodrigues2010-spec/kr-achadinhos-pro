/**
 * Modelo de dados do KR Achadinhos PRO.
 * Mantido simples e serializável (JSON) para facilitar backup, importação
 * e a futura integração com o FinanceKR PRO.
 */

export type PlatformId = 'shopee' | 'mercado-livre' | 'tiktok-shop' | 'amazon'

export type CategoryId =
  | 'tecnologia'
  | 'casa'
  | 'cozinha'
  | 'beleza'
  | 'moda'
  | 'academia'
  | 'ferramentas'
  | 'automotivo'
  | 'papelaria'
  | 'pet'
  | 'kids'
  | 'brinquedos'
  | 'games'
  | 'jogos'
  | 'flores'

export interface Product {
  id: string
  name: string
  category: CategoryId
  platform: PlatformId
  /** Preço em centavos de real. Nos produtos demonstrativos é apenas ilustrativo. */
  priceCents: number
  description: string
  highlights: string[]
  tags: string[]
  /** URL da imagem cadastrada pelo administrador. `null` usa a arte da categoria. */
  imageUrl: string | null
  /** Link de afiliado cadastrado pelo administrador. `null` enquanto não houver link real. */
  affiliateUrl: string | null
  /** Data (ISO) em que o link de afiliado foi gerado no painel da plataforma. */
  affiliateLinkCreatedAt: string | null
  /**
   * Data (ISO) de vencimento do link. Links do TikTok Shop vencem 100 dias
   * após a criação; nas demais plataformas o campo é opcional.
   */
  affiliateLinkExpiresAt: string | null
  /**
   * Código livre que agrupa o mesmo produto cadastrado em plataformas diferentes,
   * usado pelo comparador de preços (ex.: "fone-modelo-x").
   */
  compareGroup: string | null
  featured: boolean
  dealOfDay: boolean
  /** Produtos de exemplo, sem preço, link ou oferta reais. */
  isDemo: boolean
  updatedAt: string
}

export interface Category {
  id: CategoryId
  label: string
  description: string
}

export interface Platform {
  id: PlatformId
  label: string
  /** Preposição + artigo usada nos textos: "na Shopee", "no Mercado Livre", "no TikTok Shop", "na Amazon". */
  prep: 'na' | 'no'
}

export type CommissionStatus = 'pendente' | 'aprovada' | 'paga' | 'cancelada'

/** Comissão lançada manualmente pelo administrador a partir do painel de cada plataforma. */
export interface Commission {
  id: number
  /** Data de referência (AAAA-MM-DD). */
  date: string
  platform: PlatformId
  productId: string | null
  amountCents: number
  status: CommissionStatus
  notes: string
}

export type PriceRangeId = 'ate-50' | '50-150' | '150-500' | '500-mais'

export interface PriceRange {
  id: PriceRangeId
  label: string
  minCents: number
  maxCents: number | null
}
