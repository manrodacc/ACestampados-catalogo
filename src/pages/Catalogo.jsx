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
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div><p className="eyebrow text-[var(--muted)]">Explora la colección</p><h1 className="display-title mt-2">Catálogo</h1></div>
        <p className="max-w-sm text-sm text-[var(--muted)]">Elige una categoría o busca tu diseño por nombre o código.</p>
      </div>
      <div className="mb-8">
        <input
          type="search"
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value)
            setPagina(1)
          }}
          placeholder="Buscar diseño por nombre o código (ej. PAR-001)..."
          className="field-clean min-h-[54px] w-full border-[var(--ink)] px-4 py-2.5 text-base"
        />
      </div>

      {!hayBusqueda && (
        <section className="mb-12">
          <h2 className="mb-5 text-2xl">Categorías</h2>
          <EstadoConsulta
            cargando={cargandoCategorias}
            error={errorCategorias}
            vacio={!categorias?.length}
            mensajeVacio="Aún no hay categorías disponibles."
            onReintentar={recargarCategorias}
          >
            <div className="category-grid grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5">
              {(categorias ?? []).map((categoria) => {
                const portada = urlPublica(categoria.portada_url)
                return (
                  <Link
                    key={categoria.id}
                    to={`/catalogo/${categoria.slug}`}
                    className="group block min-w-0 text-inherit no-underline"
                  >
                    <div className="category-photo aspect-[4/5] w-full overflow-hidden">
                      {portada ? (
                        <img
                          src={portada}
                          alt={categoria.nombre}
                          width="800"
                          height="1000"
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center font-[var(--font-display)] text-6xl font-bold text-[var(--muted)]">
                          {(categoria.nombre?.trim()?.[0] || 'C').toLocaleUpperCase('es')}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-[var(--ink)] pt-2.5"><h3 className="truncate text-sm">{categoria.nombre}</h3><span className="text-xs text-[var(--muted)] group-hover:text-[var(--accent)]">Explorar →</span></div>
                  </Link>
                )
              })}
            </div>
          </EstadoConsulta>
        </section>
      )}

      <section className="mt-10">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3"><h2 className="text-2xl">
          {hayBusqueda ? `Resultados para "${busqueda.trim()}"` : 'Todos los diseños'}
        </h2>{disenosData && <p className="text-sm text-[var(--muted)]">{disenosData.total} diseños</p>}</div>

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
          <div className="product-grid grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5">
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
