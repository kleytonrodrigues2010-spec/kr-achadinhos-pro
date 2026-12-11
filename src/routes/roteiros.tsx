import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { Clapperboard, Copy, Info, MessageCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'
import { DemoNotice } from '@/components/demo-notice'
import { OptionGroup } from '@/components/option-group'
import { PlatformBadge } from '@/components/platform-badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getPlatform } from '@/data/fixtures'
import { pageHead } from '@/lib/seo'
import { whatsappUrl } from '@/lib/share'
import {
  generateVideoScript,
  videoDurations,
  videoFormats,
  videoScriptToText,
  videoStyles,
  type VideoDuration,
  type VideoFormat,
  type VideoStyle,
} from '@/lib/video-script'
import { getCatalog } from '@/lib/data'

export const Route = createFileRoute('/roteiros')({
  validateSearch: (s: Record<string, unknown>): { produto?: string } => ({
    produto: typeof s.produto === 'string' && s.produto.length <= 120 ? s.produto : undefined,
  }),
  head: () =>
    pageHead({
      title: 'Gerador de roteiros para vídeos curtos',
      description:
        'Roteiros cena a cena para TikTok, Instagram Reels e YouTube Shorts a partir dos dados do produto, com identificação de publicidade.',
      path: '/roteiros',
    }),
  loader: () => getCatalog(),
  component: Roteiros,
})

function Roteiros() {
  const { products } = Route.useLoaderData()
  const { produto } = Route.useSearch()
  const navigate = useNavigate({ from: '/roteiros' })
  const product = products.find((p) => p.id === produto) ?? products[0]
  const [format, setFormat] = useState<VideoFormat>(
    product.platform === 'tiktok-shop' ? 'tiktok' : 'reels',
  )
  const [duration, setDuration] = useState<`${VideoDuration}`>('30')
  const [style, setStyle] = useState<VideoStyle>('achadinho')

  const script = useMemo(
    () => generateVideoScript(product, format, Number(duration) as VideoDuration, style),
    [product, format, duration, style],
  )
  const fullText = useMemo(() => videoScriptToText(script), [script])

  const copy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(msg)
    } catch {
      toast.error('Não foi possível copiar. Selecione o texto e copie manualmente.')
    }
  }

  return (
    <main className="mx-auto max-w-content px-4 py-10 sm:px-6">
      <header className="mb-8">
        <p className="mb-2 inline-flex items-center gap-2 text-sm font-semibold text-highlight">
          <Clapperboard className="size-4" aria-hidden /> Ferramenta de divulgação
        </p>
        <h1 className="text-3xl font-extrabold sm:text-4xl">Roteiros para vídeos curtos</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Roteiros cena a cena para TikTok, Reels e Shorts montados só com os dados
          cadastrados do produto — sem inventar descontos, avaliações ou resultados — e
          sempre com a identificação de publicidade e link de afiliado.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
        <div className="h-fit space-y-6 rounded-2xl border bg-card p-5">
          <div className="space-y-2">
            <Label htmlFor="produto">Produto</Label>
            <Select
              value={product.id}
              onValueChange={(v) => void navigate({ search: { produto: v }, replace: true })}
            >
              <SelectTrigger id="produto" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {products.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} · {getPlatform(p.platform)?.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <OptionGroup label="Formato" options={videoFormats} value={format} onChange={setFormat} />
          <OptionGroup label="Duração" options={videoDurations} value={duration} onChange={setDuration} />
          <OptionGroup label="Estilo" options={videoStyles} value={style} onChange={setStyle} />
        </div>

        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <PlatformBadge platform={product.platform} />
              <h2 className="text-lg font-bold">{script.title}</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => copy(fullText, 'Roteiro copiado')}>
                <Copy /> Copiar roteiro
              </Button>
              <Button variant="outline" onClick={() => copy(script.caption, 'Legenda copiada')}>
                <Copy /> Copiar legenda
              </Button>
              <Button variant="outline" asChild>
                <a href={whatsappUrl(fullText)} target="_blank" rel="noopener noreferrer">
                  <MessageCircle /> Enviar pelo WhatsApp
                </a>
              </Button>
            </div>
          </div>

          <ol className="space-y-3">
            {script.scenes.map((sc, i) => (
              <li key={i} className="grid gap-3 rounded-2xl border bg-card p-4 sm:grid-cols-[5.5rem_1fr]">
                <span className="font-display text-sm font-extrabold text-highlight">{sc.time}</span>
                <div className="space-y-1.5 text-sm">
                  <p><span className="font-semibold">Na tela:</span> <span className="text-muted-foreground">{sc.visual}</span></p>
                  <p><span className="font-semibold">Fala:</span> “{sc.speech}”</p>
                </div>
              </li>
            ))}
          </ol>

          <div>
            <h3 className="mb-2 font-semibold">Legenda sugerida</h3>
            <pre className="rounded-2xl border bg-muted/50 p-4 font-mono text-sm leading-relaxed whitespace-pre-wrap">{script.caption}</pre>
          </div>

          <div className="rounded-2xl border border-neon/30 bg-neon/5 p-4">
            <h3 className="mb-2 inline-flex items-center gap-2 font-semibold">
              <Info className="size-4 text-highlight" aria-hidden /> Transparência e boas práticas
            </h3>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {script.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
          {product.isDemo && <DemoNotice />}
        </div>
      </div>
    </main>
  )
}
