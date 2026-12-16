/**
 * Muestra el resultado de una acción administrativa ("Guardado" o "Error: ...").
 */
export function AvisoAccion({ aviso, onCerrar }) {
  if (!aviso) return null

  const esError = aviso.tipo === 'error'
  const estilos = esError
    ? 'border-red-200 bg-red-50 text-red-800'
    : 'border-emerald-200 bg-emerald-50 text-emerald-800'

  return (
    <div
      role="status"
      className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm font-medium ${estilos}`}
    >
      <span>{esError ? `Error: ${aviso.mensaje}` : aviso.mensaje}</span>
      {onCerrar && (
        <button
          type="button"
          onClick={onCerrar}
          className="shrink-0 rounded-lg px-2 py-1 text-xs opacity-75 hover:opacity-100"
        >
          Cerrar
        </button>
      )}
    </div>
  )
}
