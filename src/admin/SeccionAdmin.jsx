import { EstadoConsulta } from '../components/EstadoConsulta'

/**
 * Vista tabular reutilizable para listados del panel de administración.
 */
export function SeccionAdmin({
  titulo,
  cargando,
  error,
  items,
  mensajeVacio,
  onReintentar,
  renderFila,
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">{titulo}</h1>
        {!cargando && !error && (
          <span className="text-xs text-[var(--color-texto-suave)]">
            {items.length} registros
          </span>
        )}
      </div>

      <EstadoConsulta
        cargando={cargando}
        error={error}
        vacio={items.length === 0}
        mensajeVacio={mensajeVacio}
        onReintentar={onReintentar}
      >
        <div className="divide-y divide-[var(--color-borde)] overflow-hidden rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)]">
          {items.map(renderFila)}
        </div>
      </EstadoConsulta>
    </section>
  )
}
