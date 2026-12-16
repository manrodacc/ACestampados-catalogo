import { comprimirImagen, generarUuid, validarArchivoImagen } from '../lib/imagenes'
import { obtenerSupabase } from '../lib/supabase'
import { eliminarArchivosStorage, subirArchivoStorage } from './storage'

/** Obtiene solo promociones visibles, incluyendo las globales y las de la temporada activa. */
export async function listarPromociones(temporadaId = null) {
  const db = obtenerSupabase()
  let query = db.from('promociones')
    .select('id,tipo,titulo,subtitulo,enlace,imagen,imagen_desktop,imagen_mobile,temporada_id,visible,orden')
    .eq('visible', true).order('orden', { ascending: true })
  if (temporadaId) query = query.or(`temporada_id.is.null,temporada_id.eq.${temporadaId}`)
  else query = query.is('temporada_id', null)
  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

export async function listarPromocionesAdmin(temporadaId) {
  const { data, error } = await obtenerSupabase().from('promociones').select('*')
    .eq('temporada_id', temporadaId).order('orden', { ascending: true })
  if (error) throw error
  return data ?? []
}

async function prepararImagen(archivo, tipo, sufijo) {
  if (!archivo) return null
  const errorValidacion = validarArchivoImagen(archivo)
  if (errorValidacion) throw new Error(errorValidacion)
  const webp = await comprimirImagen(archivo, {
    maxWidthOrHeight: tipo === 'hero' ? 1920 : 1000,
    maxSizeMB: tipo === 'hero' ? 0.28 : 0.18,
    initialQuality: 0.8,
  })
  const ruta = `promociones/${sufijo}/${generarUuid()}.webp`
  await subirArchivoStorage(ruta, webp, { contentType: 'image/webp' })
  return ruta
}

/** Crea o actualiza un banner o flyer y revierte las subidas si falla la base. */
export async function guardarPromocion(temporadaId, valores, archivos = {}, existente = null) {
  if (!['hero', 'flyer'].includes(valores.tipo)) throw new Error('Elige banner principal o flyer.')
  if (!String(valores.titulo || '').trim()) throw new Error('Escribe un título para la promoción.')
  if (valores.enlace && (!valores.enlace.startsWith('/') || valores.enlace.startsWith('//'))) {
    throw new Error('El enlace debe ser interno y comenzar con una sola /.')
  }
  const nuevoDesktop = await prepararImagen(archivos.desktop, valores.tipo, 'desktop')
  let nuevoMobile = null
  let nuevaImagen = null
  try {
    nuevoMobile = await prepararImagen(archivos.mobile, valores.tipo, 'mobile')
    nuevaImagen = await prepararImagen(archivos.imagen, valores.tipo, 'imagen')
    const payload = {
      temporada_id: temporadaId || null,
      tipo: valores.tipo,
      titulo: String(valores.titulo).trim(),
      subtitulo: String(valores.subtitulo || '').trim() || null,
      enlace: String(valores.enlace || '').trim() || null,
      imagen_desktop: nuevoDesktop || existente?.imagen_desktop || null,
      imagen_mobile: nuevoMobile || existente?.imagen_mobile || null,
      imagen: nuevaImagen || existente?.imagen || nuevoDesktop || existente?.imagen_desktop || null,
      visible: valores.visible !== false,
      orden: existente?.orden ?? valores.orden ?? 0,
    }
    const db = obtenerSupabase()
    const { data, error } = existente
      ? await db.from('promociones').update(payload).eq('id', existente.id).select().single()
      : await db.from('promociones').insert(payload).select().single()
    if (error) throw error
    const reemplazadas = [
      nuevoDesktop && existente?.imagen_desktop,
      nuevoMobile && existente?.imagen_mobile,
      nuevaImagen && existente?.imagen,
    ].filter(Boolean)
    if (reemplazadas.length) await eliminarArchivosStorage(reemplazadas)
    return data
  } catch (error) {
    await eliminarArchivosStorage([nuevoDesktop, nuevoMobile, nuevaImagen].filter(Boolean)).catch(() => {})
    throw error
  }
}

export async function actualizarPromocion(id, payload) {
  const { error } = await obtenerSupabase().from('promociones').update(payload).eq('id', id)
  if (error) throw error
}

export async function eliminarPromocion(promocion) {
  const { error } = await obtenerSupabase().from('promociones').delete().eq('id', promocion.id)
  if (error) throw error
  const rutas = [promocion.imagen_desktop, promocion.imagen_mobile, promocion.imagen].filter(Boolean)
  if (rutas.length) await eliminarArchivosStorage([...new Set(rutas)])
}

export async function ordenarPromociones(items, desde, hasta) {
  const db = obtenerSupabase()
  const a = items[desde]
  const b = items[hasta]
  const { error: errorA } = await db.from('promociones').update({ orden: b.orden }).eq('id', a.id)
  if (errorA) throw errorA
  const { error: errorB } = await db.from('promociones').update({ orden: a.orden }).eq('id', b.id)
  if (errorB) {
    await db.from('promociones').update({ orden: a.orden }).eq('id', a.id)
    throw errorB
  }
}
