import { normalize } from '@/lib/format'
import type { CategoryId, PlatformId } from '@/lib/types'

/**
 * Radar de Promoções KR.
 *
 * Curadoria de TERMOS de busca (não de anúncios): categorias com alta procura
 * e bom potencial de comissão nas três plataformas, levantadas em dez/2026.
 * Nenhum preço, desconto, avaliação ou comissão de produto é inventado aqui:
 * a comissão só vale quando confirmada no painel de afiliado do Kleyton.
 * O radar abre a busca oficial da loja e cria um RASCUNHO no admin; nada é
 * publicado sem o link de afiliado dele, preço e foto confirmados.
 */

export interface RadarOpportunity {
  id: string
  term: string
  platform: PlatformId
  category: CategoryId
  /** Por que esse termo está no radar (linguagem simples). */
  why: string
  /** 1–5: procura estimada pela categoria (curadoria, não dado da loja). */
  demand: number
  /** 1–5: potencial de ganho (categoria que costuma pagar melhor). */
  profit: number
  /**
   * Referência de comissão SOMENTE quando há tabela pública por categoria
   * (Mercado Livre). Mesmo assim é referência: confirmar no painel.
   * `null` = confirmar no painel (Shopee/TikTok variam por produto/vendedor).
   */
  commissionReference: string | null
  tags: string[]
}

const ML_TOP = 'Referência da tabela por categoria: até 16% na venda direta — confirmar no seu painel'
const ML_MID = 'Referência da tabela por categoria: até 12% na venda direta — confirmar no seu painel'
const ML_LOW = 'Referência da tabela por categoria: até 5% na venda direta — confirmar no seu painel'

export const radarOpportunities: RadarOpportunity[] = [
  // ---------- TikTok Shop: produto visual, demonstração rápida ----------
  { id: 'tt-lencol', term: 'jogo de lençol casal queen', platform: 'tiktok-shop', category: 'casa', why: 'Entre os mais vendidos do TikTok Shop no Brasil; casa e organização lideram.', demand: 5, profit: 3, commissionReference: null, tags: ['lençol', 'cama', 'casa'] },
  { id: 'tt-depilador', term: 'depilador elétrico 4 em 1 recarregável', platform: 'tiktok-shop', category: 'beleza', why: 'Beleza com demonstração visual rápida converte muito em vídeo curto.', demand: 5, profit: 4, commissionReference: null, tags: ['depilador', 'beleza'] },
  { id: 'tt-body-splash', term: 'body splash perfume', platform: 'tiktok-shop', category: 'beleza', why: 'Perfumes e body splash estão entre os mais vendidos citados pelo TikTok.', demand: 5, profit: 4, commissionReference: null, tags: ['perfume', 'body splash', 'beleza'] },
  { id: 'tt-garrafa', term: 'garrafa térmica 1 litro', platform: 'tiktok-shop', category: 'academia', why: 'Garrafa térmica vende o ano todo e aparece em vídeo de rotina/treino.', demand: 4, profit: 3, commissionReference: null, tags: ['garrafa', 'térmica', 'treino'] },
  { id: 'tt-organizador', term: 'organizador de gaveta armário', platform: 'tiktok-shop', category: 'casa', why: 'Organização doméstica é fenômeno de venda com vídeo satisfatório.', demand: 4, profit: 3, commissionReference: null, tags: ['organizador', 'casa'] },
  { id: 'tt-smartwatch', term: 'smartwatch relógio inteligente', platform: 'tiktok-shop', category: 'tecnologia', why: 'Smartwatch está entre os mais vendidos; ticket maior compensa.', demand: 4, profit: 3, commissionReference: null, tags: ['smartwatch', 'relógio'] },
  // ---------- Mercado Livre: beleza/moda/esportes pagam mais ----------
  { id: 'ml-escova', term: 'escova secadora modeladora', platform: 'mercado-livre', category: 'beleza', why: 'Beleza é a faixa que mais paga no Mercado Livre e tem procura alta.', demand: 5, profit: 5, commissionReference: ML_TOP, tags: ['escova', 'cabelo', 'beleza'] },
  { id: 'ml-tenis', term: 'tênis corrida masculino feminino', platform: 'mercado-livre', category: 'academia', why: 'Esportes e fitness pagam na faixa mais alta e vendem sempre.', demand: 5, profit: 5, commissionReference: ML_TOP, tags: ['tênis', 'corrida', 'esporte'] },
  { id: 'ml-massageador', term: 'massageador elétrico portátil', platform: 'mercado-livre', category: 'beleza', why: 'Beleza/cuidado pessoal na faixa alta, produto fácil de demonstrar.', demand: 4, profit: 5, commissionReference: ML_TOP, tags: ['massageador', 'beleza'] },
  { id: 'ml-airfryer', term: 'air fryer 4 litros', platform: 'mercado-livre', category: 'cozinha', why: 'Eletroportátil muito procurado; comissão menor, ticket maior.', demand: 5, profit: 3, commissionReference: ML_LOW, tags: ['air fryer', 'cozinha'] },
  { id: 'ml-ferramentas', term: 'kit ferramentas 46 peças', platform: 'mercado-livre', category: 'ferramentas', why: 'Ferramentas pagam faixa intermediária e têm procura constante.', demand: 4, profit: 4, commissionReference: ML_MID, tags: ['ferramentas', 'kit'] },
  { id: 'ml-organizador', term: 'organizador cozinha armário', platform: 'mercado-livre', category: 'casa', why: 'Casa e decoração: faixa intermediária com volume alto.', demand: 4, profit: 4, commissionReference: ML_MID, tags: ['organizador', 'casa', 'cozinha'] },
  // ---------- Shopee: Comissão Extra manda; ordenar por vendas ----------
  { id: 'sh-lencol', term: 'jogo de lençol 400 fios', platform: 'shopee', category: 'casa', why: 'Campeão de buscas na Shopee; confira a Comissão Extra no painel.', demand: 5, profit: 4, commissionReference: null, tags: ['lençol', 'cama', 'casa'] },
  { id: 'sh-escova', term: 'escova secadora', platform: 'shopee', category: 'beleza', why: 'Beleza costuma ter as maiores comissões extras da Shopee.', demand: 5, profit: 4, commissionReference: null, tags: ['escova', 'beleza', 'cabelo'] },
  { id: 'sh-massageador', term: 'massageador elétrico', platform: 'shopee', category: 'beleza', why: 'Alta procura e lojas com Comissão Extra frequente.', demand: 4, profit: 4, commissionReference: null, tags: ['massageador', 'beleza'] },
  { id: 'sh-garrafa', term: 'garrafa térmica', platform: 'shopee', category: 'academia', why: 'Item funcional do dia a dia, volume alto o ano todo.', demand: 4, profit: 3, commissionReference: null, tags: ['garrafa', 'térmica'] },
  { id: 'sh-fita-led', term: 'fita led rgb controle', platform: 'shopee', category: 'casa', why: 'Decoração barata e visual, boa para vídeo de antes/depois.', demand: 4, profit: 3, commissionReference: null, tags: ['led', 'decoração', 'casa'] },
  { id: 'sh-suporte', term: 'suporte celular moto carro', platform: 'shopee', category: 'automotivo', why: 'Acessório útil com procura constante de motoboys e motoristas.', demand: 4, profit: 3, commissionReference: null, tags: ['suporte', 'celular', 'moto'] },
]

/** Nota do radar (0–100): procura pesa 60%, potencial de ganho 40%. */
export function radarScore(o: RadarOpportunity): number {
  return Math.round((o.demand / 5) * 60 + (o.profit / 5) * 40)
}

/** URL de busca oficial da loja para o termo (sem scraping, só abrir a busca). */
export function storeSearchUrl(platform: PlatformId, term: string): string {
  const q = term.trim()
  switch (platform) {
    case 'shopee':
      // ordena por vendas: mostra primeiro o que mais vende
      return `https://shopee.com.br/search?keyword=${encodeURIComponent(q)}&sortBy=sales`
    case 'mercado-livre': {
      const slug = normalize(q).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
      return `https://lista.mercadolivre.com.br/${slug}`
    }
    case 'tiktok-shop':
      return `https://www.tiktok.com/search?q=${encodeURIComponent(q)}`
    case 'amazon':
      return `https://www.amazon.com.br/s?k=${encodeURIComponent(q)}`
  }
}

export interface RadarFilter {
  platform?: PlatformId | 'todas'
  category?: CategoryId | 'todas'
  query?: string
}

export function filterRadar(list: RadarOpportunity[], f: RadarFilter): RadarOpportunity[] {
  const q = normalize(f.query ?? '')
  return list
    .filter((o) => !f.platform || f.platform === 'todas' || o.platform === f.platform)
    .filter((o) => !f.category || f.category === 'todas' || o.category === f.category)
    .filter((o) => !q || normalize(`${o.term} ${o.tags.join(' ')}`).includes(q))
    .sort((a, b) => radarScore(b) - radarScore(a))
}

/** Link direto para criar o RASCUNHO no admin já preenchido (sem publicar). */
export function draftSearchParams(o: RadarOpportunity) {
  return {
    platform: o.platform,
    category: o.category,
    name: o.term,
    tags: o.tags.join(', '),
    rascunho: '1',
  }
}
