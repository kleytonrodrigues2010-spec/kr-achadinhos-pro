import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import {
  growthReview,
  reviewApproved,
  reviewChecks,
  commercialDays,
  type ReviewProduct,
} from '@/lib/growth-review'
import { formatBRL } from '@/lib/format'

export function GrowthReviewPanel({ products }: { products: ReviewProduct[] }) {
  const rows = growthReview(products)
  const [reviews, setReviews] = useState<Record<string, boolean[]>>({})
  const [notes, setNotes] = useState('')
  const [copied, setCopied] = useState('')
  const [metrics, setMetrics] = useState({
    reach: '',
    clicks: '',
    orders: '',
    approved: '',
  })
  const completed = rows.filter((x) =>
    reviewApproved(x.linkReady, reviews[x.candidate.id] ?? []),
  ).length
  const update = (id: string, index: number, checked: boolean) =>
    setReviews((old) => ({
      ...old,
      [id]: reviewChecks.map((_, i) =>
        i === index ? checked : (old[id]?.[i] ?? false),
      ),
    }))
  const exportReview = () => {
    const data = {
      mode: 'manual_review',
      autoPublish: false,
      exportedAt: new Date().toISOString(),
      rows: rows.map((x) => ({
        id: x.candidate.id,
        status: x.status,
        checks: reviews[x.candidate.id] ?? [],
        approved: reviewApproved(x.linkReady, reviews[x.candidate.id] ?? []),
      })),
      metrics: Object.fromEntries(
        Object.entries(metrics).map(([k, v]) => [
          k,
          v !== '' && Number.isSafeInteger(Number(v)) && Number(v) >= 0
            ? Number(v)
            : null,
        ]),
      ),
      notes,
    }
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }),
    )
    const a = document.createElement('a')
    a.href = url
    a.download = 'kr-growth-revisao.json'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const caption = (name: string) =>
    `🔎 Achadinho KR: ${name}. Confira os detalhes, variante, preço final e condições diretamente na loja. Publicidade: posso receber comissão através do link de afiliado. Preços e disponibilidade podem mudar. #KRachadinhos #CompraConsciente`
  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(id)
    } catch {
      setCopied('error')
    }
  }
  return (
    <section
      id="growth-pro"
      className="space-y-5 rounded-2xl border bg-card p-4 sm:p-6"
    >
      <header className="rounded-xl bg-navy p-5 text-white">
        <p className="text-xs font-bold text-neon">KR GROWTH PRO</p>
        <h2 className="mt-1 text-2xl font-extrabold">Missão Primeira Venda</h2>
        <p className="mt-2 text-sm text-slate-300">
          Fila privada de revisão • sem publicação automática • sem engajamento
          artificial
        </p>
      </header>
      <div className="grid grid-cols-3 gap-2">
        {[
          ['Candidatos', rows.length],
          ['Links cadastrados', rows.filter((x) => x.linkReady).length],
          ['Revisados nesta sessão', completed],
        ].map(([label, n]) => (
          <div key={label} className="rounded-xl border p-3">
            <p className="text-2xl font-bold text-highlight">{n}</p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">
        A verificação de domínio e data não prova que a oferta está acessível ou
        elegível. Confira no painel oficial e marque somente o que verificou. As
        revisões ficam nesta sessão; exporte o JSON antes de sair.
      </p>
      <div className="space-y-2">
        {rows.map(({ candidate, product: p, linkReady, status }) => (
          <details key={candidate.id} className="rounded-xl border p-3">
            <summary className="cursor-pointer font-semibold">
              <span>{candidate.name}</span>
              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                {candidate.platform} ·{' '}
                {reviewApproved(linkReady, reviews[candidate.id] ?? [])
                  ? 'Revisão manual concluída'
                  : status}
              </span>
            </summary>
            <div className="mt-3 space-y-3">
              {p?.imageUrl && (
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className="h-28 w-28 rounded-lg object-contain"
                />
              )}
              {p && (
                <p className="text-sm">
                  Preço cadastrado: {formatBRL(p.priceCents)} — confirmar na
                  loja.
                </p>
              )}
              {p ? (
                <Link
                  to="/admin/produtos/$id"
                  params={{ id: p.id }}
                  className="text-sm font-bold text-highlight"
                >
                  Editar produto e link oficial
                </Link>
              ) : (
                <Link
                  to="/admin/produtos/novo"
                  search={{}}
                  className="text-sm font-bold text-highlight"
                >
                  Cadastrar candidato
                </Link>
              )}
              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold">
                  Conferência manual
                </legend>
                {reviewChecks.map((check, i) => (
                  <label key={check} className="flex items-start gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={reviews[candidate.id]?.[i] ?? false}
                      onChange={(e) =>
                        update(candidate.id, i, e.target.checked)
                      }
                    />
                    {check}
                  </label>
                ))}
              </fieldset>
              <div className="rounded-lg bg-muted p-3 text-sm">
                <p>{caption(candidate.name)}</p>
                <button
                  type="button"
                  disabled={
                    !reviewApproved(linkReady, reviews[candidate.id] ?? [])
                  }
                  onClick={() =>
                    void copy(candidate.id, caption(candidate.name))
                  }
                  className="mt-2 rounded-lg border px-3 py-1 font-semibold disabled:opacity-40"
                >
                  {copied === candidate.id
                    ? 'Copiado'
                    : 'Copiar legenda revisada'}
                </button>
              </div>
            </div>
          </details>
        ))}
      </div>
      {copied === 'error' && (
        <p role="status" className="text-sm">
          Não foi possível copiar. Selecione o texto manualmente.
        </p>
      )}
      <h3 className="text-lg font-bold">Calendário comercial — sete dias</h3>
      <div className="grid gap-2 md:grid-cols-2">
        {commercialDays.map(([day, format, topic, hook]) => (
          <div key={day} className="rounded-xl border p-3">
            <p className="text-xs font-bold text-highlight">
              {day} · {format}
            </p>
            <p className="font-bold">{topic}</p>
            <p className="text-sm text-muted-foreground">{hook}</p>
          </div>
        ))}
      </div>
      <h3 className="text-lg font-bold">Métricas reais do período</h3>
      <p className="text-xs text-muted-foreground">
        Preencha com os números oficiais da mesma janela. Campo vazio = não
        disponível.
      </p>
      <div className="grid grid-cols-2 gap-3">
        {Object.entries({
          reach: 'Alcance',
          clicks: 'Cliques voluntários',
          orders: 'Pedidos atribuídos',
          approved: 'Pedidos aprovados',
        }).map(([key, label]) => (
          <label key={key} className="text-sm">
            {label}
            <input
              type="number"
              min="0"
              step="1"
              value={metrics[key as keyof typeof metrics]}
              onChange={(e) =>
                setMetrics((old) => ({ ...old, [key]: e.target.value }))
              }
              className="mt-1 w-full rounded-lg border bg-background p-2"
            />
          </label>
        ))}
      </div>
      <label className="block text-sm">
        Aprendizados
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="mt-1 w-full rounded-lg border bg-background p-2"
          placeholder="O que funcionou? O que deve mudar?"
        />
      </label>
      <button
        onClick={exportReview}
        className="rounded-full bg-gold px-5 py-2 font-bold text-navy"
      >
        Exportar revisão e métricas
      </button>
      <p className="text-xs text-muted-foreground">
        Para conteúdo comprável do TikTok Shop, use produto nativo e conteúdo
        original; não direcione para outros sites. Nenhum botão envia conteúdo
        às plataformas.
      </p>
    </section>
  )
}
