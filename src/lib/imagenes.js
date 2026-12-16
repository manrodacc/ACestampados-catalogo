export const BUCKET_CATALOGO = import.meta.env.VITE_SUPABASE_BUCKET || 'catalogo'
export const MAX_BYTES_IMAGEN = 10 * 1024 * 1024
export const MAX_BYTES_VIDEO = 15 * 1024 * 1024
export const TIPOS_IMAGEN_PERMITIDOS = ['image/jpeg', 'image/png', 'image/webp']
export const CACHE_UN_ANO = '31536000'

/**
 * Única fuente para resolver URLs públicas de imágenes y videos a partir de su ruta.
 */
export function urlPublica(path, bucket = BUCKET_CATALOGO) {
  if (!path) return ''
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:') ||
    path.startsWith('blob:') ||
    path.startsWith('/')
  ) {
    return path
  }

  const base = String(import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '')
  if (!base) return ''
  let rutaLimpia = path.replace(/^\/+/, '')
  if (rutaLimpia.startsWith(`${bucket}/`)) {
    rutaLimpia = rutaLimpia.slice(bucket.length + 1)
  }

  const archivo = rutaLimpia.split('/').map((parte) => encodeURIComponent(parte)).join('/')
  return `${base}/storage/v1/object/public/${encodeURIComponent(bucket)}/${archivo}`
}

/**
 * Normaliza una ruta relativa dentro del bucket configurado.
 */
export function normalizarRutaStorage(path, bucket = BUCKET_CATALOGO) {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) {
    const marcador = `/object/public/${bucket}/`
    const idx = path.indexOf(marcador)
    return idx >= 0 ? path.slice(idx + marcador.length) : ''
  }
  const limpia = path.replace(/^\/+/, '')
  return limpia.startsWith(`${bucket}/`) ? limpia.slice(bucket.length + 1) : limpia
}

/**
 * Valida formato (jpeg, png, webp) y peso máximo de 10 MB para imágenes de origen.
 */
export function validarArchivoImagen(archivo) {
  if (!archivo) return 'Selecciona una imagen válida.'
  if (!TIPOS_IMAGEN_PERMITIDOS.includes(archivo.type)) {
    return `"${archivo.name}" debe ser JPEG, PNG o WebP.`
  }
  if (archivo.size > MAX_BYTES_IMAGEN) {
    return `"${archivo.name}" supera el límite de 10 MB.`
  }
  return null
}

/**
 * Valida formato MP4 y peso máximo de 15 MB para videos.
 */
export function validarArchivoVideo(archivo) {
  if (!archivo) return 'Selecciona un video válido.'
  const esMp4 =
    archivo.type === 'video/mp4' || archivo.name.toLowerCase().endsWith('.mp4')
  if (!esMp4) {
    return `"${archivo.name}" debe estar en formato MP4.`
  }
  if (archivo.size > MAX_BYTES_VIDEO) {
    return `"${archivo.name}" supera el límite de 15 MB.`
  }
  return null
}

/**
 * Comprime una imagen en el navegador a WebP con las dimensiones indicadas.
 */
export async function comprimirImagen(archivo, opciones = {}) {
  const { default: imageCompression } = await import('browser-image-compression')
  return imageCompression(archivo, {
    maxSizeMB: 1,
    maxWidthOrHeight: 1200,
    initialQuality: 0.8,
    fileType: 'image/webp',
    useWebWorker: true,
    ...opciones,
  })
}

/** Recorta al centro en 4:5 y genera un WebP de 800 × 1000 px. */
export async function recortarPortadaCategoria(archivo) {
  const imagen = await createImageBitmap(archivo)
  try {
    const aspecto = 4 / 5
    let sx = 0
    let sy = 0
    let sw = imagen.width
    let sh = imagen.height
    if (sw / sh > aspecto) {
      sw = sh * aspecto
      sx = (imagen.width - sw) / 2
    } else {
      sh = sw / aspecto
      sy = (imagen.height - sh) / 2
    }

    const canvas = document.createElement('canvas')
    canvas.width = 800
    canvas.height = 1000
    const contexto = canvas.getContext('2d')
    if (!contexto) throw new Error('No se pudo preparar el recorte de la portada.')
    contexto.drawImage(imagen, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((resultado) => {
        if (resultado) resolve(resultado)
        else reject(new Error('No se pudo convertir la portada a WebP.'))
      }, 'image/webp', 0.84)
    })
    return new File([blob], 'portada-categoria.webp', { type: 'image/webp' })
  } finally {
    imagen.close()
  }
}

/**
 * Genera versión normal (máx. 1200 px) y miniatura (máx. 400 px) en WebP.
 */
export async function generarVersionesWebP(archivo) {
  const [normal, miniatura] = await Promise.all([
    comprimirImagen(archivo, {
      maxWidthOrHeight: 1200,
      initialQuality: 0.8,
      fileType: 'image/webp',
    }),
    comprimirImagen(archivo, {
      maxWidthOrHeight: 400,
      maxSizeMB: 0.055,
      initialQuality: 0.76,
      fileType: 'image/webp',
    }),
  ])

  return { normal, miniatura }
}

/**
 * Genera un identificador único para nombrar archivos en Storage.
 */
export function generarUuid() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}
