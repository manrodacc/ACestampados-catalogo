import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useConsulta } from '../hooks/useConsulta'
import { useTemporada } from '../hooks/useTemporada'
import { enlaceWhatsApp, mensajeConsultaGeneral } from '../lib/whatsapp'
import { BotonWhatsApp } from './BotonWhatsApp'

const ENLACES_NAV = [
  { to: '/', label: 'Inicio', exact: true },
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/videos', label: 'Videos' },
  { to: '/mi-diseno', label: 'Mi diseño' },
  { to: '/por-mayor', label: 'Por mayor' },
  { to: '/contacto', label: 'Contacto' },
]

const consultarAjustes = () => import('../data/ajustes').then(({ obtenerAjustes }) => obtenerAjustes())

/**
 * Estructura común de las páginas públicas con navegación, pie y WhatsApp flotante.
 */
export function LayoutPublico() {
  const { pathname } = useLocation()
  const { datos: ajustes } = useConsulta(consultarAjustes, [])
  const { temporada, promociones, vistaPrevia } = useTemporada()

  const esVideos = pathname === '/videos'
  const hrefFlotante = enlaceWhatsApp(ajustes?.whatsapp, mensajeConsultaGeneral())
  const barra = promociones.find((promo) => promo.tipo === 'barra')
  const mensajeBarra = temporada?.mensaje_barra || barra?.titulo || barra?.subtitulo

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-fondo)] text-[var(--color-texto)]">
      {vistaPrevia && <div className="bg-amber-100 px-4 py-2 text-center text-xs font-semibold text-amber-950">Vista previa de temporada: {temporada?.nombre}. Solo visible para administradores.</div>}
      {mensajeBarra && !esVideos && (
        <div className="bg-[var(--color-acento)] px-4 py-1.5 text-center text-xs font-medium text-white">
          {mensajeBarra}
        </div>
      )}

      <header className="sticky top-0 z-30 border-b border-[var(--color-borde)] bg-[var(--color-fondo)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link
            to="/"
            className="text-lg font-bold tracking-tight text-[var(--color-primario)]"
          >
            {ajustes?.nombre_marca || 'ACestampados'}
          </Link>

          <nav className="flex flex-wrap items-center gap-3 text-sm sm:gap-4">
            {ENLACES_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.exact}
                className={({ isActive }) =>
                  isActive
                    ? 'font-semibold text-[var(--color-acento)]'
                    : 'text-[var(--color-texto-suave)] hover:text-[var(--color-texto)]'
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main
        className={
          esVideos
            ? 'flex-1'
            : 'mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8'
        }
      >
        <Outlet />
      </main>

      {!esVideos && (
        <footer className="border-t border-[var(--color-borde)] bg-[var(--color-superficie)]">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-6 sm:flex-row sm:items-center">
            <div>
              <p className="font-semibold text-[var(--color-primario)]">
                {ajustes?.nombre_marca || 'ACestampados'}
              </p>
              {ajustes?.texto_pie && (
                <p className="mt-1 text-xs text-[var(--color-texto-suave)]">
                  {ajustes.texto_pie}
                </p>
              )}
            </div>

            <BotonWhatsApp
              telefono={ajustes?.whatsapp}
              etiqueta="Escríbenos por WhatsApp"
            />
          </div>
        </footer>
      )}

      {!esVideos && hrefFlotante && (
        <a
          href={hrefFlotante}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Consultar por WhatsApp"
          className="fixed bottom-4 right-4 z-40 flex min-h-12 items-center gap-2 rounded-full bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-emerald-700"
        >
          WhatsApp
        </a>
      )}
    </div>
  )
}
