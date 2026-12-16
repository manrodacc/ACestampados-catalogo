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
      <div className="grid gap-3 sm:grid-cols-2">
        <Link
          to="/admin/disenos?nuevo=1"
          className="flex min-h-14 items-center justify-center rounded-2xl bg-[var(--color-acento)] px-5 py-3 text-base font-bold text-white shadow-sm transition hover:opacity-95"
        >
          + Subir diseño
        </Link>
        <Link
          to="/admin/videos?nuevo=1"
          className="flex min-h-14 items-center justify-center rounded-2xl bg-[var(--color-primario)] px-5 py-3 text-base font-bold text-white shadow-sm transition hover:opacity-95"
        >
          + Subir video
        </Link>
      </div>

      <EstadoConsulta
        cargando={cargando}
        error={error}
        vacio={!datos}
        onReintentar={recargar}
      >
        <div className="grid grid-cols-3 gap-3">
          {tarjetas.map((item) => (
            <Link
              key={item.etiqueta}
              to={item.to}
              className="rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-4 text-center transition hover:border-[var(--color-acento)]"
            >
              <p className="text-2xl font-bold">{item.valor}</p>
              <p className="mt-1 text-xs font-medium text-[var(--color-texto-suave)]">
                {item.etiqueta}
              </p>
            </Link>
          ))}
        </div>

        <div className="rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-4">
          <p className="text-xs text-[var(--color-texto-suave)]">Temporada activa</p>
          <p className="mt-1 text-base font-semibold">
            {temporada?.nombre || temporada?.titulo || 'Sin temporada activa'}
          </p>
        </div>
      </EstadoConsulta>
    </div>
  )
}
