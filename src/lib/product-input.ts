import { z } from 'zod'
import { categories, platforms } from '@/data/fixtures'
import { isAllowedAffiliateUrl, isAllowedImageUrl } from '@/lib/allowed-urls'
import type { CategoryId, CommissionStatus, PlatformId } from '@/lib/types'

const platformIds = platforms.map((p) => p.id) as [PlatformId, ...PlatformId[]]
const categoryIds = categories.map((c) => c.id) as [CategoryId, ...CategoryId[]]

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === '' ? null : v))
    .nullable()

const isoDate = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use o formato AAAA-MM-DD')
  .refine((v) => { const d = new Date(`${v}T12:00:00Z`); return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v }, 'Data inválida')

/** Dados enviados pelo formulário de produto (validados no cliente e no servidor). */
export const productInputSchema = z
  .object({
    id: z.string().trim().max(120).nullable(),
    name: z.string().trim().min(3, 'Informe o nome').max(160),
    category: z.enum(categoryIds),
    platform: z.enum(platformIds),
    priceCents: z.number().int().min(1, 'Informe o preço').max(100_000_000),
    description: z.string().trim().max(2000),
    highlights: z.array(z.string().trim().min(1).max(120)).max(8),
    tags: z.array(z.string().trim().min(1).max(40)).max(20),
    imageUrl: optionalText(1000),
    affiliateUrl: optionalText(1000),
    /** AAAA-MM-DD */
    affiliateLinkCreatedAt: isoDate.nullable(),
    /** AAAA-MM-DD */
    affiliateLinkExpiresAt: isoDate.nullable(),
    compareGroup: optionalText(80),
    featured: z.boolean(),
    dealOfDay: z.boolean(),
    published: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.imageUrl && !isAllowedImageUrl(v.imageUrl)) {
      ctx.addIssue({
        code: 'custom',
        path: ['imageUrl'],
        message:
          'Use uma imagem enviada pelo painel ou uma URL https das CDNs oficiais das plataformas cadastradas.',
      })
    }
    if (v.affiliateUrl && !isAllowedAffiliateUrl(v.affiliateUrl, v.platform)) {
      ctx.addIssue({
        code: 'custom',
        path: ['affiliateUrl'],
        message: 'O link precisa ser https e de um domínio oficial da plataforma escolhida.',
      })
    }
    if (v.published && !v.affiliateUrl) {
      ctx.addIssue({
        code: 'custom',
        path: ['affiliateUrl'],
        message: 'Para publicar, cole o seu link de afiliado. Sem ele, salve como rascunho despublicado.',
      })
    }
    if (v.affiliateUrl && !v.affiliateLinkCreatedAt) {
      ctx.addIssue({
        code: 'custom',
        path: ['affiliateLinkCreatedAt'],
        message: 'Informe a data em que o link foi gerado no painel de afiliados.',
      })
    }
    if (
      v.affiliateLinkCreatedAt &&
      v.affiliateLinkExpiresAt &&
      v.affiliateLinkExpiresAt < v.affiliateLinkCreatedAt
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['affiliateLinkExpiresAt'],
        message: 'O vencimento não pode ser anterior à criação do link.',
      })
    }
  })

export type ProductInput = z.infer<typeof productInputSchema>

export const commissionStatuses: { id: CommissionStatus; label: string }[] = [
  { id: 'pendente', label: 'Pendente' },
  { id: 'aprovada', label: 'Aprovada' },
  { id: 'paga', label: 'Paga' },
  { id: 'cancelada', label: 'Cancelada' },
]

export const commissionInputSchema = z.object({
  date: isoDate,
  platform: z.enum(platformIds),
  productId: optionalText(120),
  amountCents: z.number().int().min(0).max(100_000_000),
  status: z.enum(['pendente', 'aprovada', 'paga', 'cancelada']),
  notes: z.string().trim().max(500),
})

export type CommissionInput = z.infer<typeof commissionInputSchema>

/** Converte "R$ 1.234,56", "1234,56" ou "1234.56" em centavos. */
export function parseBRLToCents(value: string): number | null {
  const clean = value.replace(/[^\d,.-]/g, '')
  if (!clean) return null
  const normalized = clean.includes(',')
    ? clean.replace(/\./g, '').replace(',', '.')
    : clean
  const n = Number(normalized)
  if (!Number.isFinite(n) || n < 0) return null
  return Math.round(n * 100)
}

export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2).replace('.', ',')
}
