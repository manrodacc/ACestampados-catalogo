import {
  BUCKET_CATALOGO,
  CACHE_UN_ANO,
  normalizarRutaStorage,
} from '../lib/imagenes'
import { obtenerSupabase } from '../lib/supabase'

/**
 * Sube un archivo al bucket de catálogo con caché de un año.
 */
export async function subirArchivoStorage(ruta, archivo, opciones = {}) {
  const supabase = obtenerSupabase()
  const rutaLimpia = normalizarRutaStorage(ruta, BUCKET_CATALOGO)

  const { error } = await supabase.storage
    .from(BUCKET_CATALOGO)
    .upload(rutaLimpia, archivo, {
      cacheControl: CACHE_UN_ANO,
      contentType: opciones.contentType || archivo.type || undefined,
      upsert: Boolean(opciones.upsert),
    })

  if (error) {
    throw new Error(`No se pudo subir "${archivo.name || rutaLimpia}": ${error.message}`)
  }

  return rutaLimpia
}

/**
 * Elimina uno o varios archivos del storage sin fallar silenciosamente.
 */
export async function eliminarArchivosStorage(rutas = []) {
  const limpias = rutas
    .map((ruta) => normalizarRutaStorage(ruta, BUCKET_CATALOGO))
    .filter(Boolean)

  if (limpias.length === 0) return

  const supabase = obtenerSupabase()
  const { error } = await supabase.storage.from(BUCKET_CATALOGO).remove(limpias)
  if (error) {
    throw new Error(`No se pudieron borrar los archivos del almacenamiento: ${error.message}`)
  }
}
