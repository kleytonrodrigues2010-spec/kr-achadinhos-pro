import { getPlatform, onPlatform } from '@/data/fixtures'
import { activeAffiliateUrl } from '@/lib/link-validity'
import { formatBRL } from '@/lib/format'
import type { Product } from '@/lib/types'

// URL pública final (GitHub Pages). Ajuste com VITE_SITE_URL se o nome do
// repositório ou o domínio mudar.
export const SITE_URL = (
  import.meta.env.VITE_SITE_URL || 'https://kleytonrodrigues2010-spec.github.io/kr-achadinhos-pro'
).replace(/\/$/, '')

export function productPath(p: Product): string {
  return `/produto/${p.id}`
}

export function whatsappUrl(text: string): string {
  return `https://wa.me/?text=${encodeURIComponent(text)}`
}

export type SocialNetwork = 'whatsapp' | 'instagram' | 'facebook' | 'telegram' | 'x'
export type Tone = 'direto' | 'animado' | 'informativo'

export const networks: { id: SocialNetwork; label: string }[] = [
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'telegram', label: 'Telegram' },
  { id: 'x', label: 'X (Twitter)' },
]

export const tones: { id: Tone; label: string }[] = [
  { id: 'direto', label: 'Direto' },
  { id: 'animado', label: 'Animado' },
  { id: 'informativo', label: 'Informativo' },
]

/**
 * Gera um texto de divulgação a partir dos dados cadastrados do produto.
 * Nunca acrescenta descontos, avaliações ou promessas que não estejam no cadastro,
 * e sempre inclui a identificação de link de afiliado.
 */
export function generateSocialText(
  p: Product,
  network: SocialNetwork,
  tone: Tone,
  origin: string = SITE_URL,
): string {
  const platform = onPlatform(p.platform)
  const price = p.isDemo
    ? `${formatBRL(p.priceCents)} (valor ilustrativo)`
    : formatBRL(p.priceCents)
  const link = activeAffiliateUrl(p) ?? `${origin}${productPath(p)}`
  const bullets = p.highlights.slice(0, 3)
  const bold = (s: string) => (network === 'whatsapp' || network === 'telegram' ? `*${s}*` : s)
  const demoTag = p.isDemo ? '⚠️ Produto demonstrativo — exemplo de texto.\n\n' : ''
  const disclosure =
    network === 'x'
      ? '#publi Link de afiliado.'
      : 'ℹ️ Link de afiliado: posso receber comissão se você comprar, sem custo extra para você. Preço e disponibilidade podem mudar na loja.'

  const opening: Record<Tone, string> = {
    direto: `${bold(p.name)}`,
    animado: `⚡ Achadinho do dia! ${bold(p.name)}`,
    informativo: `🔎 Encontrei este produto ${platform}: ${bold(p.name)}`,
  }

  if (network === 'x') {
    return `${demoTag}${opening[tone]} por ${price} ${platform}.\n${link}\n${disclosure}`
  }

  const lines = [
    demoTag + opening[tone],
    '',
    ...bullets.map((b) => `✅ ${b}`),
    '',
    `💰 ${price} ${platform}`,
    `🛒 ${link}`,
    '',
    disclosure,
  ]
  if (network === 'instagram') {
    lines.push('', '🔗 Link na bio · #KRAchadinhosPRO #achadinhos #publi')
  } else if (network === 'facebook') {
    lines.push('', '#KRAchadinhosPRO #achadinhos')
  }
  return lines.join('\n')
}

export const AFFILIATE_DISCLOSURE =
  'ℹ️ Links de afiliado: posso receber comissão se você comprar, sem custo extra para você. Preço e disponibilidade podem mudar na loja.'

/** Lista de ofertas pronta para enviar pelo WhatsApp (ex.: ofertas do dia). */
export function generateDealsListText(
  list: Product[],
  title: string,
  origin: string = SITE_URL,
): string {
  const items = list.slice(0, 10).map((p) => {
    const label = getPlatform(p.platform)?.label ?? ''
    const price = p.isDemo
      ? `${formatBRL(p.priceCents)} (valor ilustrativo)`
      : formatBRL(p.priceCents)
    return `🔥 *${p.name}*\n💰 ${price} · ${label}\n🛒 ${origin}${productPath(p)}`
  })
  const demo = list.some((p) => p.isDemo)
    ? '⚠️ Lista com produtos demonstrativos — exemplo de texto.\n\n'
    : ''
  return `${demo}⚡ *${title}* — KR Achadinhos PRO\n\n${items.join('\n\n')}\n\n${AFFILIATE_DISCLOSURE}`
}
