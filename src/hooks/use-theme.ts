import { useCallback, useSyncExternalStore } from 'react'

export type Theme = 'dark' | 'light'
export const THEME_KEY = 'kr-achadinhos:tema'

/** Script executado antes da pintura para evitar "piscar" o tema errado. Escuro é o padrão. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem('${THEME_KEY}');if(t!=='light'){document.documentElement.classList.add('dark')}}catch(e){document.documentElement.classList.add('dark')}})()`

const listeners = new Set<() => void>()

function current(): Theme {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useTheme() {
  const theme = useSyncExternalStore<Theme>(subscribe, current, () => 'dark')
  const toggle = useCallback(() => {
    const next: Theme = current() === 'dark' ? 'light' : 'dark'
    document.documentElement.classList.toggle('dark', next === 'dark')
    try {
      localStorage.setItem(THEME_KEY, next)
    } catch {
      // ignora
    }
    listeners.forEach((l) => l())
  }, [])
  return { theme, toggle }
}
