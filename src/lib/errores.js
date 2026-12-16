/**
 * Traduce errores técnicos de Supabase/red a mensajes claros en español sin códigos técnicos.
 */
export function mensajeErrorClaro(error, respaldo = 'No se pudo completar la operación.') {
  if (!error) return respaldo

  const texto = typeof error === 'string' ? error : error.message || ''
  const textoMinus = texto.toLowerCase()

  if (textoMinus.includes('sin permiso')) {
    return 'Sin permiso'
  }
  if (textoMinus.includes('invalid login credentials')) {
    return 'Correo o contraseña incorrectos.'
  }
  if (textoMinus.includes('email not confirmed')) {
    return 'Debes confirmar tu correo antes de ingresar.'
  }
  if (textoMinus.includes('duplicate key') || error?.code === '23505') {
    return 'Ya existe un registro con ese identificador o código.'
  }
  if (textoMinus.includes('foreign key') || error?.code === '23503') {
    return 'No se puede completar porque está en uso por otros registros.'
  }
  if (
    textoMinus.includes('row-level security') ||
    textoMinus.includes('permission denied') ||
    error?.code === '42501'
  ) {
    return 'Sin permiso para realizar esta acción.'
  }
  if (textoMinus.includes('failed to fetch') || textoMinus.includes('network')) {
    return 'Sin conexión. Revisa tu internet e intenta nuevamente.'
  }

  return texto || respaldo
}
