const almacen = new Map()
const TTL_POR_DEFECTO_MS = Number.POSITIVE_INFINITY

/**
 * Ejecuta una consulta con caché simple en memoria para datos poco cambiantes.
 */
export async function conCache(clave, consulta, ttlMs = TTL_POR_DEFECTO_MS) {
  const entrada = almacen.get(clave)
  if (entrada && Date.now() < entrada.expira) {
    return entrada.valor
  }

  const promesa = Promise.resolve().then(consulta)
  almacen.set(clave, { valor: promesa, expira: Date.now() + ttlMs })
  try {
    const valor = await promesa
    almacen.set(clave, { valor: Promise.resolve(valor), expira: Date.now() + ttlMs })
    return valor
  } catch (error) {
    almacen.delete(clave)
    throw error
  }
}

/**
 * Invalida una clave o todo el caché en memoria tras cambios del panel admin.
 */
export function limpiarCache(clave) {
  if (clave) {
    almacen.delete(clave)
    return
  }
  almacen.clear()
}
