import { useCallback, useSyncExternalStore } from 'react'

const KEY = 'kr-achadinhos:favoritos'
const EMPTY: string[] = []
const listeners = new Set<() => void>()
let cache: string[] | null = null

function read(): string[] {
  if (cache) return cache
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    cache = Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : []
  } catch {
    cache = []
  }
  return cache
}

function write(ids: string[]) {
  cache = ids
  try {
    localStorage.setItem(KEY, JSON.stringify(ids))
  } catch {
    // armazenamento indisponível (modo privado): mantém apenas em memória
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null
      listener()
    }
  }
  window.addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

/** Favoritos ficam salvos apenas neste navegador (localStorage). */
export function useFavorites() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY)

  const toggle = useCallback((id: string) => {
    const current = read()
    const next = current.includes(id)
      ? current.filter((x) => x !== id)
      : [...current, id]
    write(next)
    return next.includes(id)
  }, [])

  const clear = useCallback(() => write([]), [])

  return {
    ids,
    count: ids.length,
    isFavorite: (id: string) => ids.includes(id),
    toggle,
    clear,
  }
}
