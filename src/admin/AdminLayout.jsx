import { Link, NavLink, Outlet } from 'react-router-dom'
import { obtenerAjustes } from '../data/ajustes'
import { useConsulta } from '../hooks/useConsulta'
import { useSesion } from '../hooks/useSesion'

const ENLACES_ADMIN = [
  { to: '/admin', label: 'Resumen', exact: true },
  { to: '/admin/categorias', label: 'Categorías' },
  { to: '/admin/disenos', label: 'Diseños' },
  { to: '/admin/videos', label: 'Videos' },
  { to: '/admin/modelos', label: 'Modelos' },
  { to: '/admin/temporadas', label: 'Temporadas' },
  { to: '/admin/ajustes', label: 'Ajustes' },
]

/**
 * Contenedor principal del panel de administración optimizado para uso móvil con una mano.
 */
export default function AdminLayout() {
  const { usuario, cerrarSesion } = useSesion()
  const { datos: ajustes, cargando: cargandoAjustes } = useConsulta(obtenerAjustes, [])

  const faltaWhatsapp = !cargandoAjustes && !ajustes?.whatsapp

  return (
    <div className="admin-shell min-h-screen bg-[var(--admin-bg)] text-[var(--admin-ink)]">
      <header className="sticky top-0 z-30 border-b border-[var(--admin-border)] bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/admin" aria-label="Panel de administración" className="brand-logo-window hidden sm:block">
              <img src="/ac-estampados.jpeg" alt="AC Estampados" width="160" height="160" />
            </Link>
            <div className="min-w-0">
              <Link to="/admin" className="font-[var(--font-display)] text-sm font-bold uppercase tracking-[.08em] text-[var(--admin-ink)] no-underline">Panel admin</Link>
              <Link to="/" className="mt-0.5 block text-xs text-[var(--admin-muted)] no-underline hover:text-[var(--admin-ink)]">Ver tienda pública ↗</Link>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden max-w-48 truncate text-xs text-[var(--admin-muted)] sm:inline">
              {usuario?.email}
            </span>
            <button
              type="button"
              onClick={cerrarSesion}
              className="min-h-10 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              Cerrar sesión
            </button>
          </div>
        </div>

        <nav aria-label="Navegación del panel" className="admin-nav mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3 text-sm sm:px-6">
          {ENLACES_ADMIN.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                isActive
                  ? 'shrink-0 rounded-lg bg-[var(--admin-ink)] px-3.5 py-2 font-semibold text-white'
                  : 'shrink-0 rounded-lg bg-transparent px-3.5 py-2 text-[var(--admin-muted)] hover:bg-[var(--admin-hover)] hover:text-[var(--admin-ink)]'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="admin-main mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
        {faltaWhatsapp && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            <span>
              Falta configurar el número de WhatsApp. Los botones de pedido están ocultos en la web.
            </span>
            <Link
              to="/admin/ajustes"
              className="min-h-10 rounded-lg bg-amber-800 px-4 py-2 text-xs font-semibold text-white"
            >
              Configurar en Ajustes
            </Link>
          </div>
        )}
        <Outlet />
      </main>
    </div>
  )
}
