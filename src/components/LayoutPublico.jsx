import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useConsulta } from '../hooks/useConsulta'
import { useTemporada } from '../hooks/useTemporada'
import { enlaceWhatsApp, mensajeConsultaGeneral } from '../lib/whatsapp'
import { BotonWhatsApp } from './BotonWhatsApp'

const ENLACES_NAV = [
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/videos', label: 'Videos' },
  { to: '/mi-diseno', label: 'Mi diseño' },
  { to: '/por-mayor', label: 'Por mayor' },
  { to: '/contacto', label: 'Contacto' },
]

const consultarAjustes = () => import('../data/ajustes').then(({ obtenerAjustes }) => obtenerAjustes())

export function LayoutPublico() {
  const { pathname } = useLocation()
  const [menuAbierto, setMenuAbierto] = useState(false)
  const { datos: ajustes } = useConsulta(consultarAjustes, [])
  const { temporada, promociones, vistaPrevia } = useTemporada()
  const esVideos = pathname === '/videos'
  const hrefFlotante = enlaceWhatsApp(ajustes?.whatsapp, mensajeConsultaGeneral())
  const barra = promociones.find((promo) => promo.tipo === 'barra')
  const mensajeBarra = temporada?.mensaje_barra || barra?.titulo || barra?.subtitulo

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-fondo)] text-[var(--color-texto)]">
      {vistaPrevia && <div className="bg-amber-100 px-4 py-2 text-center text-xs font-semibold text-amber-950">Vista previa de temporada: {temporada?.nombre}. Solo visible para administradores.</div>}
      {mensajeBarra && !esVideos && <div className="bg-[var(--ink)] px-4 py-1.5 text-center text-[10px] font-semibold uppercase tracking-[.12em] text-white">{mensajeBarra}</div>}

      <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-white/95 backdrop-blur">
        <div className="site-wrap flex min-h-16 items-center justify-between gap-4">
          <Link to="/" aria-label="ACestampados, inicio" className="flex items-baseline gap-2 no-underline">
            <span className="font-[var(--font-display)] text-[26px] font-extrabold leading-none tracking-[-.06em]">AC</span>
            <span className="font-[var(--font-display)] text-[13px] font-medium uppercase tracking-[.09em]">estampados</span>
          </Link>

          <nav className="desktop-nav flex items-center gap-6 text-xs font-semibold uppercase tracking-[.04em]" aria-label="Navegación principal">
            {ENLACES_NAV.map((item) => <NavLink key={item.to} to={item.to} className={({ isActive }) => `border-b py-1 no-underline transition-colors ${isActive ? 'border-[var(--accent)] text-[var(--accent)]' : 'border-transparent hover:border-[var(--ink)]'}`}>{item.label}</NavLink>)}
          </nav>

          <div className="flex items-center gap-2">
            <button type="button" aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuAbierto} onClick={() => setMenuAbierto((abierto) => !abierto)} className="flex min-h-11 min-w-11 items-center justify-center border border-[var(--line)] bg-white md:hidden">
              {menuAbierto ? <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m6 6 12 12M18 6 6 18" /></svg> : <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 6h18M3 12h18M3 18h18" /></svg>}
            </button>
          </div>
        </div>
        {menuAbierto && <nav className="mobile-nav-panel site-wrap grid gap-1 border-t border-[var(--line)] bg-white px-0 py-2 md:hidden" aria-label="Menú móvil">
          {ENLACES_NAV.map((item) => <NavLink key={item.to} to={item.to} onClick={() => setMenuAbierto(false)} className={({ isActive }) => `min-h-11 px-3 py-3 text-xs font-semibold uppercase tracking-[.06em] no-underline ${isActive ? 'text-[var(--accent)]' : 'text-[var(--ink)]'}`}>{item.label}</NavLink>)}
        </nav>}
      </header>

      <main className={esVideos ? 'flex-1' : 'site-wrap w-full flex-1 py-8 sm:py-10'}><Outlet /></main>

      {!esVideos && <footer className="mt-16 bg-[var(--ink)] text-white">
        <div className="site-wrap grid gap-8 py-10 sm:grid-cols-3 sm:py-14">
          <div><p className="font-[var(--font-display)] text-xl font-bold uppercase">ACestampados</p><p className="mt-3 max-w-xs text-sm text-white/70">Diseños para vestir tus ideas.</p></div>
          <div><h2 className="text-xs font-bold tracking-[.12em]">CATÁLOGO</h2><div className="mt-4 flex flex-col items-start gap-2 text-sm text-white/80">{ENLACES_NAV.slice(0, 3).map((item) => <Link key={item.to} to={item.to} className="hover:text-white">{item.label}</Link>)}</div></div>
          <div><h2 className="text-xs font-bold tracking-[.12em]">CONTACTO</h2><div className="mt-4"><BotonWhatsApp telefono={ajustes?.whatsapp} etiqueta="WhatsApp" className="rounded-[var(--radius)] bg-white px-4 py-2.5 text-xs text-[var(--ink)] hover:bg-[var(--accent)] hover:text-white" /></div>{ajustes?.texto_pie && <p className="mt-4 text-xs text-white/65">{ajustes.texto_pie}</p>}</div>
        </div>
      </footer>}

      {!esVideos && hrefFlotante && <a href={hrefFlotante} target="_blank" rel="noopener noreferrer" aria-label="Consultar por WhatsApp" className="whatsapp-float fixed bottom-4 right-4 z-40 flex min-h-12 min-w-12 items-center justify-center gap-2 rounded-full bg-[#128c4a] px-4 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-[#0d713b]"><svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.198-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.611-.916-2.206-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479s1.065 2.875 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.693.625.711.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.247-.694.247-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.999-3.648-.235-.374a9.86 9.86 0 0 1-1.511-5.26c.002-5.45 4.437-9.884 9.893-9.884a9.83 9.83 0 0 1 7.005 2.902 9.82 9.82 0 0 1 2.897 7.007c-.002 5.45-4.437 9.885-9.891 9.885m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.335-1.662a11.88 11.88 0 0 0 5.652 1.439h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 0 0-3.48-8.396Z"/></svg><span className="whatsapp-label">WhatsApp</span></a>}
    </div>
  )
}
