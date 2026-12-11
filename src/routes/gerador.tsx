import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Copy, MessageCircle, Sparkles } from 'lucide-react'
import { useMemo, useState, useSyncExternalStore } from 'react'
import { toast } from 'sonner'
import { DemoNotice } from '@/components/demo-notice'
import { OptionGroup } from '@/components/option-group'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { pageHead } from '@/lib/seo'
import {
  generateSocialText,
  networks,
  SITE_URL,
  tones,
  whatsappUrl,
  type SocialNetwork,
  type Tone,
} from '@/lib/share'
import { getCatalog } from '@/lib/data'

export const Route = createFileRoute('/gerador')({
  validateSearch: (s: Record<string, unknown>): { produto?: string } => ({
    produto: typeof s.produto === 'string' && s.produto.length <= 120 ? s.produto : undefined,
  }),
  loader: () => getCatalog(),
  head: () =>
    pageHead({
      title: 'Gerador de textos para divulgação',
      description:
        'Crie textos para WhatsApp, Instagram, Facebook, Telegram e X com aviso de link de afiliado.',
      path: '/gerador',
    }),
  component: Gerador,
})

const noopSubscribe = () => () => {}

function Gerador() {
  const { products } = Route.useLoaderData()
  const { produto } = Route.useSearch()
  const navigate = useNavigate({ from: '/gerador' })
  const product = products.find((p) => p.id === produto) ?? products[0]
  const productId = product.id
  const [network, setNetwork] = useState<SocialNetwork>('whatsapp')
  const [tone, setTone] = useState<Tone>('animado')
  const origin = useSyncExternalStore(
    noopSubscribe,
    () => window.location.origin,
    () => SITE_URL,
  )

  const generated = useMemo(
    () => generateSocialText(product, network, tone, origin),
    [product, network, tone, origin],
  )
  // edições manuais valem até o usuário trocar produto, rede ou tom
  const [edit, setEdit] = useState<{ base: string; text: string } | null>(null)
  const text = edit?.base === generated ? edit.text : generated
  const setText = (value: string) => setEdit({ base: generated, text: value })

  return (
    <main className="mx-auto max-w-content px-4 py-10 sm:px-6">
      <header className="mb-8">
        <p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-highlight">
          <Sparkles className="size-4" aria-hidden /> Ferramenta de divulgação
        </p>
        <h1 className="text-3xl font-extrabold sm:text-4xl">Gerador de textos para redes sociais</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Monte posts a partir dos dados cadastrados do produto. O texto nunca
          inventa descontos ou avaliações e sempre inclui o aviso de link de afiliado.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
        <div className="space-y-6 rounded-2xl border bg-card p-5">
          <div className="space-y-2">
            <Label htmlFor="produto">Produto</Label>
            <Select
              value={productId}
              onValueChange={(v) => void navigate({ search: { produto: v }, replace: true })}
            >
              <SelectTrigger id="produto" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {products.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <OptionGroup label="Rede social" options={networks} value={network} onChange={setNetwork} />
          <OptionGroup label="Tom" options={tones} value={tone} onChange={setTone} />
        </div>

        <div className="space-y-4">
          <Label htmlFor="texto" className="text-base font-semibold">Texto gerado (você pode editar)</Label>
          <Textarea
            id="texto"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={14}
            className="font-mono text-sm leading-relaxed"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(text)
                  toast.success('Texto copiado')
                } catch {
                  toast.error('Não foi possível copiar. Selecione o texto e copie manualmente.')
                }
              }}
            >
              <Copy /> Copiar texto
            </Button>
            <Button variant="outline" asChild>
              <a href={whatsappUrl(text)} target="_blank" rel="noopener noreferrer">
                <MessageCircle /> Enviar pelo WhatsApp
              </a>
            </Button>
            <span className="text-xs text-muted-foreground">{text.length} caracteres</span>
          </div>
          {product.isDemo && <DemoNotice />}
        </div>
      </div>
    </main>
  )
}
