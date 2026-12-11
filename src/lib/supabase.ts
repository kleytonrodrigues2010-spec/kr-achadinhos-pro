import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

/**
 * Cliente público do Supabase. A anon key pode ficar no site: quem protege
 * os dados são as políticas RLS (leitura pública só de produtos publicados;
 * escrita e comissões só para admin). Nunca coloque a service_role aqui.
 * Sem as variáveis, o site público usa os produtos de reserva (seed) e o
 * admin mostra que falta configurar o Supabase.
 */
export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      })
    : null

export const supabaseConfigured = supabase !== null
export const PRODUCT_IMAGES_BUCKET = 'product-images'

export function requireSupabase(): SupabaseClient {
  if (!supabase) {
    throw new Error(
      'Supabase não configurado. Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (veja MIGRACAO-GITHUB-SUPABASE.md).',
    )
  }
  return supabase
}
