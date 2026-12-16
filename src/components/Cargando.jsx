/**
 * Indicador de carga reutilizable para pantallas y secciones.
 */
export function Cargando({ mensaje = 'Cargando...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
      <div
        className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--color-borde)] border-t-[var(--color-acento)]"
        role="status"
        aria-label={mensaje}
      />
      <p className="text-sm text-[var(--color-texto-suave)]">{mensaje}</p>
    </div>
  )
}
