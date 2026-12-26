import { getCategory, onPlatform } from '@/data/fixtures'
import { formatBRL } from '@/lib/format'
import type { Product } from '@/lib/types'

export type VideoFormat = 'tiktok' | 'reels' | 'shorts'
export type VideoDuration = 15 | 30 | 60
export type VideoStyle = 'achadinho' | 'problema-solucao' | 'unboxing'

export const videoFormats: { id: VideoFormat; label: string }[] = [
  { id: 'tiktok', label: 'TikTok' },
  { id: 'reels', label: 'Instagram Reels' },
  { id: 'shorts', label: 'YouTube Shorts' },
]

export const videoDurations: { id: `${VideoDuration}`; label: string }[] = [
  { id: '15', label: '15 s' },
  { id: '30', label: '30 s' },
  { id: '60', label: '60 s' },
]

export const videoStyles: { id: VideoStyle; label: string }[] = [
  { id: 'achadinho', label: 'Achadinho rápido' },
  { id: 'problema-solucao', label: 'Problema → solução' },
  { id: 'unboxing', label: 'Unboxing / primeiras impressões' },
]

export interface VideoScene {
  /** Intervalo de tempo, ex.: "0–3 s". */
  time: string
  /** O que aparece na tela (cena e texto sobreposto). */
  visual: string
  /** Fala / narração sugerida. */
  speech: string
}

export interface VideoScript {
  title: string
  scenes: VideoScene[]
  caption: string
  hashtags: string[]
  /** Lembretes de transparência e boas práticas. */
  notes: string[]
}

const ctaByFormat: Record<VideoFormat, string> = {
  tiktok: 'O link está na bio ou na sacolinha do vídeo, quando disponível.',
  reels: 'O link está na bio e nos stories.',
  shorts: 'O link está na descrição e no comentário fixado.',
}

const brandedContentTip: Record<VideoFormat, string> = {
  tiktok: 'Ative a opção “Conteúdo de marca” / divulgação comercial ao publicar no TikTok.',
  reels: 'Use o rótulo “Parceria paga” ou deixe #publi visível na legenda do Instagram.',
  shorts: 'Marque “Inclui promoção paga” nas configurações do vídeo no YouTube.',
}

/**
 * Monta um roteiro de vídeo curto usando apenas os dados cadastrados do produto.
 * Não acrescenta descontos, avaliações, depoimentos ou resultados que não estejam no
 * cadastro, e sempre inclui a identificação de publicidade / link de afiliado.
 */
export function generateVideoScript(
  p: Product,
  format: VideoFormat,
  duration: VideoDuration,
  style: VideoStyle,
): VideoScript {
  const where = onPlatform(p.platform)
  const category = getCategory(p.category)?.label ?? 'achadinhos'
  const price = p.isDemo
    ? `${formatBRL(p.priceCents)} (valor ilustrativo)`
    : formatBRL(p.priceCents)
  const highlights = p.highlights.length > 0 ? p.highlights : ['Confira os detalhes na loja']
  // quantos destaques cabem no tempo escolhido
  const shown = highlights.slice(0, duration === 15 ? 1 : duration === 30 ? 2 : 3)

  const hook: Record<VideoStyle, VideoScene> = {
    achadinho: {
      time: '0–3 s',
      visual: `Produto em destaque na mão, texto na tela: “Achadinho ${where}”`,
      speech: `Olha esse achadinho que encontrei ${where}!`,
    },
    'problema-solucao': {
      time: '0–3 s',
      visual: 'Mostre a situação do dia a dia que o produto resolve, texto na tela: “Isso já aconteceu com você?”',
      speech: 'Sabe aquela situação chata do dia a dia? Olha o que pode ajudar.',
    },
    unboxing: {
      time: '0–3 s',
      visual: 'Caixa ou embalagem fechada, texto na tela: “Abrindo comigo?”',
      speech: `Chegou! Vamos abrir juntos este ${p.name.replace(/\s*\(exemplo\)\s*/i, '')}.`,
    },
  }

  const scenes: VideoScene[] = [hook[style]]

  const middleStart = 3
  const middleEnd = duration === 15 ? 10 : duration === 30 ? 22 : 40
  const step = Math.max(1, Math.floor((middleEnd - middleStart) / (shown.length + 1)))
  let t = middleStart

  scenes.push({
    time: `${t}–${t + step} s`,
    visual: style === 'unboxing' ? 'Retire o produto da embalagem e mostre de perto' : 'Close no produto, de vários ângulos',
    speech: `Este é o ${p.name.replace(/\s*\(exemplo\)\s*/i, '')}, da categoria ${category.toLowerCase()}.`,
  })
  t += step

  for (const h of shown) {
    scenes.push({
      time: `${t}–${t + step} s`,
      visual: `Demonstre na prática: “${h}” (texto na tela)`,
      speech: `${h}.`,
    })
    t += step
  }

  if (duration === 60) {
    scenes.push({
      time: `${t}–50 s`,
      visual: 'Mostre o produto em uso real, sem cortes exagerados',
      speech: 'Mostrando como ele fica no uso de verdade, sem filtro.',
    })
    t = 50
  }

  scenes.push({
    time: `${t}–${duration - 3} s`,
    visual: `Preço na tela: ${price} ${where}`,
    speech: `No momento do cadastro estava ${price} ${where}. Confira o valor atualizado na loja.`,
  })
  scenes.push({
    time: `${duration - 3}–${duration} s`,
    visual: 'Texto na tela: “#publi · link de afiliado”',
    speech: `${ctaByFormat[format]} É link de afiliado: posso ganhar comissão, sem custo extra pra você.`,
  })

  const hashtags = ['#publi', '#achadinhos', '#KRAchadinhosPRO', `#${normalizeTag(category)}`]
  if (p.platform === 'tiktok-shop') hashtags.push('#TikTokShop')
  if (p.platform === 'shopee') hashtags.push('#Shopee')
  if (p.platform === 'mercado-livre') hashtags.push('#MercadoLivre')
  if (p.platform === 'amazon') hashtags.push('#Amazon')

  const caption = [
    p.isDemo ? '⚠️ Produto demonstrativo — roteiro de exemplo.' : null,
    `${p.name} ${where} 🛒`,
    shown.map((h) => `✅ ${h}`).join(' '),
    `💰 ${price} (confira o preço atual na loja)`,
    ctaByFormat[format],
    'Link de afiliado: posso receber comissão pelas compras, sem custo extra para você.',
    hashtags.join(' '),
  ]
    .filter(Boolean)
    .join('\n')

  return {
    title: `${videoFormats.find((f) => f.id === format)?.label} · ${duration} s · ${videoStyles.find((s) => s.id === style)?.label}`,
    scenes,
    caption,
    hashtags,
    notes: [
      brandedContentTip[format],
      'Fale apenas o que você comprovou com o produto; não prometa resultados nem cite descontos que não estejam na loja.',
      'Grave com o produto real e não use vídeos ou fotos de outros criadores sem autorização.',
    ],
  }
}

function normalizeTag(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase()
}

/** Versão em texto corrido para copiar e colar. */
export function videoScriptToText(s: VideoScript): string {
  return [
    `🎬 Roteiro — ${s.title}`,
    '',
    ...s.scenes.map((sc) => `[${sc.time}]\n🎥 ${sc.visual}\n🗣️ ${sc.speech}`),
    '',
    '📝 Legenda:',
    s.caption,
    '',
    '📌 Lembretes:',
    ...s.notes.map((n) => `• ${n}`),
  ].join('\n')
}
