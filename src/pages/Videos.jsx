import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { EstadoConsulta } from '../components/EstadoConsulta'
import { listarVideos } from '../data/videos'
import { useConsulta } from '../hooks/useConsulta'
import { useSeo } from '../hooks/useSeo'
import { urlPublica } from '../lib/imagenes'

function TarjetaVideo({ video, indice, activo, siguiente, silenciado, onAlternarSonido }) {
  const videoRef = useRef(null)
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    const el = videoRef.current
    if (!el) return

    if (activo) {
      el.play().catch(() => {})
    } else {
      el.pause()
    }
  }, [activo, silenciado])

  async function compartir() {
    const url = video.disenos?.codigo
      ? `${window.location.origin}/diseno/${video.disenos.codigo}`
      : window.location.href

    if (navigator.share) {
      try {
        await navigator.share({ title: video.titulo, url })
        return
      } catch {
        // Si el usuario cancela o falla, intentamos copiar el enlace
      }
    }

    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url).catch(() => {})
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    }
  }

  const src = urlPublica(video.video_url || video.url)
  const poster = urlPublica(video.poster_url)

  return (
    <article
      data-video-index={indice}
      className="relative flex h-full min-h-full w-full snap-start items-center justify-center overflow-hidden bg-black text-white"
    >
      {src ? (
        <video
          ref={videoRef}
          src={src}
          poster={poster || '/poster-video.svg'}
          loop
          playsInline
          muted={silenciado}
          preload={activo ? 'auto' : siguiente ? 'metadata' : 'none'}
          onClick={onAlternarSonido}
          className="h-full w-full cursor-pointer object-contain sm:max-w-md"
        />
      ) : (
        <p className="text-sm text-white/70">Video no disponible</p>
      )}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pb-6">
        <div className="mx-auto flex max-w-md items-end justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={onAlternarSonido}
              className="pointer-events-auto rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur"
            >
              {silenciado ? 'Sin sonido · Toca para activar' : 'Sonido activado'}
            </button>
            <h2 className="text-base font-bold leading-snug">{video.titulo}</h2>
          </div>

          <div className="pointer-events-auto flex shrink-0 flex-col items-end gap-2">
            <button
              type="button"
              onClick={compartir}
              className="min-h-10 rounded-full bg-white/20 px-4 py-2 text-xs font-semibold backdrop-blur"
            >
              {copiado ? 'Enlace copiado' : 'Compartir'}
            </button>

            {video.disenos?.codigo && (
              <Link
                to={`/diseno/${video.disenos.codigo}`}
                className="min-h-10 rounded-full bg-[var(--color-acento)] px-4 py-2 text-xs font-bold text-white shadow"
              >
                Quiero este
              </Link>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

/**
 * Feed vertical a pantalla completa estilo TikTok: reproduce solo el video visible.
 */
export function Videos() {
  const { datos: videos, cargando, error, recargar } = useConsulta(listarVideos, [])
  const [indiceVisible, setIndiceVisible] = useState(0)
  const [silenciado, setSilenciado] = useState(true)
  const contenedorRef = useRef(null)

  useSeo({
    titulo: 'Videos',
    descripcion: 'Mira nuestros estampados en video vertical a pantalla completa.',
  })

  const lista = useMemo(() => videos ?? [], [videos])
  const primeroMontado = Math.max(0, indiceVisible - 1)
  const tarjetasMontadas = useMemo(() => {
    const primero = Math.max(0, indiceVisible - 1)
    const ultimo = Math.min(lista.length, indiceVisible + 2)
    return lista.slice(primero, ultimo).map((video, offset) => ({
      video,
      indice: primero + offset,
    }))
  }, [lista, indiceVisible])

  useEffect(() => {
    const contenedor = contenedorRef.current
    if (!contenedor || tarjetasMontadas.length === 0) return undefined

    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (entrada.isIntersecting && entrada.intersectionRatio >= 0.65) {
            const indice = Number(entrada.target.getAttribute('data-video-index'))
            if (Number.isInteger(indice)) setIndiceVisible(indice)
          }
        }
      },
      { root: contenedor, threshold: 0.65 },
    )

    const tarjetas = contenedor.querySelectorAll('[data-video-index]')
    tarjetas.forEach((el) => observador.observe(el))

    return () => observador.disconnect()
  }, [tarjetasMontadas])

  return (
    <div className="h-[calc(100dvh-3.75rem)] w-full bg-black">
      <EstadoConsulta
        cargando={cargando}
        error={error}
        vacio={lista.length === 0}
        mensajeVacio="Aún no hay videos publicados."
        onReintentar={recargar}
      >
        <div
          ref={contenedorRef}
          className="h-full w-full snap-y snap-mandatory overflow-y-scroll"
        >
          {primeroMontado > 0 && <div aria-hidden="true" style={{ height: `calc((100dvh - 3.75rem) * ${primeroMontado})` }} />}
          {tarjetasMontadas.map(({ video, indice }) => (
            <TarjetaVideo
              key={video.id}
              video={video}
              indice={indice}
              activo={indiceVisible === indice}
              siguiente={indiceVisible + 1 === indice}
              silenciado={silenciado}
              onAlternarSonido={() => setSilenciado((s) => !s)}
            />
          ))}
          {indiceVisible + 2 < lista.length && <div aria-hidden="true" style={{ height: `calc((100dvh - 3.75rem) * ${lista.length - indiceVisible - 2})` }} />}
        </div>
      </EstadoConsulta>
    </div>
  )
}
