import { Link } from 'react-router-dom'
import { obtenerImagenPrincipalDiseno } from '../data/disenos'
import { formatearSoles } from '../lib/formato'
import { urlPublica } from '../lib/imagenes'

/**
 * Tarjeta de diseño para el catálogo y vistas destacadas.
 */
export function TarjetaDiseno({ diseno, precioDesde }) {
  const ruta = obtenerImagenPrincipalDiseno(diseno, { miniatura: true })
  const imagen = urlPublica(ruta)
  const precio = formatearSoles(diseno.precio_desde ?? precioDesde)

  return (
    <Link
      to={`/diseno/${diseno.codigo}`}
      className="group block overflow-hidden rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] transition hover:shadow-md"
    >
      <div className="aspect-square w-full overflow-hidden bg-[var(--color-superficie)]">
        {imagen ? (
          <img
            src={imagen}
            alt={diseno.nombre || diseno.codigo}
            width="400"
            height="400"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-[var(--color-texto-suave)]">
            Sin imagen
          </div>
        )}
      </div>

      <div className="p-3">
        <p className="text-xs font-medium text-[var(--color-texto-suave)]">
          {diseno.codigo}
        </p>
        <h3 className="mt-0.5 line-clamp-1 font-semibold text-[var(--color-texto)]">
          {diseno.nombre}
        </h3>
        {precio && (
          <p className="mt-1 text-sm font-medium text-[var(--color-acento)]">
            Desde {precio}
          </p>
        )}
      </div>
    </Link>
  )
}
