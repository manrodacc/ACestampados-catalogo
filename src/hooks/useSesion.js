import { useContext } from 'react'
import { SesionContext } from '../context/contextos'

/**
 * Accede al estado y acciones de la sesión de administrador.
 */
export function useSesion() {
  const contexto = useContext(SesionContext)
  if (!contexto) {
    throw new Error('useSesion debe usarse dentro de SesionProvider.')
  }
  return contexto
}
