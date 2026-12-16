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
    <div className="admin-shell min-h-screen bg-[var(--color-superficie)] text-[var(--color-texto)]">
      <header className="sticky top-0 z-30 border-b border-[var(--color-borde)] bg-[var(--color-fondo)]">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link to="/admin" className="text-base font-bold text-[var(--color-primario)]">
              Admin
            </Link>
            <Link
              to="/"
              className="rounded-lg border border-[var(--color-borde)] px-2.5 py-1 text-xs text-[var(--color-texto-suave)] hover:bg-[var(--color-superficie)]"
            >
              Ver tienda
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-[var(--color-texto-suave)] sm:inline">
              {usuario?.email}
            </span>
            <button
              type="button"
              onClick={cerrarSesion}
              className="min-h-10 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              Cerrar sesión
            </button>
          </div>
        </div>

        <nav className="mx-auto flex max-w-5xl gap-2 overflow-x-auto px-4 pb-3 text-sm">
          {ENLACES_ADMIN.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                isActive
                  ? 'shrink-0 rounded-xl bg-[var(--color-primario)] px-3.5 py-2 font-medium text-white'
                  : 'shrink-0 rounded-xl bg-[var(--color-superficie)] px-3.5 py-2 text-[var(--color-texto-suave)]'
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl space-y-4 px-4 py-6">
        {faltaWhatsapp && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <span>
              Falta configurar el número de WhatsApp. Los botones de pedido están ocultos en la web.
            </span>
            <Link
              to="/admin/ajustes"
              className="rounded-xl bg-amber-700 px-3 py-1.5 text-xs font-semibold text-white"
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
