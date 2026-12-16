import {
  generarUuid,
  generarVersionesWebP,
  validarArchivoImagen,
} from '../lib/imagenes'
import { obtenerSupabase } from '../lib/supabase'
import { eliminarArchivosStorage, subirArchivoStorage } from './storage'

const TAMANO_PAGINA = 16
const COLUMNAS_LISTADO = 'id,nombre,codigo,categoria_id,destacado,visible,created_at,categorias(id,nombre,prefijo,slug),diseno_imagenes(id,path,thumb_path,orden)'

function normalizarDiseno(diseno) {
  if (!diseno) return diseno
  const imagenes = Array.isArray(diseno.diseno_imagenes)
    ? [...diseno.diseno_imagenes]
        .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0))
        .map((imagen, indice) => ({
          ...imagen,
          ruta: imagen.path || imagen.ruta || '',
          miniatura_ruta: imagen.thumb_path || imagen.miniatura_ruta || imagen.path || '',
          es_principal: indice === 0,
        }))
    : []
  return { ...diseno, diseno_imagenes: imagenes }
}

/**
 * Devuelve las imágenes de un diseño ordenadas colocando primero la principal.
 */
export function ordenarImagenesDiseno(diseno) {
  const lista = Array.isArray(diseno?.diseno_imagenes)
    ? diseno.diseno_imagenes.map((imagen) => ({
        ...imagen,
        ruta: imagen.path || imagen.ruta || '',
        miniatura_ruta: imagen.thumb_path || imagen.miniatura_ruta || imagen.path || '',
      }))
    : []
  return lista.sort((a, b) => {
    if (Boolean(a.es_principal) !== Boolean(b.es_principal)) {
      return a.es_principal ? -1 : 1
    }
    return (a.orden ?? 0) - (b.orden ?? 0)
  })
}

/**
 * Obtiene la ruta de imagen o miniatura principal de un diseño.
 */
export function obtenerImagenPrincipalDiseno(diseno, { miniatura = false } = {}) {
  const ordenadas = ordenarImagenesDiseno(diseno)
  if (ordenadas.length > 0) {
    const primera = ordenadas[0]
    return miniatura
      ? primera.miniatura_ruta || primera.ruta
      : primera.ruta || primera.miniatura_ruta
  }
  return diseno?.imagen || diseno?.imagen_url || ''
}

/**
 * Lista diseños paginados con filtros opcionales de categoría, búsqueda y visibilidad.
 */
export async function listarDisenos({
  categoriaId = null,
  busqueda = '',
  soloDestacados = false,
  pagina = 1,
  porPagina = TAMANO_PAGINA,
  orden = 'nuevos',
  incluirOcultos = false,
} = {}) {
  const supabase = obtenerSupabase()
  const desde = (Math.max(1, pagina) - 1) * porPagina
  const hasta = desde + porPagina - 1

  let query = supabase
    .from('disenos')
    .select(COLUMNAS_LISTADO, {
      count: 'exact',
    })
    .order(orden === 'az' ? 'nombre' : 'created_at', { ascending: orden === 'az' })
    .range(desde, hasta)

  if (!incluirOcultos) {
    query = query.neq('visible', false)
  }

  if (soloDestacados) {
    query = query.eq('destacado', true)
  }

  if (categoriaId) {
    query = query.eq('categoria_id', categoriaId)
  }

  const termino = String(busqueda || '').trim()
  if (termino) {
    const limpio = termino.replace(/[%_,()]/g, '')
    query = query.or(`nombre.ilike.%${limpio}%,codigo.ilike.%${limpio}%`)
  }

  let { data, error, count } = await query
  if (error?.code === '42703' && /thumb_path|created_at/.test(String(error.message))) {
    query = supabase
      .from('disenos')
      .select('id,nombre,codigo,categoria_id,destacado,visible,categorias(id,nombre,prefijo,slug),diseno_imagenes(id,path,orden)', { count: 'exact' })
      .order(orden === 'az' ? 'nombre' : 'id', { ascending: orden === 'az' })
      .range(desde, hasta)
    if (!incluirOcultos) query = query.neq('visible', false)
    if (soloDestacados) query = query.eq('destacado', true)
    if (categoriaId) query = query.eq('categoria_id', categoriaId)
    const termino = String(busqueda || '').trim()
    if (termino) {
      const limpio = termino.replace(/[%_,()]/g, '')
      query = query.or(`nombre.ilike.%${limpio}%,codigo.ilike.%${limpio}%`)
    }
    ;({ data, error, count } = await query)
  }
  if (error) throw error

  return {
    items: (data ?? []).map(normalizarDiseno),
    total: count ?? 0,
    pagina,
    porPagina,
  }
}

/**
 * Obtiene el detalle completo de un diseño y sus imágenes a partir de su código.
 */
export async function obtenerDiseno(codigo) {
  const supabase = obtenerSupabase()
  const { data, error } = await supabase
    .from('disenos')
    .select('*, categorias(id, nombre, prefijo, slug), diseno_imagenes(*)')
    .eq('codigo', codigo)
    .maybeSingle()

  if (error) throw error
  return normalizarDiseno(data)
}

/**
 * Calcula el siguiente código automático para un prefijo (ej. PAR-001).
 */
export async function siguienteCodigoCategoria(prefijo) {
  const prefijoLimpio = String(prefijo || '').trim().toUpperCase()
  if (!prefijoLimpio) return ''

  const supabase = obtenerSupabase()
  const { data, error } = await supabase
    .from('disenos')
    .select('codigo')
    .ilike('codigo', `${prefijoLimpio}-%`)

  if (error) throw error

  const patron = new RegExp(`^${prefijoLimpio}-(\\d+)$`, 'i')
  let mayor = 0

  for (const fila of data ?? []) {
    const coincidencia = String(fila.codigo || '').match(patron)
    if (coincidencia) {
      const numero = Number.parseInt(coincidencia[1], 10)
      if (numero > mayor) mayor = numero
    }
  }

  return `${prefijoLimpio}-${String(mayor + 1).padStart(3, '0')}`
}

async function subirLoteImagenesDiseno({
  disenoId,
  codigo,
  archivos,
  ordenInicial = 0,
  onProgreso,
}) {
  const rutasSubidas = []
  const filas = []
  const total = archivos.length

  try {
    for (let i = 0; i < total; i += 1) {
      const archivo = archivos[i]
      onProgreso?.(Math.round((i / total) * 80), `Procesando imagen ${i + 1} de ${total}...`)

      let versiones
      try {
        versiones = await generarVersionesWebP(archivo)
      } catch {
        throw new Error(`No se pudo convertir "${archivo.name}" a WebP.`)
      }

      const idArchivo = generarUuid()
      const rutaNormal = `disenos/${codigo}/${idArchivo}.webp`
      const rutaMini = `disenos/${codigo}/${idArchivo}-mini.webp`

      onProgreso?.(
        Math.round(((i + 0.5) / total) * 80),
        `Subiendo "${archivo.name}" (${i + 1}/${total})...`,
      )

      const subidaNormal = await subirArchivoStorage(rutaNormal, versiones.normal, {
        contentType: 'image/webp',
      })
      rutasSubidas.push(subidaNormal)

      const subidaMini = await subirArchivoStorage(rutaMini, versiones.miniatura, {
        contentType: 'image/webp',
      })
      rutasSubidas.push(subidaMini)

      filas.push({
        diseno_id: disenoId,
        path: subidaNormal,
        thumb_path: subidaMini,
        orden: ordenInicial + i + 1,
      })
    }

    onProgreso?.(90, 'Guardando registro de imágenes...')
    const supabase = obtenerSupabase()
    const { data, error } = await supabase
      .from('diseno_imagenes')
      .insert(filas)
      .select()

    if (error) {
      throw new Error(`No se pudieron guardar las imágenes en base de datos: ${error.message}`)
    }

    onProgreso?.(100, 'Completado')
    return data ?? []
  } catch (err) {
    if (rutasSubidas.length > 0) {
      await eliminarArchivosStorage(rutasSubidas).catch(() => {})
    }
    throw err
  }
}

/**
 * Crea un diseño nuevo con reintento único si choca el código y sube sus imágenes WebP.
 */
export async function crearDisenoConImagenes({
  nombre,
  categoriaId,
  prefijo,
  codigo,
  archivos = [],
  destacado = false,
  visible = true,
  onProgreso,
}) {
  const nombreLimpio = String(nombre || '').trim()
  let codigoFinal = String(codigo || '').trim().toUpperCase()

  if (!nombreLimpio) throw new Error('Ingresa el nombre del diseño.')
  if (!categoriaId) throw new Error('Elige una categoría.')
  if (!codigoFinal) throw new Error('El código no puede estar vacío.')
  if (archivos.length === 0) throw new Error('Selecciona al menos una imagen.')

  for (const archivo of archivos) {
    const errorArchivo = validarArchivoImagen(archivo)
    if (errorArchivo) throw new Error(errorArchivo)
  }

  const supabase = obtenerSupabase()

  const intentarInsert = async (codigoIntento) =>
    supabase
      .from('disenos')
      .insert({
        nombre: nombreLimpio,
        categoria_id: categoriaId,
        codigo: codigoIntento,
        destacado,
        visible,
      })
      .select()
      .single()

  let { data, error } = await intentarInsert(codigoFinal)

  if (error?.code === '23505' && prefijo) {
    codigoFinal = await siguienteCodigoCategoria(prefijo)
    const reintento = await intentarInsert(codigoFinal)
    data = reintento.data
    error = reintento.error
  }

  if (error) throw error
  const disenoCreado = data

  try {
    await subirLoteImagenesDiseno({
      disenoId: disenoCreado.id,
      codigo: disenoCreado.codigo,
      archivos,
      ordenInicial: 0,
      onProgreso,
    })
  } catch (err) {
    await supabase.from('disenos').delete().eq('id', disenoCreado.id)
    throw err
  }

  return obtenerDiseno(disenoCreado.codigo)
}

/**
 * Añade nuevas imágenes WebP a un diseño existente con rollback si falla.
 */
export async function agregarImagenesDiseno(diseno, archivos, onProgreso) {
  if (!archivos?.length) throw new Error('Selecciona al menos una imagen.')
  for (const archivo of archivos) {
    const errorArchivo = validarArchivoImagen(archivo)
    if (errorArchivo) throw new Error(errorArchivo)
  }

  const existentes = ordenarImagenesDiseno(diseno)
  const maxOrden = existentes.reduce((max, item) => Math.max(max, item.orden ?? 0), 0)

  return subirLoteImagenesDiseno({
    disenoId: diseno.id,
    codigo: diseno.codigo,
    archivos,
    ordenInicial: maxOrden,
    onProgreso,
  })
}

/**
 * Actualiza campos de un diseño (nombre, categoría, código, destacado o visibilidad).
 */
export async function actualizarDiseno(id, cambios) {
  const supabase = obtenerSupabase()
  const { data, error } = await supabase
    .from('disenos')
    .update(cambios)
    .eq('id', id)
    .select('*, categorias(id, nombre, prefijo, slug), diseno_imagenes(*)')
    .single()

  if (error) throw error
  return normalizarDiseno(data)
}

/**
 * Guarda el nuevo orden y cuál imagen es la principal en diseno_imagenes.
 */
export async function guardarOrdenImagenesDiseno(imagenes) {
  const supabase = obtenerSupabase()
  const ordenadas = [...imagenes]
  const principal = ordenadas.findIndex((imagen) => imagen.es_principal)
  if (principal > 0) ordenadas.unshift(...ordenadas.splice(principal, 1))
  for (let i = 0; i < ordenadas.length; i += 1) {
    const img = ordenadas[i]
    const { error } = await supabase
      .from('diseno_imagenes')
      .update({
        orden: i + 1,
      })
      .eq('id', img.id)

    if (error) throw error
  }
}

/**
 * Elimina una imagen individual de un diseño en base de datos y storage.
 */
export async function eliminarImagenDiseno(imagen) {
  const supabase = obtenerSupabase()
  const { error } = await supabase
    .from('diseno_imagenes')
    .delete()
    .eq('id', imagen.id)

  if (error) throw error

  const rutas = [imagen.path || imagen.ruta, imagen.thumb_path || imagen.miniatura_ruta].filter(Boolean)
  if (rutas.length > 0) {
    await eliminarArchivosStorage(rutas)
  }
}

/**
 * Elimina un diseño completo junto con sus registros e imágenes en storage.
 */
export async function eliminarDiseno(diseno) {
  const supabase = obtenerSupabase()
  const { data: imagenes, error: errImgs } = await supabase
    .from('diseno_imagenes')
    .select('id,path,thumb_path')
    .eq('diseno_id', diseno.id)

  if (errImgs) throw errImgs

  const rutas = (imagenes ?? [])
    .flatMap((img) => [img.path, img.thumb_path])
    .concat(diseno.imagen_url ? [diseno.imagen_url] : [])
    .filter(Boolean)

  const { error: errDelImgs } = await supabase
    .from('diseno_imagenes')
    .delete()
    .eq('diseno_id', diseno.id)
  if (errDelImgs) throw errDelImgs

  const { error: errDelDiseno } = await supabase
    .from('disenos')
    .delete()
    .eq('id', diseno.id)
  if (errDelDiseno) throw errDelDiseno

  if (rutas.length > 0) {
    await eliminarArchivosStorage(rutas)
  }
}
