import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null

/**
 * Devuelve la instancia configurada de Supabase o lanza un error descriptivo.
 */
export function obtenerSupabase() {
  if (!supabase) {
    throw new Error(
      'Faltan las variables VITE_SUPABASE_URL o VITE_SUPABASE_PUBLISHABLE_KEY en .env.',
    )
  }
  return supabase
}
