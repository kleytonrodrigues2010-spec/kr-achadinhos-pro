import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Check, ImageDown, Link2, Share2 } from 'lucide-react'
import { campaignArtLoaders } from '@/assets/campaign-art'
import { INSTITUTIONAL_BANNER, getActiveCampaign } from '@/data/campaigns'
import {
  SITE_SHARE_TEXT,
  SITE_URL,
  facebookShareUrl,
  siteShareMessage,
  telegramShareUrl,
  whatsappUrl,
  xShareUrl,
} from '@/lib/share'
import { cn } from '@/lib/utils'

/* Ícones das marcas (SVG inline, fill currentColor) — o lucide não traz
   ícones de redes sociais nesta versão. */
function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />
    </svg>
  )
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073Z" />
    </svg>
  )
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  )
}

function TelegramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0Zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635Z" />
    </svg>
  )
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      document.body.removeChild(ta)
      return ok
    } catch {
      return false
    }
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

/**
 * Gera a arte quadrada (1080×1080) para postar no Instagram: usa a arte da
 * campanha sazonal ativa como fundo (quando carrega) e escreve por cima o
 * nome da loja e o endereço do site.
 */
async function generateInstagramArt(): Promise<Blob | null> {
  const size = 1080
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) return null

  const gradient = ctx.createLinearGradient(0, 0, size, size)
  gradient.addColorStop(0, '#101827')
  gradient.addColorStop(1, '#0a1120')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)

  const campaign = getActiveCampaign(new Date())
  const artId = campaign?.id ?? INSTITUTIONAL_BANNER.id
  try {
    const loader = campaignArtLoaders[artId]
    if (loader) {
      const mod = await loader()
      const img = await loadImage(mod.default)
      const scale = Math.max(size / img.width, size / img.height)
      const w = img.width * scale
      const h = img.height * scale
      ctx.drawImage(img, (size - w) / 2, (size - h) / 2, w, h)
      const shade = ctx.createLinearGradient(0, size * 0.3, 0, size)
      shade.addColorStop(0, 'rgba(16,24,39,0.25)')
      shade.addColorStop(0.55, 'rgba(16,24,39,0.72)')
      shade.addColorStop(1, 'rgba(16,24,39,0.95)')
      ctx.fillStyle = shade
      ctx.fillRect(0, 0, size, size)
    }
  } catch {
    /* Sem a arte da campanha, a arte sai só com o fundo da marca. */
  }

  ctx.textAlign = 'center'
  ctx.fillStyle = '#22d3ee'
  ctx.font = '700 40px Arial, sans-serif'
  ctx.fillText(
    campaign
      ? `ESPECIAL ${campaign.name.toUpperCase()}`
      : 'ECONOMIA O ANO INTEIRO',
    size / 2,
    size - 330,
  )
  ctx.fillStyle = '#ffffff'
  ctx.font = '900 96px Arial, sans-serif'
  ctx.fillText('KR ACHADINHOS', size / 2, size - 225)
  ctx.fillStyle = '#facc15'
  ctx.fillText('PRO', size / 2, size - 115)
  ctx.fillStyle = '#e2e8f0'
  ctx.font = '400 37px Arial, sans-serif'
  ctx.fillText(
    'Ofertas da Shopee, Mercado Livre e TikTok Shop',
    size / 2,
    size - 48,
  )

  // Faixa dourada no topo com o endereço do site
  ctx.fillStyle = '#facc15'
  ctx.fillRect(0, 0, size, 92)
  ctx.fillStyle = '#101827'
  const displayUrl = SITE_URL.replace(/^https?:\/\//, '')
  let fontSize = 40
  ctx.font = `700 ${fontSize}px Arial, sans-serif`
  while (ctx.measureText(displayUrl).width > size - 80 && fontSize > 20) {
    fontSize -= 2
    ctx.font = `700 ${fontSize}px Arial, sans-serif`
  }
  ctx.fillText(displayUrl, size / 2, 60)

  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}

const linkButtonClass =
  'inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-sm font-semibold text-slate-100 transition-colors motion-reduce:transition-none'

/**
 * Barra de compartilhamento da home: WhatsApp, Facebook, X e Telegram abrem
 * a tela de compartilhar de cada rede; Instagram não tem link de
 * compartilhamento web oficial, então o botão copia o link (e há o botão de
 * baixar a arte pronta para postar). Em aparelhos com compartilhamento
 * nativo, mostra também o botão "Compartilhar…".
 */
export function ShareSiteBar() {
  const [feedback, setFeedback] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const canNativeShare = useSyncExternalStore(
    () => () => {},
    () => typeof navigator !== 'undefined' && 'share' in navigator,
    () => false,
  )
  const [generatingArt, setGeneratingArt] = useState(false)
  const feedbackTimer = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => window.clearTimeout(feedbackTimer.current)
  }, [])

  function showFeedback(message: string) {
    setFeedback(message)
    window.clearTimeout(feedbackTimer.current)
    feedbackTimer.current = window.setTimeout(() => setFeedback(null), 4000)
  }

  async function handleCopyLink() {
    const ok = await copyText(SITE_URL)
    if (ok) {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2500)
      showFeedback('Link copiado! Agora é só colar onde quiser 🎉')
    } else {
      showFeedback(
        'Não consegui copiar automaticamente — copie o endereço da loja na barra do navegador.',
      )
    }
  }

  async function handleInstagram() {
    const ok = await copyText(SITE_URL)
    showFeedback(
      ok
        ? 'Link copiado! Cole no seu Instagram (na bio ou junto da arte) 📸'
        : 'Não consegui copiar automaticamente — copie o endereço da loja na barra do navegador.',
    )
  }

  async function handleNativeShare() {
    try {
      await navigator.share({
        title: 'KR Achadinhos PRO',
        text: SITE_SHARE_TEXT,
        url: SITE_URL,
      })
    } catch {
      /* Usuário fechou a tela de compartilhar — nada a fazer. */
    }
  }

  async function handleDownloadArt() {
    setGeneratingArt(true)
    try {
      const blob = await generateInstagramArt()
      if (!blob) {
        showFeedback(
          'Não consegui gerar a arte neste aparelho. Tente o botão "Copiar link".',
        )
        return
      }
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'kr-achadinhos-pro-instagram.png'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      showFeedback(
        'Arte baixada! Poste no Instagram e cole o link da loja na legenda 📸',
      )
    } catch {
      showFeedback(
        'Não consegui gerar a arte neste aparelho. Tente o botão "Copiar link".',
      )
    } finally {
      setGeneratingArt(false)
    }
  }

  const shareLinks = [
    {
      label: 'WhatsApp',
      ariaLabel: 'Compartilhar no WhatsApp',
      href: whatsappUrl(siteShareMessage()),
      Icon: WhatsAppIcon,
      hoverClass: 'hover:border-emerald-400/70 hover:text-emerald-300',
    },
    {
      label: 'Facebook',
      ariaLabel: 'Compartilhar no Facebook',
      href: facebookShareUrl(),
      Icon: FacebookIcon,
      hoverClass: 'hover:border-blue-400/70 hover:text-blue-300',
    },
    {
      label: 'X',
      ariaLabel: 'Compartilhar no X (Twitter)',
      href: xShareUrl(),
      Icon: XIcon,
      hoverClass: 'hover:border-white/70 hover:text-white',
    },
    {
      label: 'Telegram',
      ariaLabel: 'Compartilhar no Telegram',
      href: telegramShareUrl(),
      Icon: TelegramIcon,
      hoverClass: 'hover:border-sky-400/70 hover:text-sky-300',
    },
  ]

  return (
    <section
      aria-label="Compartilhar a KR Achadinhos PRO"
      className="relative overflow-hidden rounded-2xl border border-neon/25 bg-navy px-4 py-4 text-white sm:px-5"
    >
      <div
        className="pointer-events-none absolute -top-16 -right-10 size-40 rounded-full bg-neon/15 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-20 -left-8 size-40 rounded-full bg-gold/10 blur-3xl"
        aria-hidden
      />
      <div className="relative flex flex-wrap items-center gap-x-5 gap-y-3">
        <p className="font-display text-base font-bold sm:text-lg">
          📣 Compartilhe a KR Achadinhos PRO com quem ama economizar
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {shareLinks.map(({ label, ariaLabel, href, Icon, hoverClass }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={ariaLabel}
              title={ariaLabel}
              className={cn(linkButtonClass, hoverClass)}
            >
              <Icon className="size-[18px]" />
              {label}
            </a>
          ))}
          <button
            type="button"
            onClick={handleInstagram}
            aria-label="Instagram: copiar o link da loja para colar no Instagram"
            title="O Instagram não tem botão de compartilhar pela web — este botão copia o link da loja"
            className={cn(
              linkButtonClass,
              'hover:border-pink-400/70 hover:text-pink-300',
            )}
          >
            <InstagramIcon className="size-[18px]" />
            Instagram
          </button>
          <button
            type="button"
            onClick={handleDownloadArt}
            disabled={generatingArt}
            aria-label="Baixar arte pronta para postar no Instagram"
            title="Baixa uma imagem 1080×1080 da loja, pronta para o feed ou Story"
            className={cn(
              linkButtonClass,
              'hover:border-gold/70 hover:text-gold disabled:cursor-wait disabled:opacity-60',
            )}
          >
            <ImageDown className="size-[18px]" aria-hidden />
            {generatingArt ? 'Gerando arte…' : '📸 Arte pro Instagram'}
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            aria-label="Copiar o link da loja"
            title="Copiar o link da loja"
            className={cn(
              linkButtonClass,
              'hover:border-neon/70 hover:text-neon',
            )}
          >
            {copied ? (
              <Check className="size-[18px]" aria-hidden />
            ) : (
              <Link2 className="size-[18px]" aria-hidden />
            )}
            {copied ? 'Link copiado!' : 'Copiar link'}
          </button>
          {canNativeShare && (
            <button
              type="button"
              onClick={handleNativeShare}
              aria-label="Compartilhar usando as opções do aparelho"
              title="Compartilhar usando as opções do aparelho"
              className={cn(
                linkButtonClass,
                'hover:border-neon/70 hover:text-neon',
              )}
            >
              <Share2 className="size-[18px]" aria-hidden />
              Compartilhar…
            </button>
          )}
        </div>
      </div>
      {feedback && (
        <p
          aria-live="polite"
          className="relative mt-3 text-sm font-medium text-neon"
        >
          {feedback}
        </p>
      )}
    </section>
  )
}
