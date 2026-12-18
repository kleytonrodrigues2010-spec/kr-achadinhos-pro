import {
  Car,
  CookingPot,
  Dumbbell,
  Home,
  Laptop,
  NotebookPen,
  Shirt,
  Sparkles,
  Wrench,
  type LucideIcon,
} from 'lucide-react'
import type { CategoryId } from '@/lib/types'

export const categoryIcons: Record<CategoryId, LucideIcon> = {
  tecnologia: Laptop,
  casa: Home,
  cozinha: CookingPot,
  beleza: Sparkles,
  moda: Shirt,
  academia: Dumbbell,
  ferramentas: Wrench,
  automotivo: Car,
  papelaria: NotebookPen,
}

/** Gradientes por categoria usados como arte enquanto não há imagem cadastrada. */
export const categoryGradients: Record<CategoryId, string> = {
  tecnologia: 'from-cyan-400/30 via-sky-500/15 to-transparent',
  casa: 'from-amber-300/30 via-yellow-400/10 to-transparent',
  cozinha: 'from-orange-400/30 via-amber-400/10 to-transparent',
  beleza: 'from-pink-400/30 via-fuchsia-400/10 to-transparent',
  moda: 'from-violet-400/30 via-indigo-400/10 to-transparent',
  academia: 'from-emerald-400/30 via-teal-400/10 to-transparent',
  ferramentas: 'from-yellow-400/35 via-amber-500/10 to-transparent',
  automotivo: 'from-slate-300/30 via-cyan-400/10 to-transparent',
  papelaria: 'from-rose-300/30 via-orange-300/10 to-transparent',
}
