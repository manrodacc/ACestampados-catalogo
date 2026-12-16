export const MAX_TEXTO_LIBRE = 300
export const MAX_CANTIDAD_MINORISTA = 99
const MAX_CARACTERES_MENSAJE = 1500

/**
 * Limpia espacios, '+' y guiones y deja solo dígitos para wa.me.
 */
export function limpiarNumeroWhatsApp(telefono) {
  return String(telefono || '')
    .replace(/[\s+-]/g, '')
    .replace(/\D/g, '')
}

/**
 * Construye el enlace de WhatsApp a partir del número guardado en base de datos.
 */
export function enlaceWhatsApp(telefono, mensaje = '') {
  const numero = limpiarNumeroWhatsApp(telefono)
  if (!numero) return ''

  const textoLimpio = String(mensaje || '').trim().slice(0, MAX_CARACTERES_MENSAJE)
  const texto = textoLimpio ? `?text=${encodeURIComponent(textoLimpio)}` : ''
  return `https://wa.me/${numero}${texto}`
}

/**
 * Abre el chat de WhatsApp en una pestaña nueva de forma segura.
 */
export function abrirWhatsApp(telefono, mensaje = '') {
  const href = enlaceWhatsApp(telefono, mensaje)
  if (!href) return false

  window.open(href, '_blank', 'noopener,noreferrer')
  return true
}

/**
 * Mensaje general del botón flotante en páginas públicas.
 */
export function mensajeConsultaGeneral() {
  return 'Hola ACestampados 👋 Tengo una consulta'
}

function formatearLineaPolo(polo, indice, compacto = false) {
  const partes = [polo.modelo]
  if (polo.algodon) {
    partes.push(compacto ? polo.algodon : `algodón ${polo.algodon}`)
  }
  if (polo.talla) {
    partes.push(compacto ? polo.talla : `talla ${polo.talla}`)
  }
  if (polo.color) {
    partes.push(polo.color)
  }
  if (polo.acabado && polo.acabado.toLowerCase() !== 'normal') {
    partes.push(polo.acabado)
  }
  return `${indice + 1}) ${partes.filter(Boolean).join(', ')} (x${polo.cantidad})`
}

/**
 * Mensaje para pedir uno o varios polos de un diseño del catálogo.
 */
export function mensajePedidoDiseno(diseno, polos = []) {
  const codigo = typeof diseno === 'string' ? diseno : diseno?.codigo || ''
  const nombre = typeof diseno === 'object' ? diseno?.nombre : ''
  const encabezado = [
    'Hola ACestampados 👋 Quiero este pedido:',
    `Diseño: ${codigo}${nombre ? ` (${nombre})` : ''}`,
  ]
  const pie = '¿Me confirman precio y disponibilidad?'

  const lineasCompletas = polos.map((polo, idx) => formatearLineaPolo(polo, idx, false))
  const completo = [...encabezado, ...lineasCompletas, pie].join('\n')
  if (completo.length <= MAX_CARACTERES_MENSAJE) {
    return completo
  }

  const lineasCompactas = []
  for (let i = 0; i < polos.length; i += 1) {
    const candidata = formatearLineaPolo(polos[i], i, true)
    const restantes = polos.length - i
    const reserva = restantes > 1 ? `\n...y ${restantes} polos más` : ''
    const tentativa = [...encabezado, ...lineasCompactas, candidata].join('\n') + reserva + `\n${pie}`
    if (tentativa.length > MAX_CARACTERES_MENSAJE) {
      lineasCompactas.push(`...y ${restantes} polos más`)
      break
    }
    lineasCompactas.push(candidata)
  }

  return [...encabezado, ...lineasCompactas, pie].join('\n')
}

/**
 * Mensaje para solicitar un cambio puntual en un diseño existente.
 */
export function mensajeCambioDiseno(codigo, detalle) {
  const limpio = String(detalle || '').trim().slice(0, MAX_TEXTO_LIBRE)
  return `Hola ACestampados 👋 Quiero el diseño ${codigo} con este cambio:\n${limpio}\n¿Se puede?`
}

/**
 * Mensaje para pedir un diseño que no aparece en el catálogo.
 */
export function mensajeDisenoNoListado(idea) {
  const limpio = String(idea || '').trim().slice(0, MAX_TEXTO_LIBRE)
  return `Hola ACestampados 👋 Busco un diseño de: ${limpio}.\n¿Pueden hacerlo?`
}

/**
 * Mensaje para cotizar un diseño propio (el cliente adjunta la imagen en WhatsApp).
 */
export function mensajeDisenoPropio({ idea, modelo, cantidad }) {
  const limpio = String(idea || '').trim().slice(0, MAX_TEXTO_LIBRE)
  return `Hola ACestampados 👋 Quiero polos con mi diseño: ${limpio}.\nModelo: ${modelo}. Cantidad: ${cantidad}.\nLes envío la imagen por aquí.`
}

/**
 * Mensaje para cotizar pedidos al por mayor.
 */
export function mensajePorMayor({ cantidad, modelo, motivo }) {
  const limpio = String(motivo || '').trim().slice(0, MAX_TEXTO_LIBRE)
  return `Hola ACestampados 👋 Quiero cotizar ${cantidad} polos ${modelo}\npara: ${limpio}.\n¿Cuál sería el precio?`
}
