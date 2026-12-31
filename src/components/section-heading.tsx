export function SectionHeading({
  id,
  title,
  subtitle,
  action,
}: {
  id: string
  title: React.ReactNode
  subtitle?: string
  action?: React.ReactNode
}) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
      <div>
        <h2 id={id} className="text-[1.7rem] font-extrabold tracking-tight sm:text-[2.1rem] sm:leading-tight">{title}</h2>
        <div
          aria-hidden
          className="mt-3 h-[5px] w-20 rounded-full bg-gradient-to-r from-neon via-neon/70 to-gold shadow-[0_0_14px_rgb(34_211_238/0.45)]"
        />
        {subtitle && <p className="mt-2.5 text-sm text-muted-foreground sm:text-base">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}
