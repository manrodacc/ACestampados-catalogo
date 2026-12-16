import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Banner } from '../components/Banner'
import { EstadoConsulta } from '../components/EstadoConsulta'
import { TarjetaDiseno } from '../components/TarjetaDiseno'
import { obtenerAjustes } from '../data/ajustes'
import { listarCategorias } from '../data/categorias'
import { listarDisenos } from '../data/disenos'
import { listarVideos } from '../data/videos'
import { useConsulta } from '../hooks/useConsulta'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useSeo } from '../hooks/useSeo'
import { useTemporada } from '../hooks/useTemporada'
import { urlPublica } from '../lib/imagenes'

export function Inicio() {
  const [busqueda, setBusqueda] = useState('')
  const busquedaDebounced = useDebouncedValue(busqueda, 300)
  const { temporada, promociones } = useTemporada()
  const { datos: ajustes } = useConsulta(obtenerAjustes, [])
  const { datos: categorias, cargando: cargandoCategorias, error: errorCategorias, recargar: recargarCategorias } = useConsulta(listarCategorias, [])
  const { datos: disenosData, cargando, error, recargar } = useConsulta(() => listarDisenos({ busqueda: busquedaDebounced, pagina: 1, porPagina: busqueda ? 16 : 8 }), [busquedaDebounced, Boolean(busqueda)])
  const { datos: videos } = useConsulta(listarVideos, [])

  useSeo({ titulo: 'Inicio', descripcion: ajustes?.descripcion_inicio || 'Catálogo de polos personalizados ACestampados.', imagen: urlPublica(temporada?.banner_url || ajustes?.banner_inicio) })
  const items = disenosData?.items ?? []
  const busquedaActiva = busqueda.trim().length > 0
  const hero = promociones.find((promo) => promo.tipo === 'hero')
  const flyers = promociones.filter((promo) => promo.tipo === 'flyer')
  const categoriasTemporada = (categorias ?? []).filter((categoria) => temporada?.id && categoria.temporada_id === temporada.id)
  const categoriasRegulares = (categorias ?? []).filter((categoria) => !categoria.temporada_id)
  const categoriasInicio = [...categoriasTemporada, ...categoriasRegulares]

  return <div>
    <section className="flex flex-col justify-between gap-6 border-b border-[var(--line)] pb-6 md:flex-row md:items-end">
      <div>
        <p className="eyebrow mb-3 text-[var(--muted)]">ACestampados · catálogo</p>
        <h1 className="display-title">Elige una<br className="hidden sm:block" /> categoría</h1>
        <p className="mt-4 max-w-xl text-sm text-[var(--muted)] sm:text-base">Diseños para polos, preparados para personalizar y pedir por WhatsApp.</p>
      </div>
      <div className="hidden flex-wrap gap-x-5 gap-y-2 pb-1 md:flex">
        <Link className="line-link" to="/mi-diseno">Tengo mi diseño</Link><Link className="line-link" to="/por-mayor">Pedido por mayor</Link><a className="line-link" href="#como-pedir">Cómo pedir</a>
      </div>
    </section>

    <label className="relative mt-6 block">
      <span className="sr-only">Buscar diseños</span>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg>
      <input type="search" value={busqueda} onChange={(event) => setBusqueda(event.target.value)} placeholder="Buscar por nombre o código..." className="field-clean search-field h-[54px] w-full border-[var(--ink)] text-base" />
    </label>

    {!busquedaActiva && temporada?.nombre && <section className="mt-8 flex flex-wrap items-center justify-between gap-3 border-y border-[var(--line)] bg-white px-4 py-4 sm:px-6">
      <div><p className="eyebrow text-[var(--accent)]">Temporada</p><p className="mt-1 font-[var(--font-display)] text-lg font-bold uppercase">{temporada.nombre}</p></div>
      <p className="max-w-xl flex-1 text-sm text-[var(--muted)] sm:px-5">{temporada.subtitulo || temporada.mensaje_barra || 'Explora los diseños de temporada.'}</p>
      <Link to="/catalogo?vista=disenos" className="line-link">Ver diseños disponibles</Link>
    </section>}

    {!busquedaActiva ? <section className="section-space">
      <div className="mb-5 flex items-end justify-between gap-4"><div><p className="eyebrow text-[var(--muted)]">Encuentra el tuyo</p><h2 className="mt-2 text-2xl sm:text-3xl">Categorías</h2></div><Link to="/catalogo?vista=disenos" className="line-link">Ver diseños disponibles</Link></div>
      <EstadoConsulta cargando={cargandoCategorias} error={errorCategorias} vacio={!categoriasInicio.length} mensajeVacio="Aún no hay categorías publicadas." onReintentar={recargarCategorias}>
        <div className="category-grid grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5">
          <Link to="/catalogo?vista=disenos" className="group block min-w-0 text-inherit no-underline">
            <div className="flex aspect-[4/5] flex-col justify-between bg-[var(--ink)] p-4 text-white sm:p-6"><span className="eyebrow text-white/70">Catálogo completo</span><div><span className="font-[var(--font-display)] text-4xl font-extrabold sm:text-6xl">{disenosData?.total ?? '—'}</span><p className="mt-1 text-xs uppercase tracking-[.1em] text-white/75">diseños disponibles</p></div></div>
            <div className="flex items-center justify-between border-t border-[var(--ink)] pt-2.5"><h3 className="text-base">Ver todo</h3><span aria-hidden="true">→</span></div>
          </Link>
          {categoriasInicio.map((categoria) => {
            const portada = urlPublica(categoria.portada_url)
            return <Link key={categoria.id} to={`/catalogo/${categoria.slug}`} className="group block min-w-0 text-inherit no-underline">
              <div className="category-photo aspect-[4/5] overflow-hidden">
                {portada ? <img src={portada} alt={categoria.nombre} width="800" height="1000" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" /> : <div className="flex h-full items-center justify-center font-[var(--font-display)] text-6xl font-bold text-[var(--muted)]">{(categoria.nombre?.trim()?.[0] || 'C').toLocaleUpperCase('es')}</div>}
              </div>
              <div className="flex items-center justify-between gap-2 border-t border-[var(--ink)] pt-2.5"><h3 className="truncate text-sm sm:text-base">{categoria.nombre}</h3><span className="shrink-0 text-xs text-[var(--muted)] group-hover:text-[var(--accent)]">Explorar →</span></div>
            </Link>
          })}
        </div>
      </EstadoConsulta>
    </section> : <section className="section-space">
      <div className="mb-5"><p className="eyebrow text-[var(--muted)]">Resultados</p><h2 className="mt-2 text-2xl">{busqueda.trim()}</h2></div>
      <EstadoConsulta cargando={cargando} error={error} vacio={items.length === 0} mensajeVacio="No encontramos diseños con ese nombre o código." onReintentar={recargar}>
        <div className="product-grid grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-5">{items.map((diseno) => <TarjetaDiseno key={diseno.id} diseno={diseno} precioDesde={ajustes?.precio_desde} />)}</div>
      </EstadoConsulta>
    </section>}

    {!busquedaActiva && flyers.length > 0 && <section className="section-space grid gap-4 sm:grid-cols-2">{flyers.map((promo) => <Banner key={promo.id} titulo={promo.titulo} subtitulo={promo.subtitulo} imagenPath={promo.imagen} enlace={promo.enlace} />)}</section>}

    {!busquedaActiva && hero && <section className="section-space"><Banner titulo={hero.titulo} subtitulo={hero.subtitulo} imagenPath={temporada?.banner_url || ajustes?.banner_inicio} imagenDesktop={hero.imagen_desktop} imagenMobile={hero.imagen_mobile} enlace={hero.enlace || '/catalogo'} prioridad hero /></section>}

    {!busquedaActiva && <>
      <section id="como-pedir" className="section-space scroll-mt-24">
        <p className="eyebrow text-[var(--muted)]">Compra sencilla</p><h2 className="mt-2 text-2xl sm:text-3xl">Cómo pedir</h2>
        <div className="mt-6 grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-4">{[
          ['01', 'Elige un diseño', 'Explora las categorías y abre el diseño que te gusta.'], ['02', 'Define tu pedido', 'Selecciona modelo, tela, talla y cantidad.'], ['03', 'Confirma por WhatsApp', 'Revisa el resumen y envíalo en el chat.'], ['04', 'Coordinamos la entrega', 'Acordamos el pago y la entrega contigo.'],
        ].map(([numero, titulo, descripcion]) => <article key={numero} className="border-t border-[var(--ink)] pt-3"><span className="font-[var(--font-display)] text-3xl font-bold">{numero}</span><h3 className="mt-4 text-base">{titulo}</h3><p className="mt-2 text-sm text-[var(--muted)]">{descripcion}</p></article>)}</div>
      </section>
      {videos?.length > 0 && <section className="section-space"><div className="mb-5 flex items-end justify-between"><div><p className="eyebrow text-[var(--muted)]">En video</p><h2 className="mt-2 text-2xl sm:text-3xl">Mira los diseños</h2></div><Link to="/videos" className="line-link">Ver videos</Link></div><div className="flex snap-x gap-3 overflow-x-auto pb-3 sm:grid sm:grid-cols-3 sm:overflow-visible lg:grid-cols-5">{videos.slice(0, 5).map((video) => <Link key={video.id} to="/videos" className="reel-card relative aspect-[9/16] w-[42vw] max-w-52 shrink-0 snap-start overflow-hidden bg-[var(--ink)] text-white no-underline sm:w-auto sm:max-w-none">{urlPublica(video.poster_url) ? <img src={urlPublica(video.poster_url)} alt="" loading="lazy" className="absolute inset-0" /> : <div className="absolute inset-0 bg-[var(--photo)]" />}<span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/75 text-sm" aria-label="Reproducir">▶</span><span className="absolute inset-x-0 bottom-0 bg-black/70 p-3 text-xs font-semibold">{video.titulo || video.disenos?.codigo || 'Ver video'}</span></Link>)}</div></section>}
    </>}
  </div>
}
