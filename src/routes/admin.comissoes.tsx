import { createFileRoute, useRouter } from '@tanstack/react-router'
import { Plus, Trash2 } from 'lucide-react'
import { useMemo, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { PlatformBadge, PlatformMark } from '@/components/platform-badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { platforms } from '@/data/fixtures'
import { filterByMonth, summarizeByPlatform } from '@/lib/commissions'
import { formatBRL } from '@/lib/format'
import { commissionInputSchema, commissionStatuses, parseBRLToCents } from '@/lib/product-input'
import type { CommissionStatus, PlatformId } from '@/lib/types'
import {
  addCommission,
  deleteCommission,
  listAdminProducts,
  listCommissions,
  updateCommissionStatus,
} from '@/lib/data'

export const Route = createFileRoute('/admin/comissoes')({
  loader: async () => {
    const [commissions, products] = await Promise.all([listCommissions(), listAdminProducts()])
    return { commissions, products: products.map((p) => ({ id: p.id, name: p.name, platform: p.platform })) }
  },
  component: AdminCommissions,
})

const NONE = '__nenhum__'

function today() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' })
}

function AdminCommissions() {
  const { commissions, products } = Route.useLoaderData()
  const router = useRouter()
  const [month, setMonth] = useState('')
  const [platform, setPlatform] = useState<PlatformId>('tiktok-shop')
  const [status, setStatus] = useState<CommissionStatus>('pendente')
  const [productId, setProductId] = useState(NONE)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const filtered = useMemo(() => filterByMonth(commissions, month), [commissions, month])
  const totals = summarizeByPlatform(filtered, platforms.map((p) => p.id))
  const productName = (id: string | null) => products.find((p) => p.id === id)?.name

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const parsed = commissionInputSchema.safeParse({
      date: String(f.get('date') ?? ''),
      platform,
      productId: productId === NONE ? '' : productId,
      amountCents: parseBRLToCents(String(f.get('amount') ?? '')) ?? -1,
      status,
      notes: String(f.get('notes') ?? ''),
    })
    if (!parsed.success) {
      setFormError('Confira a data (AAAA-MM-DD) e o valor da comissão.')
      return
    }
    setFormError(null)
    setSaving(true)
    try {
      await addCommission({ data: parsed.data })
      toast.success('Comissão lançada')
      form.reset()
      setProductId(NONE)
      await router.invalidate()
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Não foi possível lançar a comissão.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold">Comissões por plataforma</h1>
          <p className="max-w-2xl text-muted-foreground">
            Lançamentos manuais copiados dos relatórios oficiais da Shopee, do Mercado Livre e do
            TikTok Shop e da Amazon. Nenhum dado é coletado automaticamente das plataformas.
          </p>
        </div>
        <div className="space-y-1">
          <Label htmlFor="mes">Filtrar por mês</Label>
          <Input id="mes" type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="w-44" />
        </div>
      </header>

      <section aria-labelledby="totais" className="overflow-x-auto rounded-2xl border bg-card">
        <h2 id="totais" className="sr-only">Totais por plataforma</h2>
        <table className="w-full min-w-[40rem] text-sm">
          <thead className="border-b text-left text-xs tracking-wider text-muted-foreground uppercase">
            <tr>
              <th className="px-4 py-3">Plataforma</th>
              {commissionStatuses.map((s) => <th key={s.id} className="px-4 py-3 text-right">{s.label}</th>)}
              <th className="px-4 py-3 text-right">Total*</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {platforms.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <PlatformMark platform={p.id} className="size-5" /> {p.label}
                  </span>
                </td>
                {commissionStatuses.map((s) => (
                  <td key={s.id} className="px-4 py-3 text-right tabular-nums">{formatBRL(totals[p.id][s.id])}</td>
                ))}
                <td className="px-4 py-3 text-right font-bold tabular-nums">{formatBRL(totals[p.id].total)}</td>
              </tr>
            ))}
            <tr className="bg-muted/50 font-semibold">
              <td className="px-4 py-3">Todas</td>
              {commissionStatuses.map((s) => (
                <td key={s.id} className="px-4 py-3 text-right tabular-nums">{formatBRL(totals.geral[s.id])}</td>
              ))}
              <td className="px-4 py-3 text-right font-extrabold tabular-nums">{formatBRL(totals.geral.total)}</td>
            </tr>
          </tbody>
        </table>
        <p className="px-4 pb-3 text-xs text-muted-foreground">* Total sem as comissões canceladas.</p>
      </section>

      <section aria-labelledby="lancar" className="rounded-2xl border bg-card p-5">
        <h2 id="lancar" className="mb-4 text-lg font-bold">Lançar comissão</h2>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="c-data">Data</Label>
            <Input id="c-data" name="date" type="date" defaultValue={today()} required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-plat">Plataforma</Label>
            <Select value={platform} onValueChange={(v) => { setPlatform(v as PlatformId); setProductId(NONE) }}>
              <SelectTrigger id="c-plat" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {platforms.map((p) => <SelectItem key={p.id} value={p.id}>{p.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-valor">Valor da comissão (R$)</Label>
            <Input id="c-valor" name="amount" inputMode="decimal" placeholder="0,00" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-status">Status</Label>
            <Select value={status} onValueChange={(v) => setStatus(v as CommissionStatus)}>
              <SelectTrigger id="c-status" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {commissionStatuses.map((s) => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-prod">Produto (opcional)</Label>
            <Select value={productId} onValueChange={setProductId}>
              <SelectTrigger id="c-prod" className="w-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE}>Nenhum / vários</SelectItem>
                {products
                  .filter((p) => p.platform === platform)
                  .map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="c-obs">Observações</Label>
            <Input id="c-obs" name="notes" maxLength={500} placeholder="Ex.: pedido nº, período do relatório" />
          </div>
          {formError && <p role="alert" className="text-sm text-destructive sm:col-span-2 lg:col-span-3">{formError}</p>}
          <div className="sm:col-span-2 lg:col-span-3">
            <Button type="submit" disabled={saving}><Plus /> {saving ? 'Salvando…' : 'Lançar comissão'}</Button>
          </div>
        </form>
      </section>

      <section aria-labelledby="lancamentos">
        <h2 id="lancamentos" className="mb-3 text-lg font-bold">Lançamentos {month && `de ${month}`}</h2>
        {filtered.length === 0 ? (
          <p className="rounded-2xl border border-dashed p-8 text-center text-muted-foreground">Nenhuma comissão lançada.</p>
        ) : (
          <div className="overflow-x-auto rounded-2xl border bg-card">
            <table className="w-full min-w-[44rem] text-sm">
              <thead className="border-b text-left text-xs tracking-wider text-muted-foreground uppercase">
                <tr>
                  <th className="px-4 py-3">Data</th>
                  <th className="px-4 py-3">Plataforma</th>
                  <th className="px-4 py-3">Produto / observações</th>
                  <th className="px-4 py-3 text-right">Valor</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3"><span className="sr-only">Excluir</span></th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 whitespace-nowrap">{c.date.split('-').reverse().join('/')}</td>
                    <td className="px-4 py-3"><PlatformBadge platform={c.platform} /></td>
                    <td className="px-4 py-3">
                      <p>{productName(c.productId) ?? '—'}</p>
                      {c.notes && <p className="text-xs text-muted-foreground">{c.notes}</p>}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatBRL(c.amountCents)}</td>
                    <td className="px-4 py-3">
                      <Select
                        value={c.status}
                        onValueChange={async (v) => {
                          try {
                            await updateCommissionStatus({ data: { id: c.id, status: v as CommissionStatus } })
                            await router.invalidate()
                          } catch {
                            toast.error('Não foi possível alterar o status.')
                          }
                        }}
                      >
                        <SelectTrigger size="sm" className="w-32" aria-label="Status"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {commissionStatuses.map((s) => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Excluir lançamento"
                        onClick={async () => {
                          if (!window.confirm('Excluir este lançamento?')) return
                          try {
                            await deleteCommission({ data: { id: c.id } })
                            await router.invalidate()
                          } catch {
                            toast.error('Não foi possível excluir.')
                          }
                        }}
                      >
                        <Trash2 />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}
