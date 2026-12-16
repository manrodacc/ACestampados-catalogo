import { obtenerSupabase } from '../lib/supabase'
import { conCache, limpiarCache } from './cache'

const CLAVE_CACHE = 'modelos'

/**
 * Lista modelos de prendas ordenados. Oculta los inactivos salvo en el panel admin.
 */
export async function listarModelos({ incluirInactivos = false } = {}) {
  const todos = await conCache(CLAVE_CACHE, async () => {
    const supabase = obtenerSupabase()
    const { data, error } = await supabase
      .from('modelos')
      .select('id,nombre,algodones,tallas,colores,acabados,con_anticipacion,activo,orden')
      .order('orden', { ascending: true })

    if (error) throw error
    return data ?? []
  })

  if (incluirInactivos) return todos
  return todos.filter((modelo) => modelo.activo !== false)
}

/**
 * Crea un modelo de prenda con sus listas editables.
 */
export async function crearModelo(modelo) {
  const nombre = String(modelo.nombre || '').trim()
  if (!nombre) throw new Error('Ingresa el nombre del modelo.')

  const existentes = await listarModelos({ incluirInactivos: true })
  const maxOrden = existentes.reduce((max, item) => Math.max(max, item.orden ?? 0), 0)

  const supabase = obtenerSupabase()
  const { data, error } = await supabase
    .from('modelos')
    .insert({
      nombre,
      algodones: modelo.algodones ?? [],
      tallas: modelo.tallas ?? [],
      colores: modelo.colores ?? [],
      acabados: modelo.acabados ?? [],
      con_anticipacion: Boolean(modelo.con_anticipacion),
      activo: modelo.activo !== false,
      orden: maxOrden + 1,
    })
    .select()
    .single()

  if (error) throw error
  invalidarModelos()
  return data
}

/**
 * Actualiza un modelo existente y limpia el caché.
 */
export async function actualizarModelo(id, cambios) {
  const supabase = obtenerSupabase()
  const { data, error } = await supabase
    .from('modelos')
    .update(cambios)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  invalidarModelos()
  return data
}

/**
 * Intercambia el orden entre dos modelos adyacentes.
 */
export async function intercambiarOrdenModelo(primero, segundo) {
  const supabase = obtenerSupabase()
  const ordenA = primero.orden ?? 0
  const ordenB = segundo.orden ?? 0

  const { error: errA } = await supabase
    .from('modelos')
    .update({ orden: ordenB })
    .eq('id', primero.id)
  if (errA) throw errA

  const { error: errB } = await supabase
    .from('modelos')
    .update({ orden: ordenA })
    .eq('id', segundo.id)
  if (errB) {
    await supabase.from('modelos').update({ orden: ordenA }).eq('id', primero.id)
    throw errB
  }

  invalidarModelos()
}

/**
 * Elimina un modelo de prenda.
 */
export async function eliminarModelo(id) {
  const supabase = obtenerSupabase()
  const { error } = await supabase.from('modelos').delete().eq('id', id)
  if (error) throw error
  invalidarModelos()
}

/**
 * Invalida el caché de modelos.
 */
export function invalidarModelos() {
  limpiarCache(CLAVE_CACHE)
}
