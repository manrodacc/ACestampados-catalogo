import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EstadoConsulta } from '../components/EstadoConsulta'
import { SolicitudDisenoNoListado } from '../components/SolicitudDisenoNoListado'
import { TarjetaDiseno } from '../components/TarjetaDiseno'
import { obtenerAjustes } from '../data/ajustes'
import { obtenerCategoriaPorSlug } from '../data/categorias'
import { listarDisenos } from '../data/disenos'
import { useConsulta } from '../hooks/useConsulta'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useSeo } from '../hooks/useSeo'

/**
 * Cuadrícula de mockups (2 por fila en celular) y buscador dentro de una categoría.
 */
export function Categoria() {
  const { slug } = useParams()
  const [busqueda, setBusqueda] = useState('')
  const busquedaDebounced = useDebouncedValue(busqueda, 300)
  const [pagina, setPagina] = useState(1)
  const { datos: ajustes } = useConsulta(obtenerAjustes, [])

  const {
    datos: categoria,
    cargando: cargandoCategoria,
    error: errorCategoria,
    recargar: recargarCategoria,
  } = useConsulta(() => obtenerCategoriaPorSlug(slug), [slug])

  const {
    datos: disenosData,
    cargando: cargandoDisenos,
    error: errorDisenos,
    recargar: recargarDisenos,
  } = useConsulta(
    () =>
      categoria
        ? listarDisenos({ categoriaId: categoria.id, busqueda: busquedaDebounced, pagina, porPagina: 16 })
        : Promise.resolve({ items: [], total: 0, pagina: 1, porPagina: 16 }),
    [categoria?.id, busquedaDebounced, pagina],
  )

  useSeo({
    titulo: categoria?.nombre || 'Categoría',
    descripcion: categoria?.descripcion || `Diseños de ${categoria?.nombre || slug} en ACestampados.`,
  })

  const items = disenosData?.items ?? []

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">{categoria?.nombre || 'Categoría'}</h1>
        <Link to="/catalogo" className="text-sm font-medium text-[var(--color-acento)]">
          ← Todo el catálogo
        </Link>
      </div>

      <input
        type="search"
        value={busqueda}
        onChange={(e) => {
          setBusqueda(e.target.value)
          setPagina(1)
        }}
        placeholder="Buscar en esta categoría por nombre o código..."
        className="min-h-12 w-full rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] px-4 py-2.5 text-base"
      />

      <EstadoConsulta
        cargando={cargandoCategoria || cargandoDisenos}
        error={errorCategoria || errorDisenos}
        vacio={!categoria || items.length === 0}
        mensajeVacio={
          !categoria
            ? 'No encontramos esta categoría.'
            : 'No hay diseños que coincidan en esta categoría.'
        }
        onReintentar={() => {
          recargarCategoria()
          recargarDisenos()
        }}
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

        {disenosData && disenosData.total > disenosData.porPagina && (
          <div className="flex justify-center gap-3 pt-4">
            <button
              type="button"
              disabled={pagina <= 1}
              onClick={() => setPagina((p) => p - 1)}
              className="min-h-10 rounded-xl border border-[var(--color-borde)] px-4 text-sm disabled:opacity-40"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={pagina * disenosData.porPagina >= disenosData.total}
              onClick={() => setPagina((p) => p + 1)}
              className="min-h-10 rounded-xl border border-[var(--color-borde)] px-4 text-sm disabled:opacity-40"
            >
              Ver más
            </button>
          </div>
        )}
      </EstadoConsulta>

      <SolicitudDisenoNoListado telefono={ajustes?.whatsapp} />
    </div>
  )
}
