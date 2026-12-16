import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EstadoConsulta } from '../components/EstadoConsulta'
import { SolicitudDisenoNoListado } from '../components/SolicitudDisenoNoListado'
import { TarjetaDiseno } from '../components/TarjetaDiseno'
import { obtenerAjustes } from '../data/ajustes'
import { listarCategorias, obtenerCategoriaPorSlug } from '../data/categorias'
import { listarDisenos } from '../data/disenos'
import { useConsulta } from '../hooks/useConsulta'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useSeo } from '../hooks/useSeo'

export function Categoria() {
  const { slug } = useParams()
  const [busqueda, setBusqueda] = useState('')
  const [pagina, setPagina] = useState(1)
  const [orden, setOrden] = useState('nuevos')
  const busquedaDebounced = useDebouncedValue(busqueda, 300)
  const { datos: ajustes } = useConsulta(obtenerAjustes, [])
  const { datos: categorias } = useConsulta(listarCategorias, [])
  const { datos: categoria, cargando: cargandoCategoria, error: errorCategoria, recargar: recargarCategoria } = useConsulta(() => obtenerCategoriaPorSlug(slug), [slug])
  const { datos: disenosData, cargando: cargandoDisenos, error: errorDisenos, recargar: recargarDisenos } = useConsulta(
    () => categoria ? listarDisenos({ categoriaId: categoria.id, busqueda: busquedaDebounced, pagina, porPagina: 16, orden }) : Promise.resolve({ items: [], total: 0, pagina: 1, porPagina: 16 }),
    [categoria?.id, busquedaDebounced, pagina, orden],
  )
  useSeo({ titulo: categoria?.nombre || 'Categoría', descripcion: categoria?.descripcion || `Diseños de ${categoria?.nombre || slug} en ACestampados.` })
  const items = disenosData?.items ?? []
  const limpiar = () => { setBusqueda(''); setPagina(1); setOrden('nuevos') }

  return <div>
    <nav aria-label="Migas de pan" className="mb-4 text-xs text-[var(--muted)]"><Link to="/catalogo" className="hover:text-[var(--accent)]">Categorías</Link><span className="px-2">/</span><span>{categoria?.nombre || 'Categoría'}</span></nav>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow text-[var(--muted)]">Colección</p><h1 className="display-title mt-2">{categoria?.nombre || 'Categoría'}</h1></div><Link to="/catalogo" className="line-link">Ver todo el catálogo</Link></div>

    <nav className="mb-7 flex gap-5 overflow-x-auto border-b border-[var(--line)] lg:hidden" aria-label="Categorías">
      {(categorias || []).map((item) => <Link key={item.id} to={`/catalogo/${item.slug}`} className={`min-h-11 shrink-0 border-b-2 px-1 py-3 text-xs font-semibold uppercase tracking-[.06em] no-underline ${item.slug === slug ? 'border-[var(--ink)] text-[var(--ink)]' : 'border-transparent text-[var(--muted)]'}`}>{item.nombre}</Link>)}
    </nav>

    <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="hidden lg:block"><div className="sticky top-24">
        <p className="eyebrow mb-3 text-[var(--muted)]">Categorías</p><nav className="flex flex-col border-t border-[var(--line)]" aria-label="Categorías">{(categorias || []).map((item) => <Link key={item.id} to={`/catalogo/${item.slug}`} className={`border-b border-[var(--line)] py-3 text-sm no-underline hover:text-[var(--accent)] ${item.slug === slug ? 'font-semibold text-[var(--ink)]' : 'text-[var(--muted)]'}`}>{item.nombre}</Link>)}</nav>
        <div className="mt-8 border-t border-[var(--ink)] pt-4"><h2 className="text-base">¿No ves tu diseño?</h2><p className="mt-2 text-sm text-[var(--muted)]">Cuéntanos qué buscas y lo revisamos.</p><div className="mt-4"><SolicitudDisenoNoListado telefono={ajustes?.whatsapp} /></div></div>
      </div></aside>

      <section className="min-w-0">
        <div className="flex flex-col gap-3 border-y border-[var(--line)] py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[var(--muted)]"><strong className="text-[var(--ink)]">{disenosData?.total ?? 0}</strong> diseños</p>
          <div className="grid gap-2 sm:grid-cols-[minmax(180px,1fr)_160px]">
            <label><span className="sr-only">Buscar en la categoría</span><input type="search" value={busqueda} onChange={(event) => { setBusqueda(event.target.value); setPagina(1) }} placeholder="Buscar diseño o código" className="field-clean min-h-10 w-full text-sm" /></label>
            <label><span className="sr-only">Ordenar diseños</span><select value={orden} onChange={(event) => { setOrden(event.target.value); setPagina(1) }} className="field-clean min-h-10 w-full text-sm"><option value="nuevos">Más nuevos</option><option value="az">A–Z</option></select></label>
          </div>
        </div>
        {(busqueda || orden !== 'nuevos') && <div className="flex justify-end pt-3"><button type="button" onClick={limpiar} className="line-link border-0 bg-transparent text-[var(--muted)]">Limpiar filtros</button></div>}

        <div className="pt-5">
          <EstadoConsulta cargando={cargandoCategoria || cargandoDisenos} error={errorCategoria || errorDisenos} vacio={!categoria || items.length === 0} mensajeVacio={!categoria ? 'No encontramos esta categoría.' : 'No hay diseños que coincidan. Escríbenos y lo creamos para ti.'} onReintentar={() => { recargarCategoria(); recargarDisenos() }}>
            <div className="product-grid grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5">{items.map((diseno) => <TarjetaDiseno key={diseno.id} diseno={diseno} precioDesde={ajustes?.precio_desde} />)}</div>
            {disenosData && disenosData.total > disenosData.porPagina && <div className="flex items-center justify-center gap-4 pt-7"><button type="button" disabled={pagina <= 1} onClick={() => setPagina((actual) => actual - 1)} className="btn-ink disabled:opacity-40">Anterior</button><span className="text-xs text-[var(--muted)]">Página {pagina} de {Math.ceil(disenosData.total / disenosData.porPagina)}</span><button type="button" disabled={pagina * disenosData.porPagina >= disenosData.total} onClick={() => setPagina((actual) => actual + 1)} className="btn-ink disabled:opacity-40">Ver más</button></div>}
          </EstadoConsulta>
        </div>
        {(!items.length || errorDisenos) && <div className="mt-5 lg:hidden"><SolicitudDisenoNoListado telefono={ajustes?.whatsapp} /></div>}
      </section>
    </div>
  </div>
}
