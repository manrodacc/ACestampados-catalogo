import { obtenerSupabase } from '../lib/supabase'
import { conCache, limpiarCache } from './cache'

const CLAVE_CACHE = 'ajustes'

/**
 * Obtiene la configuración general del sitio desde la base de datos.
 */
export async function obtenerAjustes() {
  return conCache(CLAVE_CACHE, async () => {
    const supabase = obtenerSupabase()
    const { data, error } = await supabase
      .from('ajustes')
      .select('id,whatsapp,precio_desde,banner_inicio:banner_path,guia_tallas,entregas_envios:entregas,redes')
      .limit(1)
      .maybeSingle()

    if (error) throw error
    if (!data) return null
    const redes = data.redes && typeof data.redes === 'object' ? data.redes : {}
    return {
      ...data,
      instagram: redes.instagram || '',
      tiktok: redes.tiktok || '',
      facebook: redes.facebook || '',
    }
  })
}

/**
 * Guarda los ajustes del sitio validando que WhatsApp solo tenga dígitos con código de país.
 */
export async function guardarAjustes(datos, idActual = null) {
  const whatsappLimpio = String(datos.whatsapp || '').trim()
  if (whatsappLimpio && !/^[1-9]\d{7,14}$/.test(whatsappLimpio)) {
    throw new Error(
      'El número de WhatsApp debe tener solo dígitos con código de país (ej. 519XXXXXXXX).',
    )
  }

  const supabase = obtenerSupabase()
  const payload = {
    ...datos,
    whatsapp: whatsappLimpio,
  }

  let resultado
  if (idActual) {
    resultado = await supabase
      .from('ajustes')
      .update(payload)
      .eq('id', idActual)
      .select()
      .single()
  } else {
    resultado = await supabase
      .from('ajustes')
      .insert(payload)
      .select()
      .single()
  }

  if (resultado.error) throw resultado.error
  invalidarAjustes()
  return resultado.data
}

/**
 * Invalida el caché de ajustes.
 */
export function invalidarAjustes() {
  limpiarCache(CLAVE_CACHE)
}
