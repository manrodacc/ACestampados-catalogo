/**
 * Barra de progreso para compresión y subida de archivos.
 */
export function BarraProgreso({ porcentaje = 0, etiqueta = '' }) {
  const valor = Math.min(100, Math.max(0, porcentaje))

  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs text-[var(--color-texto-suave)]">
        <span>{etiqueta || 'Procesando...'}</span>
        <span>{valor}%</span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--color-borde)]">
        <div
          className="h-full rounded-full bg-[var(--color-acento)] transition-all duration-200"
          style={{ width: `${valor}%` }}
        />
      </div>
    </div>
  )
}
