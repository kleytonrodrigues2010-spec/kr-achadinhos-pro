import { Link, useNavigate } from '@tanstack/react-router'
import { Heart, Menu, Moon, Search, Sun, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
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
          className="h-10 rounded-full shadow-xs pl-9"
          type="search"
        />
      </label>
    </form>
  )
}

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-[background-color,box-shadow] duration-300 after:absolute after:inset-x-0 after:-bottom-px after:h-[2px] after:bg-gradient-to-r after:from-transparent after:via-neon/50 after:to-transparent after:opacity-70 ${
        scrolled
          ? 'bg-background/95 shadow-[0_10px_36px_-16px_rgb(2_6_23/0.35)]'
          : 'bg-background/85'
      }`}
    >
      <div className="mx-auto flex h-[4.25rem] max-w-content items-center gap-4 px-4 sm:px-6">
        <Link to="/" aria-label="KR Achadinhos PRO — página inicial" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Principal" className="ml-2 hidden items-center lg:flex">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="relative rounded-full px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-200 after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-transparent after:transition-colors after:duration-200 hover:bg-accent hover:text-foreground data-[status=active]:font-semibold data-[status=active]:text-highlight data-[status=active]:after:bg-highlight"
              activeOptions={{ exact: item.to === '/' }}
            >
              {item.label}
            </Link>
          ))}
          <a href={`${import.meta.env.BASE_URL}area-18/`} className="rounded-md px-2.5 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground hover:text-foreground" aria-label="Área reservada para maiores de 18 anos">+18</a>
        </nav>
        <HeaderSearch className="ml-auto hidden w-64 md:block lg:w-44 xl:w-64" />
        <Link
          to="/ofertas"
          className="hidden items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-200 via-gold to-amber-400 px-4 py-2 font-display text-sm font-extrabold whitespace-nowrap text-gold-foreground shadow-gold transition-all duration-200 outline-none hover:scale-[1.03] hover:brightness-105 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:scale-100 xl:inline-flex"
        >
          <Zap className="size-4 fill-current" aria-hidden />
          Ofertas do dia
        </Link>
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
                      className="rounded-md px-3 py-3 text-base font-medium transition-colors duration-200 hover:bg-accent active:bg-accent data-[status=active]:font-semibold data-[status=active]:text-highlight"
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
