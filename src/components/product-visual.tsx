import { categoryGradients, categoryIcons } from '@/components/category-icon'
import { cn } from '@/lib/utils'
import type { Product } from '@/lib/types'

/**
 * Capas ilustrativas próprias (arte KR) para produtos reais ainda sem foto.
 * Não são fotos do produto: quando o Kleyton enviar a foto/print real e ela
 * for cadastrada no admin, a foto substitui a capa automaticamente.
 */
type CoverKind =
  | 'lampada'
  | 'esmaltes'
  | 'perfumes'
  | 'decant'
  | 'camiseta'
  | 'tamanco'
  | 'macaquinho'
  | 'shorts'

const COVERS: { match: RegExp; kind: CoverKind; label: string; sub: string }[] =
  [
    {
      match: /lampada|luminaria/i,
      kind: 'lampada',
      label: 'Lâmpada LED',
      sub: 'sensor de movimento · USB',
    },
    {
      match: /esmalte/i,
      kind: 'esmaltes',
      label: 'Kit Esmaltes',
      sub: 'os mais vendidos',
    },
    {
      match: /decant/i,
      kind: 'decant',
      label: 'Kit Decant',
      sub: 'os mais vendidos',
    },
    {
      match: /perfume/i,
      kind: 'perfumes',
      label: 'Perfumes 25 ml',
      sub: 'Brand Collection',
    },
    {
      match: /camiseta/i,
      kind: 'camiseta',
      label: 'Camiseta Meme',
      sub: 'cantor Belo',
    },
    {
      match: /tamanco|sandalia|flatform/i,
      kind: 'tamanco',
      label: 'Tamanco Flatform',
      sub: 'feminino',
    },
    {
      match: /macaquinho/i,
      kind: 'macaquinho',
      label: 'Macaquinho',
      sub: 'moda feminina',
    },
    { match: /shorts/i, kind: 'shorts', label: 'Kit Shorts', sub: 'moda' },
  ]

function coverFor(product: Product) {
  const hay = `${product.id} ${product.name}`
  return COVERS.find((c) => c.match.test(hay)) ?? null
}

const BG: Record<CoverKind, [string, string, string]> = {
  lampada: ['#0b2a4a', '#155e75', '#f59e0b'],
  esmaltes: ['#3b0764', '#86198f', '#f472b6'],
  perfumes: ['#1e1b4b', '#6d28d9', '#fbbf24'],
  decant: ['#082f2e', '#0f766e', '#2dd4bf'],
  camiseta: ['#111827', '#7c2d12', '#fb923c'],
  tamanco: ['#500724', '#be185d', '#fda4af'],
  macaquinho: ['#2e1065', '#7c3aed', '#f472b6'],
  shorts: ['#082f49', '#0369a1', '#38bdf8'],
}

function Scene({ kind }: { kind: CoverKind }) {
  switch (kind) {
    case 'lampada':
      return (
        <g>
          <circle cx="200" cy="168" r="118" fill="#fde68a" opacity="0.22" />
          <circle cx="200" cy="168" r="84" fill="#fde68a" opacity="0.25" />
          <path d="M118 210 a82 82 0 0 1 164 0 z" fill="#fef3c7" />
          <path
            d="M118 210 a82 82 0 0 1 164 0 z"
            fill="url(#kr-shade)"
            opacity="0.55"
          />
          <rect
            x="104"
            y="208"
            width="192"
            height="20"
            rx="10"
            fill="#f59e0b"
          />
          <rect x="168" y="228" width="64" height="16" rx="8" fill="#e5e7eb" />
          <path
            d="M232 236 q54 10 44 52"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <rect x="262" y="284" width="30" height="18" rx="4" fill="#9ca3af" />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              d={`M${286 + i * 22} ${96 - i * 8} a${44 + i * 26} ${44 + i * 26} 0 0 1 ${30 + i * 14} ${44 + i * 18}`}
              fill="none"
              stroke="#22d3ee"
              strokeWidth="7"
              strokeLinecap="round"
              opacity={0.95 - i * 0.25}
            />
          ))}
          <circle cx="200" cy="168" r="17" fill="#fff7ed" />
        </g>
      )
    case 'esmaltes':
      return (
        <g>
          {[
            { x: 92, c: '#ef4444' },
            { x: 162, c: '#ec4899' },
            { x: 232, c: '#a855f7' },
          ].map((b, i) => (
            <g key={b.x} transform={`translate(0 ${i === 1 ? -22 : 0})`}>
              <rect
                x={b.x + 18}
                y="92"
                width="34"
                height="62"
                rx="9"
                fill="#111827"
              />
              <rect
                x={b.x + 27}
                y="148"
                width="16"
                height="26"
                fill="#e5e7eb"
              />
              <path
                d={`M${b.x} 196 q0 -24 24 -24 h22 q24 0 24 24 v78 q0 24 -24 24 h-22 q-24 0 -24 -24 z`}
                fill={b.c}
              />
              <path
                d={`M${b.x + 10} 196 q0 -14 12 -15 v100 q-12 -2 -12 -14 z`}
                fill="#ffffff"
                opacity="0.35"
              />
              <rect
                x={b.x + 14}
                y="222"
                width="42"
                height="34"
                rx="7"
                fill="#ffffff"
                opacity="0.92"
              />
            </g>
          ))}
          <path
            d="M70 322 q130 26 260 0"
            stroke="#f472b6"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      )
    case 'perfumes':
    case 'decant': {
      const small = kind === 'decant'
      const bottles = small
        ? [
            { x: 66, c: '#2dd4bf', h: 128 },
            { x: 138, c: '#fbbf24', h: 158 },
            { x: 210, c: '#f472b6', h: 128 },
            { x: 282, c: '#38bdf8', h: 148 },
          ]
        : [
            { x: 84, c: '#f472b6', h: 168 },
            { x: 164, c: '#fbbf24', h: 196 },
            { x: 244, c: '#818cf8', h: 168 },
          ]
      return (
        <g>
          {bottles.map((b) => (
            <g key={b.x}>
              <rect
                x={b.x + (small ? 14 : 20)}
                y={300 - b.h - 42}
                width={small ? 24 : 32}
                height="34"
                rx="6"
                fill="#111827"
              />
              <rect
                x={b.x + (small ? 20 : 28)}
                y={300 - b.h - 12}
                width={small ? 12 : 16}
                height="16"
                fill="#d1d5db"
              />
              <rect
                x={b.x}
                y={300 - b.h}
                width={small ? 52 : 72}
                height={b.h}
                rx="16"
                fill={b.c}
                opacity="0.92"
              />
              <rect
                x={b.x + 8}
                y={308 - b.h}
                width="13"
                height={b.h - 22}
                rx="6"
                fill="#ffffff"
                opacity="0.4"
              />
              <rect
                x={b.x + (small ? 10 : 15)}
                y={300 - b.h / 2 - 20}
                width={small ? 32 : 42}
                height="40"
                rx="7"
                fill="#ffffff"
                opacity="0.94"
              />
            </g>
          ))}
          {[92, 200, 308].map((x) => (
            <path
              key={x}
              d={`M${x} 66 l6 16 16 6 -16 6 -6 16 -6 -16 -16 -6 16 -6 z`}
              fill="#fde68a"
            />
          ))}
        </g>
      )
    }
    case 'camiseta':
      return (
        <g>
          <path
            d="M146 92 L84 128 L112 190 L146 172 L146 308 L254 308 L254 172 L288 190 L316 128 L254 92 Q200 126 146 92 Z"
            fill="#f8fafc"
          />
          <path
            d="M146 92 L84 128 L112 190 L146 172 L146 308 L254 308 L254 172 L288 190 L316 128 L254 92 Q200 126 146 92 Z"
            fill="url(#kr-shade)"
            opacity="0.35"
          />
          <path
            d="M164 96 Q200 122 236 96"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="8"
          />
          <circle cx="200" cy="206" r="46" fill="#111827" />
          <path
            d="M186 232 v-48 l34 -8 v46"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="176" cy="234" r="11" fill="#fbbf24" />
          <circle cx="210" cy="224" r="11" fill="#fbbf24" />
          <text
            x="200"
            y="288"
            textAnchor="middle"
            fontFamily="Arial, sans-serif"
            fontWeight="800"
            fontSize="21"
            fill="#111827"
          >
            MEME
          </text>
        </g>
      )
    case 'tamanco':
      return (
        <g>
          <path
            d="M58 252 Q150 214 236 196 L330 176 Q352 172 350 196 L348 224 L66 282 Q48 284 50 266 Z"
            fill="#fda4af"
          />
          <rect x="58" y="272" width="292" height="34" rx="15" fill="#831843" />
          <path
            d="M104 238 Q150 150 226 158 Q268 164 258 202 Q190 214 150 248 Z"
            fill="#ec4899"
          />
          <path
            d="M150 226 Q196 168 252 172"
            fill="none"
            stroke="#fbcfe8"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <circle cx="228" cy="170" r="15" fill="#fbbf24" />
          {[96, 150, 204, 258, 312].map((x) => (
            <circle
              key={x}
              cx={x}
              cy="289"
              r="6"
              fill="#fda4af"
              opacity="0.8"
            />
          ))}
          <path
            d="M84 120 q18 -22 36 0 q-18 12 -36 0 M286 96 q18 -22 36 0 q-18 12 -36 0"
            fill="#fbcfe8"
            opacity="0.85"
          />
        </g>
      )
    case 'macaquinho':
      return (
        <g>
          <path
            d="M158 84 L128 150 L168 168 L158 236 L132 312 L188 312 L200 252 L212 312 L268 312 L242 236 L232 168 L272 150 L242 84 Q200 112 158 84 Z"
            fill="#f472b6"
          />
          <path
            d="M158 84 L128 150 L168 168 L158 236 L132 312 L188 312 L200 252 L212 312 L268 312 L242 236 L232 168 L272 150 L242 84 Q200 112 158 84 Z"
            fill="url(#kr-shade)"
            opacity="0.3"
          />
          <rect x="156" y="224" width="88" height="16" rx="8" fill="#111827" />
          <circle cx="200" cy="232" r="9" fill="#fbbf24" />
          <path
            d="M170 92 Q200 114 230 92"
            fill="none"
            stroke="#fbcfe8"
            strokeWidth="8"
          />
        </g>
      )
    case 'shorts':
      return (
        <g>
          <path
            d="M116 128 L284 128 L306 286 L216 286 L200 208 L184 286 L94 286 Z"
            fill="#38bdf8"
          />
          <path
            d="M116 128 L284 128 L306 286 L216 286 L200 208 L184 286 L94 286 Z"
            fill="url(#kr-shade)"
            opacity="0.3"
          />
          <rect x="116" y="128" width="168" height="34" fill="#111827" />
          <circle cx="200" cy="145" r="9" fill="#fbbf24" />
          <path
            d="M132 188 h44 M224 188 h44"
            stroke="#e0f2fe"
            strokeWidth="9"
            strokeLinecap="round"
          />
        </g>
      )
  }
}

function ProductCover({
  product,
  className,
}: {
  product: Product
  className?: string
}) {
  const cover = coverFor(product)
  if (!cover) return null
  const [from, to, accent] = BG[cover.kind]
  const gid = `kr-cover-${cover.kind}`
  return (
    <svg
      viewBox="0 0 400 400"
      role="img"
      aria-label={`Capa ilustrativa de ${product.name}`}
      className={cn('aspect-square w-full object-cover', className)}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
        <linearGradient id="kr-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#000000" />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill={`url(#${gid})`} />
      <circle cx="352" cy="42" r="96" fill={accent} opacity="0.2" />
      <circle cx="34" cy="356" r="82" fill={accent} opacity="0.16" />
      {Array.from({ length: 5 }).map((_, i) => (
        <line
          key={i}
          x1={i * 100}
          y1="0"
          x2={i * 100}
          y2="400"
          stroke="#ffffff"
          strokeWidth="1"
          opacity="0.07"
        />
      ))}
      <Scene kind={cover.kind} />
      <rect
        x="24"
        y="322"
        width="352"
        height="56"
        rx="16"
        fill="#020617"
        opacity="0.72"
      />
      <text
        x="42"
        y="348"
        fontFamily="Arial, sans-serif"
        fontWeight="800"
        fontSize="25"
        fill="#ffffff"
      >
        {cover.label}
      </text>
      <text
        x="42"
        y="368"
        fontFamily="Arial, sans-serif"
        fontSize="16"
        fill="#cbd5e1"
      >
        {cover.sub} · arte ilustrativa
      </text>
      <circle cx="342" cy="350" r="21" fill={accent} />
      <text
        x="342"
        y="357"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontWeight="900"
        fontSize="16"
        fill="#111827"
      >
        KR
      </text>
    </svg>
  )
}

const GENERIC_BG: Record<Product['category'], [string, string, string]> = {
  casa: ['#101827', '#155e75', '#facc15'],
  cozinha: ['#101827', '#7c2d12', '#fb923c'],
  beleza: ['#101827', '#86198f', '#f472b6'],
  tecnologia: ['#101827', '#1e3a8a', '#22d3ee'],
  moda: ['#101827', '#6d28d9', '#f472b6'],
  academia: ['#101827', '#14532d', '#4ade80'],
  ferramentas: ['#101827', '#713f12', '#fbbf24'],
  automotivo: ['#101827', '#7f1d1d', '#f87171'],
  papelaria: ['#101827', '#881337', '#fda4af'],
}

/** Capa ilustrativa genérica KR (preto/dourado) para produto real sem foto e sem capa própria. */
function GenericCover({
  product,
  className,
}: {
  product: Product
  className?: string
}) {
  const [from, to, accent] = GENERIC_BG[product.category]
  const label =
    product.name.length > 34 ? `${product.name.slice(0, 34)}…` : product.name
  return (
    <svg
      viewBox="0 0 400 400"
      role="img"
      aria-label={`Capa ilustrativa de ${product.name}`}
      className={cn('aspect-square w-full object-cover', className)}
    >
      <defs>
        <linearGradient
          id={`kr-generic-${product.id}`}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
      </defs>
      <rect width="400" height="400" fill={`url(#kr-generic-${product.id})`} />
      <circle cx="352" cy="42" r="96" fill={accent} opacity="0.2" />
      <circle cx="34" cy="356" r="82" fill={accent} opacity="0.16" />
      {Array.from({ length: 5 }).map((_, i) => (
        <line
          key={i}
          x1={i * 100}
          y1="0"
          x2={i * 100}
          y2="400"
          stroke="#ffffff"
          strokeWidth="1"
          opacity="0.07"
        />
      ))}
      <path d="M214 84 L146 208 h44 L178 316 L268 178 h-46 z" fill={accent} />
      <rect
        x="24"
        y="322"
        width="352"
        height="56"
        rx="16"
        fill="#020617"
        opacity="0.72"
      />
      <text
        x="42"
        y="348"
        fontFamily="Arial, sans-serif"
        fontWeight="800"
        fontSize="21"
        fill="#ffffff"
      >
        {label}
      </text>
      <text
        x="42"
        y="368"
        fontFamily="Arial, sans-serif"
        fontSize="16"
        fill="#cbd5e1"
      >
        {product.platform === 'shopee'
          ? 'Shopee'
          : product.platform === 'mercado-livre'
            ? 'Mercado Livre'
            : 'TikTok Shop'}{' '}
        · arte ilustrativa
      </text>
      <circle cx="342" cy="350" r="21" fill={accent} />
      <text
        x="342"
        y="357"
        textAnchor="middle"
        fontFamily="Arial, sans-serif"
        fontWeight="900"
        fontSize="16"
        fill="#111827"
      >
        KR
      </text>
    </svg>
  )
}

/** Imagem do produto (URL direta da CDN/Storage), capa ilustrativa KR ou arte da categoria. */
export function ProductVisual({
  product,
  className,
  width = 480,
  priority = false,
}: {
  product: Product
  className?: string
  width?: number
  priority?: boolean
}) {
  const Icon = categoryIcons[product.category]
  // URLs legadas /imagens/* (Netlify Blobs) não existem mais: usa a capa/arte
  if (product.imageUrl && /^https:\/\//.test(product.imageUrl)) {
    const src = product.imageUrl
    return (
      <img
        src={src}
        alt={product.name}
        width={width}
        height={width}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={cn('aspect-square w-full object-cover', className)}
      />
    )
  }
  if (coverFor(product))
    return <ProductCover product={product} className={className} />
  if (!product.isDemo)
    return <GenericCover product={product} className={className} />
  return (
    <div
      className={cn(
        'relative grid aspect-square w-full place-items-center overflow-hidden bg-navy',
        className,
      )}
      aria-hidden
    >
      <div className="bg-grid absolute inset-0 opacity-60" />
      <div
        className={cn(
          'absolute inset-0 bg-gradient-to-br',
          categoryGradients[product.category],
        )}
      />
      <div className="absolute -right-10 -bottom-10 size-40 rounded-full bg-neon/10 blur-2xl" />
      <Icon
        className="relative size-1/3 text-neon drop-shadow-[0_0_18px_rgba(34,211,238,0.55)]"
        strokeWidth={1.4}
      />
    </div>
  )
}
