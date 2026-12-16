/**
 * Diálogo de confirmación explícita antes de eliminar cualquier recurso.
 */
export function ConfirmarEliminacion({
  abierto,
  titulo = 'Confirmar eliminación',
  descripcion,
  ocupado = false,
  onCancelar,
  onConfirmar,
}) {
  if (!abierto) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center">
      <div className="w-full max-w-md space-y-4 rounded-2xl bg-[var(--color-fondo)] p-5 shadow-xl">
        <h2 className="text-lg font-bold text-[var(--color-texto)]">{titulo}</h2>
        <p className="text-sm text-[var(--color-texto-suave)]">{descripcion}</p>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={ocupado}
            onClick={onCancelar}
            className="min-h-11 rounded-xl border border-[var(--color-borde)] px-4 py-2.5 text-sm font-medium disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={ocupado}
            onClick={onConfirmar}
            className="min-h-11 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {ocupado ? 'Eliminando...' : 'Sí, eliminar'}
          </button>
        </div>
      </div>
    </div>
  )
}
