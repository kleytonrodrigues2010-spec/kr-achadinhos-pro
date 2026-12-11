import { useRouter } from '@tanstack/react-router'
import { useEffect, useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { supabase } from '@/lib/supabase'
import { updatePassword } from '@/lib/data'

/**
 * Processa o retorno do link de recuperação de senha do Supabase Auth
 * (o link traz type=recovery no endereço e o supabase-js cria a sessão).
 */
export function AuthCallback() {
  const router = useRouter()
  const [pending, setPending] = useState(() => {
    if (typeof window === 'undefined') return false
    const hash = new URLSearchParams(window.location.hash.slice(1))
    const query = new URLSearchParams(window.location.search)
    return hash.get('type') === 'recovery' || query.get('type') === 'recovery'
  })
  const [state, setState] = useState<'idle' | 'saving' | 'error'>('idle')

  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setPending(true)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (state === 'saving') return
    const password = String(new FormData(e.currentTarget).get('password') ?? '')
    setState('saving')
    try {
      await updatePassword(password)
      setPending(false)
      setState('idle')
      history.replaceState(null, '', window.location.pathname)
      toast.success('Senha definida. Bem-vindo(a)!')
      await router.invalidate()
      await router.navigate({ to: '/admin' })
    } catch {
      setState('error')
    }
  }

  return (
    <Dialog open={pending} onOpenChange={(o) => !o && setPending(false)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Definir nova senha</DialogTitle>
          <DialogDescription>Escolha uma senha com pelo menos 8 caracteres.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nova-senha">Senha</Label>
            <Input id="nova-senha" name="password" type="password" minLength={8} required autoComplete="new-password" />
          </div>
          {state === 'error' && (
            <p role="alert" className="text-sm text-destructive">
              Não foi possível salvar a senha. O link pode ter expirado; peça um novo em
              “Esqueci minha senha”.
            </p>
          )}
          <Button type="submit" className="w-full" disabled={state === 'saving'}>
            {state === 'saving' ? 'Salvando…' : 'Salvar senha'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
