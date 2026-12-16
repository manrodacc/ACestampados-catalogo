import { obtenerSupabase } from '../lib/supabase'

const CAMPOS_COLOR = ['color_primario', 'color_acento']

function validarTemporada(valores) {
  const nombre = String(valores.nombre || '').trim()
  if (!nombre) throw new Error('Escribe el nombre de la temporada.')
  if (valores.fecha_inicio && valores.fecha_fin && valores.fecha_fin < valores.fecha_inicio) {
    throw new Error('La fecha de fin no puede ser anterior a la fecha de inicio.')
  }
  for (const campo of CAMPOS_COLOR) {
    if (!/^#[0-9a-fA-F]{6}$/.test(valores[campo] || '')) {
      throw new Error('Los colores deben tener el formato #RRGGBB.')
    }
  }
  return nombre
}

/** Consulta la temporada activa mediante la función RPC temporada_actual. */
export async function obtenerTemporadaActual() {
  const { data, error } = await obtenerSupabase().rpc('temporada_actual')
  if (error) throw error
  return Array.isArray(data) ? data[0] ?? null : data ?? null
}

export async function obtenerTemporadaPorSlug(slug) {
  const { data, error } = await obtenerSupabase()
    .from('temporadas').select('*').eq('slug', slug).maybeSingle()
  if (error) throw error
  return data ?? null
}

/** Lista temporadas en el orden de administración. */
export async function listarTemporadas() {
  const { data, error } = await obtenerSupabase()
    .from('temporadas').select('*').order('fecha_inicio', { ascending: false, nullsFirst: false })
  if (error) throw error
  return data ?? []
}

export async function guardarTemporada(id, valores) {
  const nombre = validarTemporada(valores)
  const payload = {
    nombre,
    slug: nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
      .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    fecha_inicio: valores.fecha_inicio || null,
    fecha_fin: valores.fecha_fin || null,
    color_primario: valores.color_primario,
    color_acento: valores.color_acento,
    mensaje_barra: String(valores.mensaje_barra || '').trim() || null,
  }
  const db = obtenerSupabase()
  if (id) {
    const { data, error } = await db.from('temporadas').update(payload).eq('id', id).select().single()
    if (error) throw error
    return data
  }
  const { data, error } = await db.from('temporadas').insert(payload).select().single()
  if (error) throw error
  return data
}

export async function marcarTemporada(id, columna, activo) {
  if (!['forzada', 'por_defecto'].includes(columna)) throw new Error('Acción no válida.')
  const db = obtenerSupabase()
  if (activo) {
    const { error: limpiarError } = await db.from('temporadas').update({ [columna]: false }).neq('id', id)
    if (limpiarError) throw limpiarError
  }
  const { error } = await db.from('temporadas').update({ [columna]: activo }).eq('id', id)
  if (error) throw error
}

/** Elimina temporadas sin borrar su contenido por accidente. */
export async function eliminarTemporada(id) {
  const db = obtenerSupabase()
  const { data: temporada, error: temporadaError } = await db.from('temporadas').select('por_defecto').eq('id', id).single()
  if (temporadaError) throw temporadaError
  if (temporada.por_defecto) throw new Error('No se puede borrar la temporada por defecto. Marca otra como predeterminada primero.')
  const { data: promos, error: consultaError } = await db.from('promociones').select('id').eq('temporada_id', id)
  if (consultaError) throw consultaError
  if (promos?.length) throw new Error('Esta temporada tiene promociones. Elimínalas primero.')
  const { data: categorias, error: categoriasError } = await db.from('categorias').select('id').eq('temporada_id', id)
  if (categoriasError) throw categoriasError
  if (categorias?.length) throw new Error('Esta temporada tiene categorías asignadas. Asígnalas a otra temporada primero.')
  const { error } = await db.from('temporadas').delete().eq('id', id)
  if (error) throw error
}
