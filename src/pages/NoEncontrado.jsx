import { Link } from 'react-router-dom'
import { useSeo } from '../hooks/useSeo'

/**
 * Página 404 con enlace directo al catálogo.
 */
export function NoEncontrado() {
  useSeo({
    titulo: 'Página no encontrada',
    descripcion: 'La ruta solicitada no existe.',
  })

  return (
    <div className="mx-auto max-w-md space-y-4 py-16 text-center">
      <p className="text-4xl font-bold text-[var(--color-acento)]">404</p>
      <h1 className="text-2xl font-bold">Página no encontrada</h1>
      <p className="text-sm text-[var(--color-texto-suave)]">
        La página que buscas no existe o cambió de dirección.
      </p>
      <Link
        to="/catalogo"
        className="inline-block rounded-lg bg-[var(--color-primario)] px-5 py-2.5 text-sm font-medium text-white"
      >
        Ir al catálogo
      </Link>
    </div>
  )
}
