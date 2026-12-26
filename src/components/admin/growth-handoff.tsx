import { useState } from 'react'
import { Download, Rocket } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { AdminProduct } from '@/lib/data'
import { formatBRL } from '@/lib/format'
import {
  fromSiteProduct,
  makeHandoff,
  type HandoffCandidate,
} from '../../../growth-studio/handoff.mjs'

export function GrowthHandoff({ products }: { products: AdminProduct[] }) {
  const [selection, setSelection] = useState<string[]>([])
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const candidates = products.map(fromSiteProduct).filter((p): p is HandoffCandidate => p !== null)
  const chosen = candidates.filter((p) => selection.includes(p.id))
  const filtered = candidates.filter((p) =>
    (p.name + ' ' + p.platform).toLocaleLowerCase('pt-BR').includes(search.toLocaleLowerCase('pt-BR')),
  )
  function toggle(id: string, checked: boolean) {
    setSelection((old) => checked ? [...new Set([...old, id])].slice(0, 100) : old.filter((x) => x !== id))
    setNotice('')
  }
  function exportSelection() {
    try {
      if (!window.confirm('Você confirma que os produtos selecionados são comuns, não sensíveis, e que serão reconferidos antes de gerar conteúdo?')) return
      const file = makeHandoff('site', chosen)
      const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url
      a.download = 'KR-growth-site.json'
      a.click()
      window.setTimeout(() => URL.revokeObjectURL(url), 2000)
      setNotice(file.candidates.length + ' candidatos exportados. Nenhum produto alterado ou anúncio publicado.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível exportar.')
    }
  }
  return (
    <section className="rounded-2xl border border-highlight/40 bg-card p-5" aria-labelledby="growth-studio-title">
      <h2 id="growth-studio-title" className="flex items-center gap-2 text-lg font-bold">
        <Rocket className="size-5 text-highlight" aria-hidden /> KR Growth Studio
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Envie produtos de Shopee, Mercado Livre e TikTok Shop para revisão local de conteúdo. Amazon permanece fora deste piloto. Não altera o catálogo ou publica.
        Preço, elegibilidade, direitos e canais devem ser reconferidos no Studio.
      </p>
      <div className="my-3 flex flex-wrap items-center gap-2">
        <Button asChild variant="outline">
          <a href={import.meta.env.BASE_URL + 'growth-studio/studio.html'} target="_blank" rel="noopener noreferrer">
            Abrir Studio local
          </a>
        </Button>
        <Button asChild variant="outline">
          <a href={import.meta.env.BASE_URL + 'bridge/'} target="_blank" rel="noopener noreferrer">
            Abrir Bridge PRO
          </a>
        </Button>
        <Button disabled={!chosen.length} onClick={exportSelection}><Download /> Exportar {chosen.length} selecionado(s)</Button>
        <Button variant="ghost" onClick={() => { setSelection([]); setNotice('') }}>Limpar seleção</Button>
      </div>
      <label className="block text-sm font-medium" htmlFor="growth-search">Buscar candidatos</label>
      <input id="growth-search" value={search} onChange={(e) => setSearch(e.target.value)}
        className="mt-1 w-full rounded-lg border bg-background px-3 py-2" placeholder="Nome ou plataforma" />
      <p className="my-2 text-xs text-muted-foreground">
        {candidates.length} candidatos estruturais; {products.length - candidates.length} fora do piloto ou incompletos.
        Máximo de 100 por arquivo. A classificação humana é obrigatória.
      </p>
      <div className="max-h-72 space-y-2 overflow-auto">
        {filtered.map((p) => (
          <label key={p.id} className="flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm">
            <input type="checkbox" checked={selection.includes(p.id)}
              disabled={selection.length >= 100 && !selection.includes(p.id)}
              onChange={(e) => toggle(p.id, e.target.checked)} />
            <span className="min-w-0 flex-1 break-words"><strong>{p.name}</strong><span className="block text-xs text-muted-foreground">{p.platform} · Valor cadastrado: {formatBRL(p.priceCents)}</span></span>
          </label>
        ))}
        {!filtered.length && <p className="text-sm text-muted-foreground">Nenhum candidato encontrado.</p>}
      </div>
      <p className="mt-2 text-sm" role="status">{notice}</p>
    </section>
  )
}
