import { Cargando } from './Cargando'

/**
 * Renderiza de forma uniforme los estados cargando, error y vacío de una pantalla.
 */
export function EstadoConsulta({
  cargando,
  error,
  vacio,
  mensajeCarga,
  mensajeVacio = 'No hay elementos disponibles por el momento.',
  onReintentar,
  children,
}) {
  if (cargando) {
    return <Cargando mensaje={mensajeCarga} />
  }

  if (error) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-red-200 bg-red-50 p-6 text-center text-red-800">
        <p className="font-medium">No pudimos cargar esta sección</p>
        <p className="mt-1 text-sm">{error}</p>
        {onReintentar && (
          <button
            type="button"
            onClick={onReintentar}
            className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800"
          >
            Reintentar
          </button>
        )}
      </div>
    )
  }

  if (vacio) {
    return (
      <div className="rounded-xl border border-[var(--color-borde)] bg-[var(--color-superficie)] p-8 text-center">
        <p className="text-sm text-[var(--color-texto-suave)]">{mensajeVacio}</p>
      </div>
    )
  }

  return children
}
