import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EstadoConsulta } from '../components/EstadoConsulta'
import { SolicitudDisenoNoListado } from '../components/SolicitudDisenoNoListado'
import { TarjetaDiseno } from '../components/TarjetaDiseno'
import { obtenerAjustes } from '../data/ajustes'
import { listarCategorias } from '../data/categorias'
import { listarDisenos } from '../data/disenos'
import { useConsulta } from '../hooks/useConsulta'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useSeo } from '../hooks/useSeo'
import { urlPublica } from '../lib/imagenes'

/**
 * Catálogo con categorías con portada, buscador por nombre o código y cuadrícula móvil de 2 columnas.
 */
export function Catalogo() {
  const [busqueda, setBusqueda] = useState('')
  const busquedaDebounced = useDebouncedValue(busqueda, 300)
  const [pagina, setPagina] = useState(1)
  const [mostrarNoListado, setMostrarNoListado] = useState(false)

  const { datos: ajustes } = useConsulta(obtenerAjustes, [])
  const {
    datos: categorias,
    cargando: cargandoCategorias,
    error: errorCategorias,
    recargar: recargarCategorias,
  } = useConsulta(listarCategorias, [])
  const {
    datos: disenosData,
    cargando: cargandoDisenos,
    error: errorDisenos,
    recargar: recargarDisenos,
  } = useConsulta(
    () => listarDisenos({ busqueda: busquedaDebounced, pagina, porPagina: 16 }),
    [busquedaDebounced, pagina],
  )

  useSeo({
    titulo: 'Catálogo',
    descripcion: 'Explora nuestras categorías y diseños personalizados en ACestampados.',
  })

  const items = disenosData?.items ?? []
  const totalPaginas = disenosData
    ? Math.max(1, Math.ceil(disenosData.total / disenosData.porPagina))
    : 1
  const hayBusqueda = busqueda.trim().length > 0

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h1 className="text-2xl font-bold">Catálogo</h1>
        <input
          type="search"
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value)
            setPagina(1)
          }}
          placeholder="Buscar diseño por nombre o código (ej. PAR-001)..."
          className="min-h-12 w-full rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] px-4 py-2.5 text-base"
        />
      </div>

      {!hayBusqueda && (
        <section className="space-y-4">
          <h2 className="text-lg font-bold">Categorías</h2>
          <EstadoConsulta
            cargando={cargandoCategorias}
            error={errorCategorias}
            vacio={!categorias?.length}
            mensajeVacio="Aún no hay categorías disponibles."
            onReintentar={recargarCategorias}
          >
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {(categorias ?? []).map((categoria) => {
                const portada = urlPublica(categoria.portada_url)
                return (
                  <Link
                    key={categoria.id}
                    to={`/catalogo/${categoria.slug}`}
                    className="group overflow-hidden rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] transition hover:border-[var(--color-acento)]"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--color-superficie)]">
                      {portada ? (
                        <img
                          src={portada}
                          alt={categoria.nombre}
                          width="400"
                          height="300"
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs font-semibold text-[var(--color-texto-suave)]">
                          {categoria.prefijo}
                        </div>
                      )}
                    </div>
                    <p className="p-3 text-center text-sm font-semibold">{categoria.nombre}</p>
                  </Link>
                )
              })}
            </div>
          </EstadoConsulta>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-lg font-bold">
          {hayBusqueda ? `Resultados para "${busqueda.trim()}"` : 'Todos los diseños'}
        </h2>

        <EstadoConsulta
          cargando={cargandoDisenos}
          error={errorDisenos}
          vacio={items.length === 0}
          mensajeVacio={
            hayBusqueda
              ? 'No encontramos diseños con ese nombre o código.'
              : 'No hay diseños disponibles en el catálogo.'
          }
          onReintentar={recargarDisenos}
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {items.map((diseno) => (
              <TarjetaDiseno
                key={diseno.id}
                diseno={diseno}
                precioDesde={ajustes?.precio_desde}
              />
            ))}
          </div>

          {totalPaginas > 1 && (
            <div className="flex items-center justify-center gap-3 pt-4">
              <button
                type="button"
                disabled={pagina <= 1}
                onClick={() => setPagina((p) => p - 1)}
                className="min-h-10 rounded-xl border border-[var(--color-borde)] px-4 text-sm disabled:opacity-40"
              >
                Anterior
              </button>
              <span className="text-sm text-[var(--color-texto-suave)]">
                Página {pagina} de {totalPaginas}
              </span>
              <button
                type="button"
                disabled={pagina >= totalPaginas}
                onClick={() => setPagina((p) => p + 1)}
                className="min-h-10 rounded-xl border border-[var(--color-borde)] px-4 text-sm disabled:opacity-40"
              >
                Ver más
              </button>
            </div>
          )}
        </EstadoConsulta>
      </section>

      <section className="space-y-3 border-t border-[var(--color-borde)] pt-6">
        <button
          type="button"
          onClick={() => setMostrarNoListado((v) => !v)}
          className="min-h-11 rounded-xl border border-[var(--color-borde)] px-4 py-2 text-sm font-semibold"
        >
          {mostrarNoListado ? 'Ocultar solicitud' : 'Quiero un diseño que no veo'}
        </button>

        {mostrarNoListado && <SolicitudDisenoNoListado telefono={ajustes?.whatsapp} />}
      </section>
    </div>
  )
}
