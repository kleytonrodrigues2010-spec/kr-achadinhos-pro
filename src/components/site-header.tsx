import { Link, useNavigate } from '@tanstack/react-router'
import {
  CalendarDays,
  ChevronDown,
  Flame,
  Gift,
  Heart,
  House,
  LayoutGrid,
  Menu,
  Moon,
  Search,
  Star,
  Sun,
  Tag,
  UserRound,
  Zap,
} from 'lucide-react'
import { useState } from 'react'
import { categories } from '@/data/fixtures'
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
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={label}
      title={label}
    >
      {theme === 'dark' ? <Sun /> : <Moon />}
    </Button>
  )
}

function FavoritesLink() {
  const { count } = useFavorites()
  return (
    <Button variant="ghost" asChild className="relative kr-header-icon">
      <Link
        to="/favoritos"
        aria-label={`Favoritos (${count})`}
        title="Favoritos"
      >
        <Heart />
        <span className="hidden xl:inline">Favoritos</span>
        {count > 0 && (
          <span className="absolute -top-0.5 -right-0.5 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[0.6rem] font-bold leading-4 text-gold-foreground">
            {count}
          </span>
        )}
      </Link>
    </Button>
  )
}

export function HeaderSearch({
  className,
  onDone,
}: {
  className?: string
  onDone?: () => void
}) {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  return (
    <form
      role="search"
      className={className}
      onSubmit={(e) => {
        e.preventDefault()
        void navigate({
          to: '/catalogo',
          search: q.trim() ? { q: q.trim() } : {},
        })
        onDone?.()
      }}
    >
      <label className="relative block">
        <span className="sr-only">Pesquisar produtos</span>
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Buscar produtos, ofertas e achadinhos..."
          className="h-11 rounded-full pl-10 pr-14"
          type="search"
        />
        <button type="submit" aria-label="Buscar" className="kr-search-submit">
          <Search />
        </button>
      </label>
    </form>
  )
}

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  return (
    <header className="kr-header">
      <div className="kr-header-main">
        <Link
          to="/"
          aria-label="KR Achadinhos PRO — página inicial"
          className="kr-brand"
        >
          <Logo />
        </Link>
        <HeaderSearch className="kr-header-search" />
        <div className="kr-header-actions">
          <FavoritesLink />
          <Link to="/entrar" className="kr-account">
            <UserRound />
            <span>Minha Conta</span>
          </Link>
          <ThemeToggle />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Abrir menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-sm">
              <SheetHeader>
                <SheetTitle>Menu KR</SheetTitle>
                <SheetDescription>
                  Navegue pelo KR Achadinhos PRO
                </SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-4 px-4">
                <HeaderSearch onDone={() => setOpen(false)} />
                <Link
                  to="/"
                  hash="calendario-365"
                  onClick={() => setOpen(false)}
                  className="rounded-lg bg-gold p-3 font-bold text-navy"
                >
                  Calendário 365
                </Link>
                <nav aria-label="Menu completo" className="flex flex-col">
                  {[
                    ...nav,
                    { to: '/favoritos', label: 'Favoritos' } as const,
                    { to: '/entrar', label: 'Minha conta' } as const,
                  ].map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className="rounded-md px-3 py-3 text-base font-medium hover:bg-accent data-[status=active]:text-highlight"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <div className="kr-nav-bar">
        <button
          type="button"
          className="kr-categories"
          aria-controls="kr-category-menu"
          aria-expanded={categoriesOpen}
          onClick={() => setCategoriesOpen(!categoriesOpen)}
        >
          <Menu /> Categorias <ChevronDown />
        </button>
        <nav aria-label="Principal" className="kr-nav-links">
          <Link to="/ofertas">
            <Flame /> Ofertas do Dia
          </Link>
          <Link to="/catalogo" search={{}}>
            <Zap /> Catálogo
          </Link>
          <Link to="/comparador">
            <Tag /> Comparador
          </Link>
          <Link to="/" hash="destaques">
            <Star /> Destaques
          </Link>
          <Link to="/" hash="calendario-365">
            <CalendarDays /> Calendário 365
          </Link>
          <Link to="/catalogo" search={{}}>
            <Gift /> Achadinhos PRO
          </Link>
          <Link to="/ofertas" className="kr-special">
            <CalendarDays /> Promoções Especiais
          </Link>
        </nav>
      </div>
      {categoriesOpen && (
        <nav
          id="kr-category-menu"
          className="kr-category-menu"
          aria-label="Categorias de produtos"
        >
          {categories.map((c) => (
            <Link
              key={c.id}
              to="/catalogo"
              search={{ categoria: c.id }}
              onClick={() => setCategoriesOpen(false)}
            >
              {c.label}
            </Link>
          ))}
        </nav>
      )}
      <nav className="kr-mobile-bottom" aria-label="Navegação móvel">
        <Link to="/">
          <House />
          Início
        </Link>
        <Link to="/catalogo" search={{}}>
          <LayoutGrid />
          Produtos
        </Link>
        <Link to="/ofertas">
          <Flame />
          Ofertas
        </Link>
        <Link to="/" hash="calendario-365">
          <CalendarDays />
          Calendário
        </Link>
        <Link to="/favoritos">
          <Heart />
          Favoritos
        </Link>
      </nav>
    </header>
  )
}
