import { seedProducts } from '@/data/seed-products'
import { catalogPlatform, catalogUsesReserve, classifyCatalogRow, type CatalogIssue } from '@/lib/catalog-compat'
import { mapCommissionRow, type CommissionRow } from '@/lib/commissions'
import { normalizeGroup } from '@/lib/compare'
import { normalize } from '@/lib/format'
import { defaultExpiry } from '@/lib/link-validity'
import {
  commissionInputSchema,
  productInputSchema,
  type CommissionInput,
  type ProductInput,
} from '@/lib/product-input'
import { PRODUCT_IMAGES_BUCKET, requireSupabase, supabase } from '@/lib/supabase'
import type {
  Commission,
  CommissionStatus,
  Product,
} from '@/lib/types'

export interface AdminProduct extends Product {
  published: boolean
  createdAt: string
}

export interface AdminSession {
  email: string | null
  name: string | null
  isAdmin: boolean
}

interface ProductRow {
  id: string
  name: string
  category: string
  platform: string
  price_cents: number | null
  description: string
  highlights: string[] | null
  tags: string[] | null
  image_url: string | null
  affiliate_url: string | null
  affiliate_link_created_at: string | null
  affiliate_link_expires_at: string | null
  compare_group: string | null
  featured: boolean
  deal_of_day: boolean
  published: boolean
  created_at: string
  updated_at: string
}

export interface CatalogExcluded { id: string; name: string; platform: string; category: string; issues: CatalogIssue[] }
export interface AdminCatalogReview { products: AdminProduct[]; excluded: CatalogExcluded[] }

function rowToProduct(r: ProductRow): AdminProduct | null {
  const compat = classifyCatalogRow(r)
  if (!compat.compatible) return null
  return {
    id: r.id,
    name: r.name,
    category: compat.category,
    platform: compat.platform,
    priceCents: compat.priceCents,
    description: r.description ?? '',
    highlights: Array.isArray(r.highlights) ? r.highlights.filter((v) => typeof v === 'string') : [],
    tags: Array.isArray(r.tags) ? r.tags.filter((v) => typeof v === 'string') : [],
    imageUrl: r.image_url,
    affiliateUrl: r.affiliate_url,
    affiliateLinkCreatedAt: r.affiliate_link_created_at,
    affiliateLinkExpiresAt: r.affiliate_link_expires_at,
    compareGroup: r.compare_group,
    featured: r.featured,
    dealOfDay: r.deal_of_day,
    isDemo: false,
    published: r.published,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }
}

function toPublic(p: AdminProduct): Product {
  return {
    id: p.id, name: p.name, category: p.category, platform: p.platform,
    priceCents: p.priceCents, description: p.description, highlights: p.highlights,
    tags: p.tags, imageUrl: p.imageUrl, affiliateUrl: p.affiliateUrl,
    affiliateLinkCreatedAt: p.affiliateLinkCreatedAt,
    affiliateLinkExpiresAt: p.affiliateLinkExpiresAt, compareGroup: p.compareGroup,
    featured: p.featured, dealOfDay: p.dealOfDay, isDemo: p.isDemo, updatedAt: p.updatedAt,
  }
}

/* ---------------- Catálogo público ---------------- */

/** Mescla Supabase + reserva local sem duplicar (por id ou link de afiliado). */
export function mergeCatalog(remote: Product[], local: Product[] = seedProducts): Product[] {
  const ids = new Set(remote.map((p) => p.id))
  const urls = new Set(remote.map((p) => p.affiliateUrl).filter(Boolean))
  return [...remote, ...local.filter((p) => !ids.has(p.id) && !(p.affiliateUrl && urls.has(p.affiliateUrl)))]
}


const useReserve = () => catalogUsesReserve(import.meta.env.VITE_KR_CATALOG_MODE)

async function realPublished(): Promise<Product[]> {
  if (!supabase) return useReserve() ? seedProducts : []
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('published', true)
    .order('updated_at', { ascending: false })
  if (error) {
    // mantém a vitrine no ar com a reserva se o Supabase estiver indisponível
    console.error('Falha ao carregar produtos do Supabase', error)
    return useReserve() ? seedProducts : []
  }
  const remote = (data as ProductRow[]).map(rowToProduct).filter((p): p is AdminProduct => p !== null).map(toPublic)
  return useReserve() ? mergeCatalog(remote) : remote
}

/** Catálogo público: só produtos reais publicados (Marco 8 — sem demonstrativos). */
export async function getCatalog(): Promise<{ products: Product[] }> {
  const real = await realPublished()
  return { products: real }
}

export async function getCatalogProduct({
  data,
}: {
  data: { id: string }
}): Promise<Product | null> {
  if (!supabase) return useReserve() ? seedProducts.find((p) => p.id === data.id) ?? null : null
  const { data: row, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', data.id)
    .eq('published', true)
    .maybeSingle()
  if (error) {
    console.error('Falha ao carregar produto do Supabase', error)
    return useReserve() ? seedProducts.find((p) => p.id === data.id) ?? null : null
  }
  const product = row ? rowToProduct(row as ProductRow) : null
  return product ? toPublic(product) : null
}

/* ---------------- Sessão / admin (Supabase Auth) ---------------- */

export async function getAdminSession(): Promise<AdminSession | null> {
  if (!supabase) return null
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null
  // A decisão do painel segue a allowlist protegida por RLS, não metadados locais.
  let isAdmin = false
  if (user.email) {
    const { data, error } = await supabase
      .from('admin_users')
      .select('email')
      .eq('email', user.email.toLowerCase())
      .maybeSingle()
    isAdmin = !error && !!data
  }
  return {
    email: user.email ?? null,
    name: (user.user_metadata?.name as string | undefined) ?? null,
    isAdmin,
  }
}

async function requireAdmin() {
  const session = await getAdminSession()
  if (!session) throw new Error('Faça login para continuar.')
  if (!session.isAdmin) throw new Error('Acesso restrito a administradores.')
  return session
}

export async function signIn(email: string, password: string) {
  const { error } = await requireSupabase().auth.signInWithPassword({ email, password })
  if (error) throw error
}

export async function signOut() {
  await supabase?.auth.signOut()
}

export async function requestPasswordRecovery(email: string) {
  const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}entrar`
  const { error } = await requireSupabase().auth.resetPasswordForEmail(email, { redirectTo })
  if (error) throw error
}

export async function updatePassword(password: string) {
  const { error } = await requireSupabase().auth.updateUser({ password })
  if (error) throw error
}

/* ---------------- Produtos (admin) ---------------- */

export async function listAdminCatalogReview(): Promise<AdminCatalogReview> {
  await requireAdmin()
  const { data, error } = await requireSupabase()
    .from('products')
    .select('*')
    .order('updated_at', { ascending: false })
  if (error) throw new Error(error.message)
  const products: AdminProduct[] = []
  const excluded: CatalogExcluded[] = []
  for (const row of data as ProductRow[]) {
    const compat = classifyCatalogRow(row)
    if (!compat.compatible) {
      excluded.push({ id: row.id, name: row.name, platform: row.platform, category: row.category, issues: compat.issues })
      continue
    }
    const mapped = rowToProduct(row)
    if (mapped) products.push(mapped)
  }
  return { products, excluded }
}

export async function listAdminProducts(): Promise<AdminProduct[]> {
  return (await listAdminCatalogReview()).products
}

export async function getAdminProduct({
  data,
}: {
  data: { id: string }
}): Promise<AdminProduct | null> {
  await requireAdmin()
  const { data: row, error } = await requireSupabase()
    .from('products')
    .select('*')
    .eq('id', data.id)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return row ? rowToProduct(row as ProductRow) : null
}

function slugify(text: string): string {
  return normalize(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

/** AAAA-MM-DD → instante à meia-noite no horário de Brasília. */
function dateToInstant(v: string | null): string | null {
  return v ? new Date(`${v}T00:00:00-03:00`).toISOString() : null
}

export async function saveProduct({
  data,
}: {
  data: ProductInput
}): Promise<{ id: string }> {
  await requireAdmin()
  const input = productInputSchema.parse(data)
  const createdAt = dateToInstant(input.affiliateLinkCreatedAt)
  const expiresIso = defaultExpiry(
    input.platform,
    createdAt,
    dateToInstant(input.affiliateLinkExpiresAt),
  )
  const values = {
    name: input.name,
    category: input.category,
    platform: input.platform,
    price_cents: input.priceCents,
    description: input.description,
    highlights: input.highlights,
    tags: input.tags,
    image_url: input.imageUrl,
    affiliate_url: input.affiliateUrl,
    affiliate_link_created_at: input.affiliateUrl ? createdAt : null,
    affiliate_link_expires_at: input.affiliateUrl ? expiresIso : null,
    compare_group: input.compareGroup ? normalizeGroup(input.compareGroup) || null : null,
    featured: input.featured,
    deal_of_day: input.dealOfDay,
    published: input.published,
    updated_at: new Date().toISOString(),
  }
  const client = requireSupabase()
  if (input.id) {
    const { data: row, error } = await client
      .from('products')
      .update(values)
      .eq('id', input.id)
      .select('id')
      .maybeSingle()
    if (error) throw new Error(error.message)
    if (!row) throw new Error('Produto não encontrado.')
    return { id: row.id as string }
  }
  const id = `${slugify(input.name) || 'produto'}-${crypto.randomUUID().slice(0, 6)}`
  const { data: row, error } = await client
    .from('products')
    .insert({ id, ...values })
    .select('id')
    .single()
  if (error) throw new Error(error.message)
  return { id: row.id as string }
}

export async function deleteProduct({ data }: { data: { id: string } }) {
  await requireAdmin()
  const client = requireSupabase()
  const { data: row, error } = await client
    .from('products')
    .delete()
    .eq('id', data.id)
    .select('image_url')
    .maybeSingle()
  if (error) throw new Error(error.message)
  const imageUrl = (row as { image_url: string | null } | null)?.image_url
  const marker = `/storage/v1/object/public/${PRODUCT_IMAGES_BUCKET}/`
  if (imageUrl?.includes(marker)) {
    const path = decodeURIComponent(imageUrl.split(marker)[1] ?? '')
    if (path) await client.storage.from(PRODUCT_IMAGES_BUCKET).remove([path])
  }
  return { ok: true }
}

/** Upload de imagem para o Supabase Storage (bucket product-images). */
export async function uploadProductImage(file: File): Promise<string> {
  await requireAdmin()
  const types: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'image/gif': 'gif',
  }
  if (file.size === 0) throw new Error('Selecione uma imagem.')
  if (file.size > 4 * 1024 * 1024) throw new Error('A imagem deve ter no máximo 4 MB.')
  const ext = types[file.type]
  if (!ext) throw new Error('Use JPG, PNG, WebP ou GIF.')
  const client = requireSupabase()
  const path = `${crypto.randomUUID()}.${ext}`
  const { error } = await client.storage
    .from(PRODUCT_IMAGES_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: false })
  if (error) throw new Error(error.message)
  return client.storage.from(PRODUCT_IMAGES_BUCKET).getPublicUrl(path).data.publicUrl
}

/* ---------------- Comissões (admin) ---------------- */

export async function listCommissions(): Promise<Commission[]> {
  await requireAdmin()
  const { data, error } = await requireSupabase()
    .from('commissions')
    .select('*')
    .order('date', { ascending: false })
    .order('id', { ascending: false })
  if (error) throw new Error(error.message)
  return (data as CommissionRow[]).map(mapCommissionRow)
}

export async function addCommission({ data }: { data: CommissionInput }) {
  await requireAdmin()
  const input = commissionInputSchema.parse(data)
  if (input.productId) {
    const { data: product, error } = await requireSupabase().from('products').select('platform').eq('id', input.productId).maybeSingle()
    if (error || !product || catalogPlatform(product.platform as string) !== input.platform) {
      throw new Error('Selecione um produto da mesma plataforma da comissão.')
    }
  }
  const { data: row, error } = await requireSupabase()
    .from('commissions')
    .insert({
      date: input.date,
      platform: input.platform,
      product_id: input.productId,
      amount_cents: input.amountCents,
      status: input.status,
      notes: input.notes,
    })
    .select('id')
    .single()
  if (error) throw new Error(error.message)
  return { id: row.id as number }
}

export async function updateCommissionStatus({
  data,
}: {
  data: { id: number; status: CommissionStatus }
}) {
  await requireAdmin()
  const { data: row, error } = await requireSupabase()
    .from('commissions')
    .update({ status: data.status })
    .eq('id', data.id)
    .select('id').maybeSingle()
  if (error) throw new Error(error.message)
  if (!row) throw new Error('Comissão não encontrada ou acesso negado.')
  return { ok: true }
}

export async function deleteCommission({ data }: { data: { id: number } }) {
  await requireAdmin()
  const { data: row, error } = await requireSupabase().from('commissions').delete().eq('id', data.id).select('id').maybeSingle()
  if (error) throw new Error(error.message)
  if (!row) throw new Error('Comissão não encontrada ou acesso negado.')
  return { ok: true }
}
