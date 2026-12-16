import { Link, useLocation } from 'react-router-dom'
import { obtenerImagenPrincipalDiseno } from '../data/disenos'
import { formatearSoles } from '../lib/formato'
import { urlPublica } from '../lib/imagenes'

export function TarjetaDiseno({ diseno, precioDesde }) {
  const location = useLocation()
  const ruta = obtenerImagenPrincipalDiseno(diseno, { miniatura: true })
  const imagen = urlPublica(ruta)
  const precio = formatearSoles(diseno.precio_desde ?? precioDesde)
  const creado = diseno.created_at ? new Date(diseno.created_at) : null
  const nuevo = creado && Date.now() - creado.getTime() < 30 * 24 * 60 * 60 * 1000

  return (
    <Link to={`/diseno/${diseno.codigo}`} state={{ modal: true, fondo: location }} className="group block min-w-0 text-inherit no-underline">
      <div className="product-card-media product-photo">
        {imagen ? <img src={imagen} alt={diseno.nombre || diseno.codigo} width="400" height="500" loading="lazy" decoding="async" /> : <div className="flex h-full items-center justify-center text-xs uppercase tracking-[.1em] text-[var(--muted)]">Imagen no disponible</div>}
        <span className="absolute left-2 top-2 text-[10px] font-semibold tracking-[.1em] text-[var(--muted)]">{diseno.codigo}</span>
        {nuevo && <span className="absolute right-0 top-0 bg-[var(--ink)] px-2 py-1 text-[9px] font-semibold uppercase tracking-[.1em] text-white">Nuevo</span>}
        <span className="product-hover-action">Ver y pedir</span>
      </div>
      <div className="border-t border-[var(--ink)] pt-2.5">
        <h3 className="line-clamp-1 font-[var(--font-body)] text-sm font-semibold normal-case leading-snug tracking-normal">{diseno.nombre}</h3>
        <p className="mt-1 text-xs text-[var(--muted)]">{diseno.categorias?.nombre || 'ACestampados'}</p>
        {precio && <p className="mt-1 text-xs font-semibold">Desde {precio}</p>}
      </div>
    </Link>
  )
}
