import { cn } from '@/lib/utils'

/** Grupo de botões de escolha única (rede social, tom, formato…). */
export function OptionGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { id: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={value === o.id}
            onClick={() => onChange(o.id)}
            className={cn(
              'rounded-full border px-3 py-1.5 text-sm font-medium transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none motion-reduce:transition-none',
              value === o.id
                ? 'border-neon bg-neon text-navy'
                : 'bg-background text-muted-foreground hover:border-neon/60 hover:text-foreground',
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
