import { useState } from 'react'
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
  | 'lampadas-kit'
  | 'cinta'
  | 'creatina'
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
      match: /empalux/i,
      kind: 'lampadas-kit',
      label: 'Kit 3 Lâmpadas LED',
      sub: '30W · E27 · branco frio',
    },
    {
      match: /lampada|luminaria/i,
      kind: 'lampada',
      label: 'Lâmpada LED',
      sub: 'sensor de movimento · USB',
    },
    {
      match: /creatina/i,
      kind: 'creatina',
      label: 'Creatina',
      sub: 'monohidratada · em pó',
    },
    {
      match: /cinta|modelador/i,
      kind: 'cinta',
      label: 'Shorts Cinta',
      sub: 'modelador · alta compressão',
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
  'lampadas-kit': ['#0b2a4a', '#1d4ed8', '#fde68a'],
  creatina: ['#052e16', '#166534', '#4ade80'],
  cinta: ['#2e1065', '#9d174d', '#f9a8d4'],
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
    case 'lampadas-kit':
      return (
        <g>
          {[104, 200, 296].map((cx, i) => (
            <g key={cx} transform={`translate(0 ${i === 1 ? -18 : 0})`}>
              <circle cx={cx} cy="196" r="62" fill="#fef9c3" opacity="0.16" />
              <rect x={cx - 15} y="98" width="30" height="11" rx="3" fill="#d1d5db" />
              <rect x={cx - 12} y="111" width="24" height="10" rx="3" fill="#9ca3af" />
              <path
                d={`M${cx - 20} 124 L${cx + 20} 124 L${cx + 11} 144 L${cx - 11} 144 z`}
                fill="#e5e7eb"
              />
              <circle cx={cx} cy="192" r="47" fill="#fefce8" />
              <circle cx={cx} cy="192" r="47" fill="url(#kr-shade)" opacity="0.18" />
              <circle cx={cx - 15} cy="176" r="12" fill="#ffffff" opacity="0.85" />
            </g>
          ))}
          <path
            d="M64 292 q136 24 272 0"
            stroke="#fde68a"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            opacity="0.7"
          />
        </g>
      )
    case 'creatina':
      return (
        <g>
          <rect x="104" y="88" width="192" height="28" rx="12" fill="#052e16" />
          <rect x="104" y="88" width="192" height="28" rx="12" fill="none" stroke="#4ade80" strokeWidth="3" />
          <path
            d="M96 132 q0 -16 16 -16 h176 q16 0 16 16 v150 q0 22 -22 22 h-164 q-22 0 -22 -22 z"
            fill="#1f2937"
          />
          <rect x="122" y="152" width="156" height="102" rx="12" fill="#052e16" />
          <rect x="122" y="152" width="156" height="102" rx="12" fill="none" stroke="#4ade80" strokeWidth="3" />
          <rect x="142" y="176" width="116" height="16" rx="8" fill="#4ade80" />
          <rect x="142" y="204" width="88" height="12" rx="6" fill="#bbf7d0" opacity="0.8" />
          <rect x="142" y="224" width="100" height="12" rx="6" fill="#bbf7d0" opacity="0.55" />
          <path d="M120 304 q80 -34 160 0 z" fill="#f8fafc" opacity="0.9" />
        </g>
      )
    case 'cinta':
      return (
        <g>
          <rect x="106" y="96" width="188" height="26" rx="10" fill="#f9a8d4" />
          <path
            d="M106 122 h188 v74 l-72 10 -22 -54 -22 54 -72 -10 z"
            fill="#7c3aed"
          />
          <path
            d="M106 122 h188 v74 l-72 10 -22 -54 -22 54 -72 -10 z"
            fill="url(#kr-shade)"
            opacity="0.25"
          />
          <path
            d="M122 140 q78 18 156 0"
            stroke="#f9a8d4"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            opacity="0.8"
          />
          <path
            d="M126 236 q74 30 148 0"
            stroke="#f472b6"
            strokeWidth="6"
            fill="none"
            strokeLinecap="round"
            opacity="0.6"
          />
          <path d="M318 108 l7 16 16 7 -16 7 -7 16 -7 -16 -16 -7 16 -7 z" fill="#fde68a" />
          <path d="M84 190 l5 12 12 5 -12 5 -5 12 -5 -12 -12 -5 12 -5 z" fill="#fde68a" opacity="0.85" />
        </g>
      )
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
  pet: ['#101827', '#3f6212', '#bef264'],
  kids: ['#101827', '#075985', '#7dd3fc'],
  brinquedos: ['#101827', '#86198f', '#e879f9'],
  games: ['#101827', '#312e81', '#a78bfa'],
  jogos: ['#101827', '#7f1d1d', '#fda4af'],
  flores: ['#101827', '#831843', '#f9a8d4'],
}

/** Capa ilustrativa genérica KR (preto/dourado) para produto real sem foto e sem capa própria. */
function GenericCover({
  product,
  className,
}: {
  product: Product
  className?: string
}) {
  // Registros antigos podem ter categorias fora do conjunto atual.
  const [from, to, accent] = GENERIC_BG[product.category] ?? GENERIC_BG.casa
  const platform = String(product.platform)
  const platformLabel = platform === 'shopee' ? 'Shopee' : platform === 'mercado-livre' || platform === 'mercadolivre' ? 'Mercado Livre' : platform === 'tiktok-shop' ? 'TikTok Shop' : 'Loja'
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
        {platformLabel} · arte ilustrativa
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

// URLs do catálogo legado conferidas em 27/12/2026: arquivo inexistente ou placeholder do fornecedor.
// Não tentar carregar novamente até que o admin cadastre uma foto real diferente.
const KNOWN_LEGACY_PLACEHOLDER_IMAGES = new Set([
  'https://www.tiktok.com/shop/images/brinquedo-educativo.jpg',
  'https://cf.shopee.com.br/file/br-11134207-7r98o1d4e5f6',
  'https://cf.shopee.com.br/file/br-11134207-7r98o1z2x3y4',
  'https://http2.mlstatic.com/D_NQ_NP_2X_fone-tws.webp',
  'https://http2.mlstatic.com/D_NQ_NP_2X_garrafa-termica-1l.webp',
  'https://http2.mlstatic.com/D_NQ_NP_2X_kit-ferramentas.webp',
  'https://www.amazon.com.br/images/I/lampada-led-inteligente.jpg',
  'https://cf.shopee.com.br/file/br-11134207-7r98o1a1b2c3',
  'https://www.tiktok.com/shop/images/serum-vitamina-c.jpg',
  'https://www.amazon.com.br/images/I/tenis-corrida-leve.jpg',
])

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
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const Icon = categoryIcons[product.category] ?? categoryIcons.tecnologia
  const src = product.imageUrl
  const knownPlaceholder = !!src && KNOWN_LEGACY_PLACEHOLDER_IMAGES.has(src)
  const failedPhoto = !!src && (knownPlaceholder || failedSrc === src)
  // URLs legadas /imagens/* (Netlify Blobs) não existem mais: usa a capa/arte.
  // Uma foto nova com URL diferente é tentada normalmente.
  if (src && /^https:\/\//.test(src) && !failedPhoto) {
    return (
      <img
        src={src}
        alt={product.name}
        width={width}
        height={width}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => setFailedSrc(src)}
        className={cn('aspect-square w-full object-cover', className)}
      />
    )
  }
  // Quando a foto falha, use arte genérica, sem atribuir características não verificadas.
  if (!failedPhoto && coverFor(product))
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
          categoryGradients[product.category] ?? categoryGradients.tecnologia,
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
