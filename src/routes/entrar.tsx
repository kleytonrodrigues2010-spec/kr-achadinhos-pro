import { createFileRoute, Link, useRouter } from '@tanstack/react-router'
import { LockKeyhole, LogOut, ShieldAlert } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { pageHead } from '@/lib/seo'
import { getAdminSession, requestPasswordRecovery, signIn, signOut } from '@/lib/data'
import { supabaseConfigured } from '@/lib/supabase'

export const Route = createFileRoute('/entrar')({
  head: () =>
    pageHead({
      title: 'Entrar na área administrativa',
      description: 'Acesso restrito à equipe do KR Achadinhos PRO.',
      path: '/entrar',
      noindex: true,
    }),
  loader: () => getAdminSession(),
  component: Entrar,
})

function errorMessage(error: unknown): string {
  const status = (error as { status?: number })?.status
  const message = error instanceof Error ? error.message : ''
  if (message.includes('Supabase não configurado')) return message
  if (status === 400 || status === 401) return 'E-mail ou senha incorretos.'
  if (status === 429) return 'Muitas tentativas. Aguarde alguns minutos.'
  return 'Não foi possível entrar. Tente novamente.'
}

function Entrar() {
  const session = Route.useLoaderData()
  const router = useRouter()
  const [state, setState] = useState<'idle' | 'pending'>('idle')
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<'login' | 'recuperar'>('login')

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (state === 'pending') return
    const f = new FormData(e.currentTarget)
    const email = String(f.get('email') ?? '').trim()
    setState('pending')
    setError(null)
    try {
      if (mode === 'recuperar') {
        await requestPasswordRecovery(email)
        toast.success('Se o e-mail estiver cadastrado, você receberá um link para redefinir a senha.')
        setMode('login')
      } else {
        await signIn(email, String(f.get('password') ?? ''))
        await router.invalidate()
        await router.navigate({ to: '/admin' })
      }
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setState('idle')
    }
  }

  async function sair() {
    await signOut().catch(() => {})
    await router.invalidate()
  }

  if (session) {
    return (
      <main className="mx-auto grid max-w-md px-4 py-16">
        <div className="rounded-2xl border bg-card p-6 text-center">
          {session.isAdmin ? (
            <>
              <h1 className="text-2xl font-extrabold">Você já está conectado</h1>
              <p className="mt-2 text-sm text-muted-foreground">{session.email}</p>
              <Button asChild className="mt-5 w-full">
                <Link to="/admin">Ir para o painel</Link>
              </Button>
            </>
          ) : (
            <>
              <ShieldAlert className="mx-auto mb-3 size-10 text-gold" aria-hidden />
              <h1 className="text-2xl font-extrabold">Acesso sem permissão</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                A conta {session.email} ainda não é administradora. O responsável
                pelo site precisa incluir esse e-mail na tabela admin_users do Supabase.
              </p>
            </>
          )}
          <Button variant="outline" className="mt-3 w-full" onClick={sair}>
            <LogOut /> Sair
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto grid max-w-md px-4 py-16">
      <form onSubmit={submit} className="rounded-2xl border bg-card p-6">
        <LockKeyhole className="mb-3 size-8 text-highlight" aria-hidden />
        <h1 className="text-2xl font-extrabold">
          {mode === 'login' ? 'Área administrativa' : 'Recuperar senha'}
        </h1>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">
          Acesso restrito ao administrador. Entre com seu e-mail e senha.
        </p>
        <fieldset disabled={state === 'pending'} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">E-mail</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required />
          </div>
          {mode === 'login' && (
            <div className="space-y-2">
              <Label htmlFor="password">Senha</Label>
              <Input id="password" name="password" type="password" autoComplete="current-password" required />
            </div>
          )}
          {!supabaseConfigured && (
            <p role="alert" className="text-sm text-destructive">
              Supabase ainda não configurado neste site. Veja MIGRACAO-GITHUB-SUPABASE.md.
            </p>
          )}
          {error && (
            <p role="alert" className="text-sm text-destructive">{error}</p>
          )}
          <Button type="submit" className="w-full">
            {state === 'pending' ? 'Aguarde…' : mode === 'login' ? 'Entrar' : 'Enviar link de recuperação'}
          </Button>
          <button
            type="button"
            className="w-full text-center text-sm text-highlight hover:underline"
            onClick={() => {
              setError(null)
              setMode(mode === 'login' ? 'recuperar' : 'login')
            }}
          >
            {mode === 'login' ? 'Esqueci minha senha' : 'Voltar ao login'}
          </button>
        </fieldset>
      </form>
    </main>
  )
}
