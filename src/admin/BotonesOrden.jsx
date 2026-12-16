/**
 * Controles táctiles de subir y bajar para ordenar elementos de una lista.
 */
export function BotonesOrden({
  esPrimero,
  esUltimo,
  deshabilitado = false,
  onSubir,
  onBajar,
}) {
  return (
    <div className="flex gap-1.5">
      <button
        type="button"
        disabled={deshabilitado || esPrimero}
        onClick={onSubir}
        aria-label="Subir"
        className="min-h-10 min-w-10 rounded-xl border border-[var(--color-borde)] px-3 text-sm font-semibold disabled:opacity-35"
      >
        ↑
      </button>
      <button
        type="button"
        disabled={deshabilitado || esUltimo}
        onClick={onBajar}
        aria-label="Bajar"
        className="min-h-10 min-w-10 rounded-xl border border-[var(--color-borde)] px-3 text-sm font-semibold disabled:opacity-35"
      >
        ↓
      </button>
    </div>
  )
}
