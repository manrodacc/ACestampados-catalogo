import { useContext } from 'react'
import { TemporadaContext } from '../context/contextos'

/**
 * Accede a la temporada activa y sus promociones.
 */
export function useTemporada() {
  const contexto = useContext(TemporadaContext)
  if (!contexto) {
    throw new Error('useTemporada debe usarse dentro de TemporadaProvider.')
  }
  return contexto
}
