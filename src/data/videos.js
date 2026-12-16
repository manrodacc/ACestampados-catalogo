import {
  comprimirImagen,
  generarUuid,
  validarArchivoImagen,
  validarArchivoVideo,
} from '../lib/imagenes'
import { obtenerSupabase } from '../lib/supabase'
import { eliminarArchivosStorage, subirArchivoStorage } from './storage'

async function generarPosterDesdeVideo(archivo) {
  const url = URL.createObjectURL(archivo)
  const video = document.createElement('video')
  video.muted = true
  video.playsInline = true
  video.preload = 'metadata'
  try {
    await new Promise((resolve, reject) => {
      const timer = window.setTimeout(() => reject(new Error('El video tardó demasiado en abrirse para generar su póster.')), 8000)
      video.onloadeddata = () => { window.clearTimeout(timer); resolve() }
      video.onerror = () => { window.clearTimeout(timer); reject(new Error('No se pudo generar el póster de este video.')) }
      video.src = url
      video.load()
    })
    const canvas = document.createElement('canvas')
    const escala = Math.min(1, 720 / video.videoWidth)
    canvas.width = Math.max(1, Math.round(video.videoWidth * escala))
    canvas.height = Math.max(1, Math.round(video.videoHeight * escala))
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((resolve, reject) => canvas.toBlob(
      (resultado) => resultado ? resolve(resultado) : reject(new Error('No se pudo guardar el póster generado.')),
      'image/webp', 0.78,
    ))
    return new File([blob], 'poster.webp', { type: 'image/webp' })
  } finally {
    video.removeAttribute('src')
    video.load()
    URL.revokeObjectURL(url)
  }
}

/**
 * Lista videos ordenados. Oculta los no visibles salvo en el panel admin.
 */
export async function listarVideos({ incluirOcultos = false } = {}) {
  const supabase = obtenerSupabase()
  let query = supabase
    .from('videos')
    .select('id,titulo,video_url,poster_url,diseno_id,visible,orden,disenos(id,codigo,nombre)')
    .order('orden', { ascending: true })

  if (!incluirOcultos) {
    query = query.neq('visible', false)
  }

  const { data, error } = await query
  if (error) throw error
  return data ?? []
}

/**
 * Sube un video MP4 (y póster opcional) y crea su registro en base de datos.
 */
export async function crearVideo({
  titulo,
  archivoVideo,
  archivoPoster = null,
  disenoId = null,
  visible = true,
  onProgreso,
}) {
  const tituloLimpio = String(titulo || '').trim()
  if (!tituloLimpio) throw new Error('Ingresa un título para el video.')

  const errorVideo = validarArchivoVideo(archivoVideo)
  if (errorVideo) throw new Error(errorVideo)

  if (archivoPoster) {
    const errorPoster = validarArchivoImagen(archivoPoster)
    if (errorPoster) throw new Error(errorPoster)
  }

  const existentes = await listarVideos({ incluirOcultos: true })
  const maxOrden = existentes.reduce((max, item) => Math.max(max, item.orden ?? 0), 0)
  const rutasSubidas = []

  try {
    const uuid = generarUuid()
    let posterRuta = null

    const posterFinal = archivoPoster || await generarPosterDesdeVideo(archivoVideo)
    if (posterFinal) {
      onProgreso?.(20, 'Comprimiendo póster...')
      const posterWebp = await comprimirImagen(posterFinal, {
        maxWidthOrHeight: 800,
        initialQuality: 0.8,
      })
      posterRuta = await subirArchivoStorage(`videos/${uuid}-poster.webp`, posterWebp, {
        contentType: 'image/webp',
      })
      rutasSubidas.push(posterRuta)
    }

    onProgreso?.(50, 'Subiendo video MP4...')
    const videoRuta = await subirArchivoStorage(`videos/${uuid}.mp4`, archivoVideo, {
      contentType: 'video/mp4',
    })
    rutasSubidas.push(videoRuta)

    onProgreso?.(85, 'Guardando video...')
    const supabase = obtenerSupabase()
    const { data, error } = await supabase
      .from('videos')
      .insert({
        titulo: tituloLimpio,
        video_url: videoRuta,
        poster_url: posterRuta,
        diseno_id: disenoId || null,
        visible,
        orden: maxOrden + 1,
      })
      .select('*, disenos(id, codigo, nombre)')
      .single()

    if (error) throw error
    onProgreso?.(100, 'Completado')
    return data
  } catch (err) {
    if (rutasSubidas.length > 0) {
      await eliminarArchivosStorage(rutasSubidas).catch(() => {})
    }
    throw err
  }
}

/**
 * Actualiza metadatos, visibilidad o diseño enlazado de un video.
 */
export async function actualizarVideo(id, cambios) {
  const supabase = obtenerSupabase()
  const { data, error } = await supabase
    .from('videos')
    .update(cambios)
    .eq('id', id)
    .select('*, disenos(id, codigo, nombre)')
    .single()

  if (error) throw error
  return data
}

/**
 * Intercambia el orden entre dos videos adyacentes.
 */
export async function intercambiarOrdenVideo(primero, segundo) {
  const supabase = obtenerSupabase()
  const ordenA = primero.orden ?? 0
  const ordenB = segundo.orden ?? 0

  const { error: errA } = await supabase
    .from('videos')
    .update({ orden: ordenB })
    .eq('id', primero.id)
  if (errA) throw errA

  const { error: errB } = await supabase
    .from('videos')
    .update({ orden: ordenA })
    .eq('id', segundo.id)
  if (errB) {
    await supabase.from('videos').update({ orden: ordenA }).eq('id', primero.id)
    throw errB
  }
}

/**
 * Elimina el registro del video junto con el archivo MP4 y póster del storage.
 */
export async function eliminarVideo(video) {
  const supabase = obtenerSupabase()
  const { error } = await supabase.from('videos').delete().eq('id', video.id)
  if (error) throw error

  const rutas = [video.video_url || video.url, video.poster_url].filter(Boolean)
  if (rutas.length > 0) {
    await eliminarArchivosStorage(rutas)
  }
}
