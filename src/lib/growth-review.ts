import { isAllowedAffiliateUrl } from './allowed-urls'
import { growthCandidates } from '../data/growth-candidates'
import type { Product } from './types'

export const reviewChecks = [
  'Link gerado no painel e elegibilidade confirmada',
  'Preço final, estoque, variante e frete conferidos',
  'Imagem ou vídeo próprio/autorizado',
  'Canal aprovado e aviso publicitário visível',
] as const
export type ReviewProduct = Product & { published?: boolean }
export function growthReview(products: ReviewProduct[], now = new Date()) {
  return growthCandidates.map((candidate) => {
    const p = products.find((x) => x.id === candidate.id)
    const expiry = p?.affiliateLinkExpiresAt
    const expired =
      !!expiry &&
      (!Number.isFinite(Date.parse(expiry)) ||
        Date.parse(expiry) <= now.getTime())
    const linkReady =
      !!p &&
      !p.isDemo &&
      !!p.affiliateUrl &&
      isAllowedAffiliateUrl(p.affiliateUrl, p.platform) &&
      !expired
    return {
      candidate,
      product: p,
      linkReady,
      status: !p
        ? 'Não encontrado no banco'
        : !linkReady
          ? 'Link pendente ou inválido'
          : p.published === false
            ? 'Rascunho com link'
            : 'Link cadastrado — verificar na loja',
    }
  })
}
export function reviewApproved(linkReady: boolean, checks: boolean[]) {
  return (
    linkReady && checks.length === reviewChecks.length && checks.every(Boolean)
  )
}
export const commercialDays = [
  [
    'Dia 1',
    'Reels',
    'Casa e organização',
    'Como escolher uma luminária com sensor? Confira alimentação, instalação e medidas.',
  ],
  [
    'Dia 2',
    'Carrossel',
    'Verão',
    '3 detalhes de garrafas e copos térmicos: volume, tampa e material.',
  ],
  [
    'Dia 3',
    'Stories',
    'Pesquisa de audiência',
    'Que item facilita sua rotina: cozinha, casa, moto ou papelaria?',
  ],
  [
    'Dia 4',
    'Reels',
    'Casa e cozinha',
    'Antes de comprar um organizador, confira dimensões e material.',
  ],
  [
    'Dia 5',
    'Vídeo próprio',
    'Tecnologia',
    'Fone Bluetooth: compatibilidade, conforto e condições de garantia.',
  ],
  [
    'Dia 6',
    'Carrossel',
    'Volta às aulas',
    'Confira a lista escolar, tamanho da mochila e preço final antes de comprar.',
  ],
  [
    'Dia 7',
    'Reels ou carrossel',
    'Dúvidas reais',
    'Responda à dúvida mais frequente registrada na semana e confira as métricas.',
  ],
] as const
