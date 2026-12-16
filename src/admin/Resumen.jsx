import { Link } from 'react-router-dom'
import { EstadoConsulta } from '../components/EstadoConsulta'
import { listarCategorias } from '../data/categorias'
import { listarDisenos } from '../data/disenos'
import { listarVideos } from '../data/videos'
import { useConsulta } from '../hooks/useConsulta'
import { useSeo } from '../hooks/useSeo'
import { useTemporada } from '../hooks/useTemporada'

/**
 * Inicio del panel con conteos, temporada activa y accesos rápidos.
 */
export default function Resumen() {
  const { temporada } = useTemporada()
  const { datos, cargando, error, recargar } = useConsulta(async () => {
    const [categorias, disenos, videos] = await Promise.all([
      listarCategorias({ incluirOcultas: true }),
      listarDisenos({ pagina: 1, porPagina: 1, incluirOcultos: true }),
      listarVideos({ incluirOcultos: true }),
    ])
    return {
      categorias: categorias.length,
      disenos: disenos.total,
      videos: videos.length,
    }
  }, [])

  useSeo({ titulo: 'Admin - Resumen' })

  const tarjetas = datos
    ? [
        { etiqueta: 'Diseños', valor: datos.disenos, to: '/admin/disenos' },
        { etiqueta: 'Categorías', valor: datos.categorias, to: '/admin/categorias' },
        { etiqueta: 'Videos', valor: datos.videos, to: '/admin/videos' },
      ]
    : []

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--admin-border)] pb-5">
        <p className="text-xs font-semibold uppercase tracking-[.14em] text-[var(--admin-muted)]">AC Estampados · administración</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Resumen</h1>
        <p className="mt-2 text-sm text-[var(--admin-muted)]">Gestiona el catálogo, los videos y la temporada activa.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          to="/admin/disenos?nuevo=1"
          className="flex min-h-14 items-center justify-between gap-4 rounded-xl bg-[var(--admin-ink)] px-5 py-4 text-sm font-semibold text-white no-underline shadow-sm transition hover:bg-[#28364a]"
        >
          <span><span className="block text-base">Subir diseño</span><span className="mt-1 block text-xs font-normal text-white/70">Añade mockups al catálogo</span></span><span aria-hidden="true" className="text-2xl">+</span>
        </Link>
        <Link
          to="/admin/videos?nuevo=1"
          className="flex min-h-14 items-center justify-between gap-4 rounded-xl bg-[var(--accent)] px-5 py-4 text-sm font-semibold text-[var(--admin-ink)] no-underline shadow-sm transition hover:opacity-90"
        >
          <span><span className="block text-base">Subir video</span><span className="mt-1 block text-xs font-normal text-black/70">Publica un nuevo reel</span></span><span aria-hidden="true" className="text-2xl">+</span>
        </Link>
      </div>

      <EstadoConsulta
        cargando={cargando}
        error={error}
        vacio={!datos}
        onReintentar={recargar}
      >
        <div className="grid gap-3 sm:grid-cols-3">
          {tarjetas.map((item) => (
            <Link
              key={item.etiqueta}
              to={item.to}
              className="flex min-h-24 items-center justify-between gap-4 rounded-xl border border-[var(--admin-border)] bg-white p-4 no-underline shadow-sm transition hover:border-[var(--accent)] hover:shadow"
            >
              <span className="text-sm font-semibold text-[var(--admin-ink)]">{item.etiqueta}</span>
              <span className="font-[var(--font-display)] text-3xl font-bold text-[var(--admin-ink)]">{item.valor}</span>
            </Link>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--admin-border)] bg-white p-4 shadow-sm">
          <div><p className="text-xs font-semibold uppercase tracking-[.1em] text-[var(--admin-muted)]">Temporada activa</p>
          <p className="mt-1 text-base font-semibold text-[var(--admin-ink)]">
            {temporada?.nombre || temporada?.titulo || 'Sin temporada activa'}
          </p></div>
          <Link to="/admin/temporadas" className="text-xs font-semibold text-[var(--admin-ink)] underline underline-offset-4 hover:text-[var(--accent)]">Administrar temporadas</Link>
        </div>
      </EstadoConsulta>
    </div>
  )
}
