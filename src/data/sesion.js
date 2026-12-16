import { obtenerSupabase, supabase } from '../lib/supabase'

/**
 * Obtiene la sesión actual de autenticación.
 */
export async function obtenerSesionActual() {
  if (!supabase) return null
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session ?? null
}

/**
 * Comprueba si el usuario autenticado figura en la tabla admins.
 */
export async function verificarEsAdmin(usuarioId) {
  if (!usuarioId) return false
  const cliente = obtenerSupabase()
  const { data, error } = await cliente
    .from('admins')
    .select('user_id')
    .eq('user_id', usuarioId)
    .maybeSingle()

  if (error) throw error
  return Boolean(data)
}

/**
 * Inicia sesión con correo y contraseña para el panel de administración.
 */
export async function iniciarSesion({ email, password }) {
  const cliente = obtenerSupabase()
  const { data, error } = await cliente.auth.signInWithPassword({
    email,
    password,
  })
  if (error) throw error
  return data
}

/**
 * Cierra la sesión actual.
 */
export async function cerrarSesion() {
  const cliente = obtenerSupabase()
  const { error } = await cliente.auth.signOut()
  if (error) throw error
}

/**
 * Suscribe un callback a los cambios de estado de autenticación.
 */
export function suscribirCambioSesion(callback) {
  if (!supabase) return () => {}
  const {
    data: { subscription },
  } = supabase.auth.onAuthStateChange((_evento, sesion) => {
    callback(sesion ?? null)
  })
  return () => subscription.unsubscribe()
}
