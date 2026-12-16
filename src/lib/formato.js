/**
 * Da formato en soles (S/) a un precio ingresado en ajustes sin duplicar el prefijo.
 */
export function formatearSoles(valor) {
  const texto = String(valor ?? '').trim()
  if (!texto) return ''
  return /^s\//i.test(texto) ? texto : `S/ ${texto}`
}
