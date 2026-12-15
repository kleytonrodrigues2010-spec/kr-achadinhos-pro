import { createFileRoute, Link, Outlet, redirect, useRouter } from '@tanstack/react-router'
import { LayoutDashboard, LogOut, Package, Radar, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { pageHead } from '@/lib/seo'
import { getAdminSession, signOut } from '@/lib/data'

export const Route = createFileRoute('/admin')({
  // a proteção real dos dados é o RLS do Supabase (só admin escreve/lê comissões);
  // este guard apenas evita exibir o painel para quem não está autorizado
  beforeLoad: async () => {
    const session = await getAdminSession()
    if (!session?.isAdmin) throw redirect({ to: '/entrar' })
    return { session }
  },
  head: () =>
    pageHead({
      title: 'Área administrativa',
      description: 'Painel administrativo do KR Achadinhos PRO.',
      path: '/admin',
      noindex: true,
    }),
  component: AdminLayout,
})

const items = [
  { to: '/admin', label: 'Painel', icon: LayoutDashboard, exact: true },
  { to: '/admin/radar', label: 'Radar de Promoções', icon: Radar, exact: false },
  { to: '/admin/produtos', label: 'Produtos e links', icon: Package, exact: false },
  { to: '/admin/comissoes', label: 'Comissões', icon: Wallet, exact: false },
] as const

function AdminLayout() {
  const { session } = Route.useRouteContext()
  const router = useRouter()
  return (
    <div className="mx-auto max-w-content px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy px-5 py-4 text-white">
        <div>
          <p className="text-xs font-semibold tracking-wider text-neon uppercase">Área administrativa</p>
          <p className="text-sm text-slate-300">{session.email}</p>
        </div>
        <nav aria-label="Administração" className="flex flex-wrap gap-1">
          {items.map(({ to, label, icon: Icon, exact }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact }}
              className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white data-[status=active]:bg-white/10 data-[status=active]:text-neon"
            >
              <Icon className="size-4" aria-hidden /> {label}
            </Link>
          ))}
        </nav>
        <Button
          variant="outline"
          size="sm"
          className="border-white/20 bg-transparent text-white hover:bg-white/10 dark:bg-transparent"
          onClick={async () => {
            await signOut().catch(() => {})
            await router.invalidate()
            await router.navigate({ to: '/entrar' })
          }}
        >
          <LogOut /> Sair
        </Button>
      </div>
      <Outlet />
    </div>
  )
}
