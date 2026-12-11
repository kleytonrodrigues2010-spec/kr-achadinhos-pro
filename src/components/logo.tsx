import { cn } from '@/lib/utils'

/** Símbolo exclusivo: sacola de compras com as letras KR e um raio. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-label="Logotipo KR Achadinhos PRO"
      className={cn('size-10 shrink-0', className)}
    >
      <defs>
        <linearGradient id="kr-bag" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22D3EE" />
          <stop offset="1" stopColor="#0891B2" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="#101827" />
      {/* alças da sacola */}
      <path
        d="M23 22v-4a9 9 0 0 1 18 0v4"
        fill="none"
        stroke="#22D3EE"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* corpo da sacola */}
      <path d="M14 22h36l-2.6 30.2A4.2 4.2 0 0 1 43.2 56H20.8a4.2 4.2 0 0 1-4.2-3.8Z" fill="url(#kr-bag)" />
      {/* KR */}
      <text
        x="29"
        y="47"
        textAnchor="middle"
        fontFamily="Sora, Inter, system-ui, sans-serif"
        fontWeight="800"
        fontSize="18"
        fill="#101827"
        letterSpacing="-0.5"
      >
        KR
      </text>
      {/* raio */}
      <path
        d="M47 6 38.5 21h6l-3.5 13L52 16h-6.5L49.5 6Z"
        fill="#FACC15"
        stroke="#101827"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="leading-none">
        <span className="block font-display text-[1.05rem] font-extrabold tracking-tight">
          KR Achadinhos <span className="text-gold">PRO</span>
        </span>
        <span className="hidden text-[0.68rem] font-medium text-muted-foreground sm:block">
          Achados inteligentes, economia de verdade.
        </span>
      </span>
    </span>
  )
}
