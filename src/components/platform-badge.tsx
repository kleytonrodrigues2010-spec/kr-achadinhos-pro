import { cn } from '@/lib/utils'
import type { PlatformId } from '@/lib/types'

const styles: Record<PlatformId, string> = {
  shopee: 'bg-[#EE4D2D] text-white',
  'mercado-livre': 'bg-[#FFE600] text-[#2D3277]',
  'tiktok-shop': 'bg-black text-white ring-1 ring-[#25F4EE]/70 shadow-[2px_2px_0_#FE2C55]',
  amazon: 'bg-[#232F3E] text-white ring-1 ring-[#FF9900]/70',
}
export const platformLabels: Record<PlatformId, string> = {
  shopee: 'Shopee',
  'mercado-livre': 'Mercado Livre',
  'tiktok-shop': 'TikTok Shop',
  amazon: 'Amazon',
}

/**
 * Marca gráfica simples de cada plataforma (sacola nas cores da loja), usada para
 * identificação visual. Não reproduz os logotipos oficiais, que são marcas registradas.
 */
export function PlatformMark({
  platform,
  className,
}: {
  platform: PlatformId
  className?: string
}) {
  const common = 'M7 9V7a5 5 0 0 1 10 0v2'
  if (platform === 'tiktok-shop') {
    return (
      <svg viewBox="0 0 24 24" className={cn('size-5', className)} aria-hidden>
        <rect width="24" height="24" rx="6" fill="#000" />
        <g fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <g stroke="#25F4EE" transform="translate(-0.8 -0.6)">
            <path d="M5.5 9h13l-1 10.5h-11z" />
            <path d={common} />
          </g>
          <g stroke="#FE2C55" transform="translate(0.8 0.6)">
            <path d="M5.5 9h13l-1 10.5h-11z" />
            <path d={common} />
          </g>
          <g stroke="#fff">
            <path d="M5.5 9h13l-1 10.5h-11z" />
            <path d={common} />
          </g>
        </g>
      </svg>
    )
  }
  const bg = platform === 'shopee' ? '#EE4D2D' : platform === 'amazon' ? '#232F3E' : '#FFE600'
  const fg = platform === 'shopee' ? '#fff' : platform === 'amazon' ? '#FF9900' : '#2D3277'
  const letter = platform === 'shopee' ? 'S' : platform === 'amazon' ? 'A' : 'ML'
  return (
    <svg viewBox="0 0 24 24" className={cn('size-5', className)} aria-hidden>
      <rect width="24" height="24" rx="6" fill={bg} />
      <g fill="none" stroke={fg} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5.5 9h13l-1 10.5h-11z" />
        <path d={common} />
      </g>
      <text
        x="12"
        y="17.4"
        textAnchor="middle"
        fontSize={letter.length > 1 ? 5.6 : 7.5}
        fontWeight="800"
        fontFamily="Inter, system-ui, sans-serif"
        fill={fg}
      >
        {letter}
      </text>
    </svg>
  )
}

export function PlatformBadge({
  platform,
  className,
}: {
  platform: PlatformId
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.7rem] font-bold tracking-wide',
        styles[platform],
        className,
      )}
    >
      {platform === 'tiktok-shop' && <PlatformMark platform={platform} className="-ml-1 size-3.5" />}
      {platformLabels[platform]}
    </span>
  )
}
