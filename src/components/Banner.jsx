import { Link } from 'react-router-dom'
import { urlPublica } from '../lib/imagenes'

/**
 * Banner o flyer promocional cuya imagen y contenido provienen de la base de datos.
 */
export function Banner({ titulo, subtitulo, imagenPath, imagenDesktop, imagenMobile, enlace, alt, prioridad = false, hero = false }) {
  const imagen = urlPublica(imagenPath)
  const desktop = urlPublica(imagenDesktop)
  const mobile = urlPublica(imagenMobile)
  if (!titulo && !imagen && !desktop && !mobile) return null

  const contenido = (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--color-borde)] bg-[var(--color-superficie)]">
      {(imagen || imagenDesktop || imagenMobile) && (
        <div className={`bg-[var(--color-superficie)] ${hero ? 'aspect-[4/5] sm:aspect-[16/6]' : 'aspect-[4/5]'}`}>
        <picture className="block h-full">
          {mobile && <source media="(max-width: 639px)" srcSet={mobile} />}
          {desktop && <source media="(min-width: 640px)" srcSet={desktop} />}
          <img
            src={imagen || desktop || mobile}
            alt={alt || titulo || 'Banner promocional'}
            width={desktop ? 1920 : 1000}
            height={desktop ? 720 : 1250}
            className="h-full w-full object-cover"
            loading={prioridad ? 'eager' : 'lazy'}
            fetchPriority={prioridad ? 'high' : 'auto'}
            decoding="async"
          />
        </picture>
        </div>
      )}
      {(titulo || subtitulo) && (
        <div className="p-6">
          {titulo && (
            <h2 className="text-xl font-bold text-[var(--color-texto)] sm:text-2xl">
              {titulo}
            </h2>
          )}
          {subtitulo && (
            <p className="mt-1 text-sm text-[var(--color-texto-suave)]">
              {subtitulo}
            </p>
          )}
        </div>
      )}
    </div>
  )

  if (enlace) {
    return <Link to={enlace}>{contenido}</Link>
  }

  return contenido
}
