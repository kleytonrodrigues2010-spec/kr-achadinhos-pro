import { Link, useNavigate } from '@tanstack/react-router'
import { Heart, Menu, Moon, Search, Sun } from 'lucide-react'
import { useState } from 'react'
import { Logo } from '@/components/logo'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { useFavorites } from '@/hooks/use-favorites'
import { useTheme } from '@/hooks/use-theme'

const nav = [
  { to: '/', label: 'Início' },
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/ofertas', label: 'Promoções do Dia' },
  { to: '/comparador', label: 'Comparador' },
  { to: '/gerador', label: 'Textos' },
  { to: '/roteiros', label: 'Roteiros' },
] as const

function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const label = theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'
  return (
    <Button variant="ghost" size="icon" onClick={toggle} aria-label={label} title={label}>
      {theme === 'dark' ? <Sun /> : <Moon />}
    </Button>
  )
}

function FavoritesLink() {
  const { count } = useFavorites()
  return (
    <Button variant="ghost" size="icon" asChild className="relative">
      <Link to="/favoritos" aria-label={`Favoritos (${count})`} title="Favoritos">
        <Heart />
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[0.6rem] font-bold leading-4 text-gold-foreground">
            {count}
          </span>
        )}
      </Link>
    </Button>
  )
}

export function HeaderSearch({ className, onDone }: { className?: string; onDone?: () => void }) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  return (
    <form
      role="search"
      className={className}
      onSubmit={(e) => {
        e.preventDefault()
        void navigate({ to: '/catalogo', search: q.trim() ? { q: q.trim() } : {} })
        onDone?.()
      }}
    >
      <label className="relative block">
        <span className="sr-only">Pesquisar produtos</span>
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar achadinhos…"
          className="h-10 rounded-full pl-9"
          type="search"
        />
      </label>
    </form>
  )
}

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-content items-center gap-4 px-4 sm:px-6">
        <Link to="/" aria-label="KR Achadinhos PRO — página inicial" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Principal" className="ml-2 hidden items-center lg:flex">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="rounded-md px-2.5 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground data-[status=active]:text-highlight"
              activeOptions={{ exact: item.to === '/' }}
            >
              {item.label}
            </Link>
          ))}
          <a href={`${import.meta.env.BASE_URL}area-18/`} className="rounded-md px-2.5 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground hover:text-foreground" aria-label="Área reservada para maiores de 18 anos">+18</a>
        </nav>
        <HeaderSearch className="ml-auto hidden w-64 md:block lg:w-44 xl:w-64" />
        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <FavoritesLink />
          <ThemeToggle />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Abrir menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-sm">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
                <SheetDescription>Navegue pelo KR Achadinhos PRO</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-4 px-4">
                <HeaderSearch onDone={() => setOpen(false)} />
                <nav aria-label="Menu móvel" className="flex flex-col">
                  {[...nav, { to: '/favoritos', label: 'Favoritos' } as const].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpen(false)}
                      activeOptions={{ exact: item.to === '/' }}
                      className="rounded-md px-3 py-3 text-base font-medium hover:bg-accent data-[status=active]:text-highlight"
                    >
                      {item.label}
                    </Link>
                  ))}
                  <a href={`${import.meta.env.BASE_URL}area-18/`} className="rounded-md px-3 py-3 text-base font-medium hover:bg-accent">Área reservada +18</a>
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
