import { useRouter } from '@tanstack/react-router'
import { AlertTriangle, ImageUp, Loader2, Save, Trash2 } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { formatDateBR } from '@/components/link-status-badge'
import { PlatformMark } from '@/components/platform-badge'
import { ProductVisual } from '@/components/product-visual'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { categories, platforms } from '@/data/fixtures'
import { affiliateHosts, isAllowedImageUrl } from '@/lib/allowed-urls'
import { defaultExpiry, TIKTOK_LINK_VALIDITY_DAYS } from '@/lib/link-validity'
import {
  centsToInput,
  parseBRLToCents,
  productInputSchema,
  type ProductInput,
} from '@/lib/product-input'
import type { CategoryId, PlatformId, Product } from '@/lib/types'
import { deleteProduct, saveProduct, uploadProductImage } from '@/lib/data'

type Initial = (Product & { published: boolean }) | null

function isoToDateInput(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  // registros legados podem trazer datas ilegíveis: trata como vazio
  if (Number.isNaN(d.getTime())) return ''
  // data no fuso de Brasília, formato AAAA-MM-DD
  return d.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' })
}

/** AAAA-MM-DD → ISO, ou null quando o texto não é uma data válida. */
function dateInputToIso(v: string): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return null
  const d = new Date(`${v}T00:00:00-03:00`)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

function todayInput(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' })
}

export interface ProductPrefill {
  platform?: string
  category?: string
  name?: string
  tags?: string
  rascunho?: string
}

export function ProductForm({ initial, prefill }: { initial: Initial; prefill?: ProductPrefill }) {
  const prefillPlatform = platforms.some((p) => p.id === prefill?.platform)
    ? (prefill!.platform as PlatformId)
    : undefined
  const prefillCategory = categories.some((c) => c.id === prefill?.category)
    ? (prefill!.category as CategoryId)
    : undefined
  // Registros antigos podem vir do banco com plataforma/categoria vazias ou
  // fora da lista atual: valida contra a lista antes de usar, senão o
  // formulário quebra ao montar (ex.: affiliateHosts[platform] indefinido).
  const initialPlatform = platforms.some((p) => p.id === initial?.platform)
    ? (initial!.platform as PlatformId)
    : undefined
  const initialCategory = categories.some((c) => c.id === initial?.category)
    ? (initial!.category as CategoryId)
    : undefined
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)
  const [platform, setPlatform] = useState<PlatformId>(initialPlatform ?? prefillPlatform ?? 'tiktok-shop')
  const [category, setCategory] = useState<CategoryId>(initialCategory ?? prefillCategory ?? 'tecnologia')
  const [name, setName] = useState(initial?.name ?? prefill?.name ?? '')
  const [price, setPrice] = useState(initial ? centsToInput(initial.priceCents) : '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [highlights, setHighlights] = useState(
    Array.isArray(initial?.highlights) ? initial.highlights.join('\n') : '',
  )
  const [tags, setTags] = useState(
    Array.isArray(initial?.tags) ? initial.tags.join(', ') : (prefill?.tags ?? ''),
  )
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? '')
  const [imageAuthorized, setImageAuthorized] = useState(!!initial?.imageUrl)
  const [affiliateUrl, setAffiliateUrl] = useState(initial?.affiliateUrl ?? '')
  const [createdAt, setCreatedAt] = useState(
    isoToDateInput(initial?.affiliateLinkCreatedAt ?? null) || todayInput(),
  )
  const [expiresAt, setExpiresAt] = useState(
    initialPlatform === 'tiktok-shop' ? '' : isoToDateInput(initial?.affiliateLinkExpiresAt ?? null),
  )
  const [compareGroup, setCompareGroup] = useState(initial?.compareGroup ?? '')
  const [featured, setFeatured] = useState(initial?.featured ?? false)
  const [dealOfDay, setDealOfDay] = useState(initial?.dealOfDay ?? false)
  const [published, setPublished] = useState(initial?.published ?? prefill?.rascunho !== '1')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const isTikTok = platform === 'tiktok-shop'
  const createdIso = dateInputToIso(createdAt)
  const computedExpiry =
    affiliateUrl && createdIso
      ? defaultExpiry(platform, createdIso, expiresAt ? dateInputToIso(expiresAt) : null)
      : null

  // pré-visualização do cartão com os dados atuais do formulário
  const previewProduct: Product = {
    id: initial?.id ?? 'novo',
    name: name || 'Nome do produto',
    category,
    platform,
    priceCents: parseBRLToCents(price) ?? 0,
    description,
    highlights: [],
    tags: [],
    imageUrl: imageUrl && isAllowedImageUrl(imageUrl) ? imageUrl : null,
    affiliateUrl: affiliateUrl || null,
    affiliateLinkCreatedAt: null,
    affiliateLinkExpiresAt: computedExpiry,
    compareGroup: null,
    featured,
    dealOfDay,
    isDemo: false,
    updatedAt: new Date().toISOString(),
  }

  async function upload(file: File) {
    setUploading(true)
    try {
      const url = await uploadProductImage(file)
      setImageUrl(url)
      setImageAuthorized(true)
      toast.success('Imagem enviada')
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Falha no envio da imagem')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const priceCents = parseBRLToCents(price)
    const input: ProductInput = {
      id: initial?.id ?? null,
      name,
      category,
      platform,
      priceCents: priceCents ?? 0,
      description,
      highlights: highlights.split('\n').map((h) => h.trim()).filter(Boolean),
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
      imageUrl: imageUrl.trim() || null,
      affiliateUrl: affiliateUrl.trim() || null,
      affiliateLinkCreatedAt: affiliateUrl.trim() ? createdAt || null : null,
      affiliateLinkExpiresAt: affiliateUrl.trim() && !isTikTok ? expiresAt || null : null,
      compareGroup: compareGroup.trim() || null,
      featured,
      dealOfDay,
      published,
    }
    const parsed = productInputSchema.safeParse(input)
    const next: Record<string, string> = {}
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form')
        next[key] ??= issue.message
      }
    }
    if (input.imageUrl && !imageAuthorized) {
      next.imageAuthorized = 'Confirme que você tem autorização para usar esta imagem.'
    }
    setErrors(next)
    if (Object.keys(next).length > 0 || !parsed.success) {
      toast.error('Revise os campos destacados.')
      return
    }
    setSaving(true)
    try {
      const { id } = await saveProduct({ data: parsed.data })
      toast.success(initial ? 'Produto atualizado' : 'Produto cadastrado')
      await router.invalidate()
      await router.navigate({ to: '/admin/produtos', search: { salvo: id } })
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Não foi possível salvar.')
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    if (!initial) return
    if (!window.confirm(`Excluir “${initial.name}”? Esta ação não pode ser desfeita.`)) return
    try {
      await deleteProduct({ data: { id: initial.id } })
      toast.success('Produto excluído')
      await router.invalidate()
      await router.navigate({ to: '/admin/produtos', search: {} })
    } catch {
      toast.error('Não foi possível excluir.')
    }
  }

  const err = (k: string) =>
    errors[k] ? (
      <p className="text-sm text-destructive" role="alert">{errors[k]}</p>
    ) : null

  return (
    <form onSubmit={submit} noValidate className="grid gap-8 lg:grid-cols-[1fr_18rem]">
      <div className="space-y-8">
        <Fieldset title="Plataforma e produto">
          <div className="space-y-2">
            <span className="text-sm font-medium" id="plataforma-label">Plataforma</span>
            <div role="radiogroup" aria-labelledby="plataforma-label" className="grid gap-2 sm:grid-cols-3">
              {platforms.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  role="radio"
                  aria-checked={platform === p.id}
                  onClick={() => setPlatform(p.id)}
                  className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2.5 text-sm font-semibold transition-colors hover:border-neon/60 aria-checked:border-neon aria-checked:ring-2 aria-checked:ring-neon/30"
                >
                  <PlatformMark platform={p.id} className="size-6" /> {p.label}
                </button>
              ))}
            </div>
          </div>
          <Field id="nome" label="Nome do produto" error={err('name')}>
            <Input id="nome" value={name} onChange={(e) => setName(e.target.value)} maxLength={160} aria-invalid={!!errors.name} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="categoria" label="Categoria">
              <Select value={category} onValueChange={(v) => setCategory(v as CategoryId)}>
                <SelectTrigger id="categoria" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </Field>
            <Field id="preco" label="Preço atual na loja (R$)" hint="Copie o valor exibido na página oficial." error={err('priceCents')}>
              <Input id="preco" inputMode="decimal" placeholder="0,00" value={price} onChange={(e) => setPrice(e.target.value)} aria-invalid={!!errors.priceCents} />
            </Field>
          </div>
          <Field id="descricao" label="Descrição" error={err('description')}>
            <Textarea id="descricao" rows={4} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={2000} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="destaques" label="Destaques (um por linha)" hint="Somente características confirmadas." error={err('highlights')}>
              <Textarea id="destaques" rows={4} value={highlights} onChange={(e) => setHighlights(e.target.value)} />
            </Field>
            <Field id="tags" label="Palavras-chave (separadas por vírgula)" hint="Ajudam a busca do catálogo." error={err('tags')}>
              <Textarea id="tags" rows={4} value={tags} onChange={(e) => setTags(e.target.value)} />
            </Field>
          </div>
        </Fieldset>

        <Fieldset title="Link oficial de afiliado">
          <Field
            id="link"
            label="Link de afiliado"
            hint={`Domínios aceitos: ${(affiliateHosts[platform] ?? []).join(', ')} (https).`}
            error={err('affiliateUrl')}
          >
            <Input id="link" type="url" placeholder="https://" value={affiliateUrl} onChange={(e) => setAffiliateUrl(e.target.value)} aria-invalid={!!errors.affiliateUrl} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="criado" label="Data em que o link foi gerado" error={err('affiliateLinkCreatedAt')}>
              <Input id="criado" type="date" value={createdAt} max={todayInput()} onChange={(e) => setCreatedAt(e.target.value)} />
            </Field>
            {isTikTok ? (
              <div className="space-y-2">
                <span className="text-sm font-medium">Vencimento</span>
                <p className="flex h-9 items-center rounded-md border bg-muted px-3 text-sm">
                  {computedExpiry ? formatDateBR(computedExpiry) : '—'}
                </p>
                <p className="text-xs text-muted-foreground">
                  Calculado automaticamente: {TIKTOK_LINK_VALIDITY_DAYS} dias após a criação.
                </p>
              </div>
            ) : (
              <Field id="vence" label="Vencimento (opcional)" hint="Deixe em branco se o link não vence." error={err('affiliateLinkExpiresAt')}>
                <Input id="vence" type="date" value={expiresAt} min={createdAt} onChange={(e) => setExpiresAt(e.target.value)} />
              </Field>
            )}
          </div>
          {isTikTok && (
            <p className="flex items-start gap-2 rounded-lg border border-gold/40 bg-gold/10 p-3 text-xs">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-gold" aria-hidden />
              Links do TikTok Shop vencem em {TIKTOK_LINK_VALIDITY_DAYS} dias. O painel avisa antes do vencimento e o
              botão “Comprar no TikTok Shop” é desativado quando o prazo acaba.
            </p>
          )}
        </Fieldset>

        <Fieldset title="Imagem real do produto">
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              id="arquivo"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) void upload(f)
              }}
            />
            <Button type="button" variant="outline" disabled={uploading} onClick={() => fileRef.current?.click()}>
              {uploading ? <Loader2 className="animate-spin" /> : <ImageUp />}
              {uploading ? 'Enviando…' : 'Enviar imagem (até 4 MB)'}
            </Button>
            {imageUrl && (
              <Button type="button" variant="ghost" onClick={() => setImageUrl('')}>
                Remover imagem
              </Button>
            )}
          </div>
          <Field
            id="imagem"
            label="ou URL da imagem oficial"
            hint="Aceitas: imagens enviadas acima ou URLs https das CDNs da Shopee (susercontent.com), Mercado Livre (mlstatic.com) e TikTok Shop (ibyteimg.com, tiktokcdn.com)."
            error={err('imageUrl')}
          >
            <Input id="imagem" placeholder="https://" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} aria-invalid={!!errors.imageUrl} />
          </Field>
          <label className="flex items-start gap-2 text-sm">
            <Checkbox checked={imageAuthorized} onCheckedChange={(v) => setImageAuthorized(v === true)} className="mt-0.5" />
            <span>
              Confirmo que a imagem é minha ou que tenho autorização para usá-la (por exemplo, a imagem oficial
              disponibilizada pelo programa de afiliados).
            </span>
          </label>
          {err('imageAuthorized')}
        </Fieldset>

        <Fieldset title="Comparador e exibição">
          <Field
            id="grupo"
            label="Código de comparação (opcional)"
            hint="Use o mesmo código no mesmo produto cadastrado em outras plataformas, ex.: fone-marca-modelo."
            error={err('compareGroup')}
          >
            <Input id="grupo" value={compareGroup} onChange={(e) => setCompareGroup(e.target.value)} maxLength={80} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Toggle id="destaque" label="Destaque na página inicial" checked={featured} onChange={setFeatured} />
            <Toggle id="oferta" label="Oferta do dia" checked={dealOfDay} onChange={setDealOfDay} />
            <Toggle id="publicado" label="Publicado no site" checked={published} onChange={setPublished} />
          </div>
        </Fieldset>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className="overflow-hidden rounded-2xl border bg-card">
          <ProductVisual product={previewProduct} width={400} />
          <div className="space-y-1 p-4 text-sm">
            <p className="font-semibold">{previewProduct.name}</p>
            <p className="text-muted-foreground">Pré-visualização da imagem</p>
          </div>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={saving || uploading}>
          {saving ? <Loader2 className="animate-spin" /> : <Save />}
          {saving ? 'Salvando…' : initial ? 'Salvar alterações' : 'Cadastrar produto'}
        </Button>
        {initial && (
          <Button type="button" variant="outline" className="w-full text-destructive" onClick={remove}>
            <Trash2 /> Excluir produto
          </Button>
        )}
      </aside>
    </form>
  )
}

function Fieldset({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-4 rounded-2xl border bg-card p-5">
      <legend className="px-1 text-base font-bold">{title}</legend>
      {children}
    </fieldset>
  )
}

function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error}
    </div>
  )
}

function Toggle({
  id,
  label,
  checked,
  onChange,
}: {
  id: string
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <label htmlFor={id} className="flex items-center justify-between gap-3 rounded-xl border bg-background px-3 py-2.5 text-sm">
      {label}
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </label>
  )
}
