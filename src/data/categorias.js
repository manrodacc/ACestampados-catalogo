import {
  BUCKET_CATALOGO,
  comprimirImagen,
  generarUuid,
  normalizarRutaStorage,
  recortarPortadaCategoria,
  validarArchivoImagen,
} from '../lib/imagenes'
import { obtenerSupabase } from '../lib/supabase'
import { conCache, limpiarCache } from './cache'
import { eliminarArchivosStorage, subirArchivoStorage } from './storage'

const CLAVE_CACHE = 'categorias'

/**
 * Genera un slug sin tildes, sin espacios ni caracteres especiales.
 */
export function generarSlug(nombre) {
  return String(nombre || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

/**
 * Normaliza un prefijo de categoría de 3 a 4 letras mayúsculas.
 */
export function normalizarPrefijo(prefijo) {
  return String(prefijo || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z]/g, '')
    .toUpperCase()
    .slice(0, 4)
}

/**
 * Lista categorías ordenadas. Oculta las no visibles salvo en el panel admin.
 */
export async function listarCategorias({ incluirOcultas = false } = {}) {
  const todas = await conCache(CLAVE_CACHE, async () => {
    const supabase = obtenerSupabase()
    const respuesta = await supabase.rpc('listar_categorias_con_portada')
    let data = respuesta.data
    let error = respuesta.error

    if (error && (error.code === 'PGRST202' || error.code === '42883')) {
      const respaldo = await supabase
        .from('categorias')
        .select('id,nombre,slug,prefijo,portada_url:portada_path,temporada_id,visible,orden')
        .order('orden', { ascending: true })
      data = respaldo.data
      error = respaldo.error
    }

    if (error) throw error
    return (data ?? []).map((categoria) => ({
      ...categoria,
      portada_url: categoria.portada_url ?? categoria.portada_path ?? null,
    }))
  })

  if (incluirOcultas) return todas
  return todas.filter((cat) => cat.visible !== false)
}

/**
 * Obtiene una categoría específica a partir de su slug.
 */
export async function obtenerCategoriaPorSlug(slug) {
  const categorias = await listarCategorias()
  const encontrada = categorias.find((categoria) => categoria.slug === slug)
  if (encontrada) return encontrada

  const supabase = obtenerSupabase()
  const { data, error } = await supabase
    .from('categorias')
    .select('id,nombre,slug,prefijo,portada_url:portada_path,temporada_id,visible,orden')
    .eq('slug', slug)
    .maybeSingle()

  if (error) throw error
  return data ?? null
}

/**
 * Cuenta cuántos diseños pertenecen a una categoría.
 */
export async function contarDisenosPorCategoria(categoriaId) {
  const supabase = obtenerSupabase()
  const { count, error } = await supabase
    .from('disenos')
    .select('id', { count: 'exact', head: true })
    .eq('categoria_id', categoriaId)

  if (error) throw error
  return count ?? 0
}

async function subirPortadaCategoria(archivo, slug) {
  const errorValidacion = validarArchivoImagen(archivo)
  if (errorValidacion) throw new Error(errorValidacion)

  const recortada = await recortarPortadaCategoria(archivo)
  const webp = await comprimirImagen(recortada, {
    maxWidthOrHeight: 1000,
    maxSizeMB: 0.09,
    initialQuality: 0.8,
  })
  const ruta = `categorias/${slug || 'categoria'}/${generarUuid()}.webp`
  return subirArchivoStorage(ruta, webp, { contentType: 'image/webp' })
}

/**
 * Crea una categoría generando el slug automáticamente y subiendo la portada opcional.
 */
export async function crearCategoria({
  nombre,
  prefijo,
  portadaArchivo = null,
  temporadaId = null,
  visible = true,
}) {
  const nombreLimpio = String(nombre || '').trim()
  const prefijoLimpio = normalizarPrefijo(prefijo)
  const slug = generarSlug(nombreLimpio)

  if (!nombreLimpio) throw new Error('Ingresa el nombre de la categoría.')
  if (!/^[A-Z]{3,4}$/.test(prefijoLimpio)) {
    throw new Error('El prefijo debe tener entre 3 y 4 letras mayúsculas.')
  }
  if (!slug) throw new Error('El nombre debe generar un identificador válido.')

  const existentes = await listarCategorias({ incluirOcultas: true })
  if (existentes.some((categoria) => categoria.prefijo === prefijoLimpio)) {
    throw new Error('Ese prefijo ya está asignado a otra categoría.')
  }
  const maxOrden = existentes.reduce((max, item) => Math.max(max, item.orden ?? 0), 0)

  let portadaRuta = null
  if (portadaArchivo) {
    portadaRuta = await subirPortadaCategoria(portadaArchivo, slug)
  }

  const supabase = obtenerSupabase()
  const { data, error } = await supabase
    .from('categorias')
    .insert({
      nombre: nombreLimpio,
      slug,
      prefijo: prefijoLimpio,
      portada_path: portadaRuta,
      temporada_id: temporadaId || null,
      visible,
      orden: maxOrden + 1,
    })
    .select()
    .single()

  if (error) {
    if (portadaRuta) {
      await eliminarArchivosStorage([portadaRuta]).catch(() => {})
    }
    throw error
  }

  invalidarCategorias()
  return data
}

/**
 * Actualiza una categoría. Bloquea cambiar el prefijo si ya tiene diseños.
 */
export async function actualizarCategoria(
  id,
  { nombre, prefijo, temporadaId, visible },
  { portadaArchivo = null, portadaAnterior = null } = {},
) {
  const supabase = obtenerSupabase()
  const payload = {}

  if (nombre !== undefined) {
    const nombreLimpio = String(nombre).trim()
    if (!nombreLimpio) throw new Error('El nombre no puede estar vacío.')
    payload.nombre = nombreLimpio
    payload.slug = generarSlug(nombreLimpio)
  }

  if (prefijo !== undefined) {
    const prefijoLimpio = normalizarPrefijo(prefijo)
    if (!/^[A-Z]{3,4}$/.test(prefijoLimpio)) {
      throw new Error('El prefijo debe tener entre 3 y 4 letras mayúsculas.')
    }
    const existentes = await listarCategorias({ incluirOcultas: true })
    const actual = existentes.find((cat) => cat.id === id)
    if (existentes.some((cat) => cat.id !== id && cat.prefijo === prefijoLimpio)) {
      throw new Error('Ese prefijo ya está asignado a otra categoría.')
    }
    if (actual && actual.prefijo !== prefijoLimpio) {
      const totalDisenos = await contarDisenosPorCategoria(id)
      if (totalDisenos > 0) {
        throw new Error('No puedes cambiar el prefijo porque ya tiene diseños asociados.')
      }
    }
    payload.prefijo = prefijoLimpio
  }

  if (temporadaId !== undefined) {
    payload.temporada_id = temporadaId || null
  }
  if (visible !== undefined) {
    payload.visible = visible
  }

  let nuevaPortada = null
  if (portadaArchivo) {
    const existentes = await listarCategorias({ incluirOcultas: true })
    const slug = payload.slug || existentes.find((cat) => cat.id === id)?.slug || id
    nuevaPortada = await subirPortadaCategoria(portadaArchivo, slug)
    payload.portada_path = nuevaPortada
  }

  const { data, error } = await supabase
    .from('categorias')
    .update(payload)
    .eq('id', id)
    .select()
    .single()

  if (error) {
    if (nuevaPortada) {
      await eliminarArchivosStorage([nuevaPortada]).catch(() => {})
    }
    throw error
  }

  if (nuevaPortada && portadaAnterior) {
    await eliminarArchivosStorage([portadaAnterior])
  }

  invalidarCategorias()
  return data
}

/**
 * Intercambia el orden entre dos categorías adyacentes.
 */
export async function intercambiarOrdenCategoria(primera, segunda) {
  const supabase = obtenerSupabase()
  const ordenA = primera.orden ?? 0
  const ordenB = segunda.orden ?? 0

  const { error: errA } = await supabase
    .from('categorias')
    .update({ orden: ordenB })
    .eq('id', primera.id)
  if (errA) throw errA

  const { error: errB } = await supabase
    .from('categorias')
    .update({ orden: ordenA })
    .eq('id', segunda.id)
  if (errB) {
    await supabase.from('categorias').update({ orden: ordenA }).eq('id', primera.id)
    throw errB
  }

  invalidarCategorias()
}

/**
 * Reasigna todos los diseños de una categoría hacia otra.
 */
export async function moverDisenosCategoria(origenId, destinoId) {
  if (!destinoId || origenId === destinoId) {
    throw new Error('Selecciona una categoría de destino diferente.')
  }

  const supabase = obtenerSupabase()
  const { error } = await supabase
    .from('disenos')
    .update({ categoria_id: destinoId })
    .eq('categoria_id', origenId)

  if (error) throw error
}

/**
 * Elimina una categoría solo si no tiene diseños y limpia su portada del storage.
 */
export async function eliminarCategoria(categoria) {
  const total = await contarDisenosPorCategoria(categoria.id)
  if (total > 0) {
    throw new Error(
      `La categoría tiene ${total} diseños. Muévelos a otra categoría antes de eliminar.`,
    )
  }

  const supabase = obtenerSupabase()
  let respaldoPortada = null
  let rutaPortada = ''
  if (categoria.portada_url) {
    rutaPortada = normalizarRutaStorage(categoria.portada_url, BUCKET_CATALOGO)
    const { data, error: errorDescarga } = await supabase.storage.from(BUCKET_CATALOGO).download(rutaPortada)
    if (errorDescarga) throw new Error(`No se pudo preparar la portada para borrar la categoría: ${errorDescarga.message}`)
    respaldoPortada = data
    await eliminarArchivosStorage([rutaPortada])
  }

  const { error } = await supabase.from('categorias').delete().eq('id', categoria.id)
  if (error) {
    if (respaldoPortada && rutaPortada) {
      const { error: errorRestauracion } = await supabase.storage.from(BUCKET_CATALOGO).upload(rutaPortada, respaldoPortada, {
        upsert: true,
        cacheControl: '31536000',
        contentType: 'image/webp',
      })
      if (errorRestauracion) {
        throw new Error(`No se pudo eliminar la categoría y tampoco restaurar su portada: ${errorRestauracion.message}`)
      }
    }
    throw error
  }

  invalidarCategorias()
}

/**
 * Invalida el caché de categorías.
 */
export function invalidarCategorias() {
  limpiarCache(CLAVE_CACHE)
}
