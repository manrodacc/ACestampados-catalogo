import { Link } from 'react-router-dom'
import { Banner } from '../components/Banner'
import { EstadoConsulta } from '../components/EstadoConsulta'
import { TarjetaDiseno } from '../components/TarjetaDiseno'
import { obtenerAjustes } from '../data/ajustes'
import { listarCategorias } from '../data/categorias'
import { listarDisenos } from '../data/disenos'
import { useConsulta } from '../hooks/useConsulta'
import { useSeo } from '../hooks/useSeo'
import { useTemporada } from '../hooks/useTemporada'
import { urlPublica } from '../lib/imagenes'

const ACCESOS_PRINCIPALES = [
  {
    to: '/catalogo',
    titulo: 'Quiero un diseño',
    descripcion: 'Explora nuestras categorías y elige tu estampado.',
    primario: true,
  },
  {
    to: '/mi-diseno',
    titulo: 'Tengo mi propio diseño',
    descripcion: 'Cuéntanos tu idea y envíanos tu imagen por WhatsApp.',
  },
  {
    to: '/por-mayor',
    titulo: 'Pedido al por mayor',
    descripcion: 'Cotiza polos para eventos, equipos o empresas.',
  },
]

/**
 * Portada principal: temporada activa, accesos rápidos, categorías y diseños nuevos/destacados.
 */
export function Inicio() {
  const { temporada, promociones } = useTemporada()
  const { datos: ajustes } = useConsulta(obtenerAjustes, [])
  const {
    datos: categorias,
    cargando: cargandoCategorias,
    error: errorCategorias,
    recargar: recargarCategorias,
  } = useConsulta(listarCategorias, [])
  const {
    datos: destacadosData,
    cargando: cargandoDestacados,
    error: errorDestacados,
    recargar: recargarDestacados,
  } = useConsulta(
    () => listarDisenos({ soloDestacados: true, pagina: 1, porPagina: 4 }),
    [],
  )
  const {
    datos: nuevosData,
    cargando: cargandoNuevos,
    error: errorNuevos,
    recargar: recargarNuevos,
  } = useConsulta(() => listarDisenos({ pagina: 1, porPagina: 8 }), [])

  useSeo({
    titulo: 'Inicio',
    descripcion: ajustes?.descripcion_inicio || 'Catálogo de polos personalizados ACestampados.',
    imagen: urlPublica(temporada?.banner_url || ajustes?.banner_inicio),
  })

  const destacados = destacadosData?.items ?? []
  const nuevos = nuevosData?.items ?? []
  const hero = promociones.find((promo) => promo.tipo === 'hero')
  const flyers = promociones.filter((promo) => promo.tipo === 'flyer')
  const categoriasTemporada = (categorias ?? []).filter(
    (categoria) => temporada?.id && categoria.temporada_id === temporada.id,
  )
  const categoriasRegulares = (categorias ?? []).filter((categoria) => !categoria.temporada_id)
  const categoriasInicio = [...categoriasTemporada, ...categoriasRegulares]

  return (
    <div className="space-y-10">
      <Banner
        titulo={hero?.titulo || temporada?.titulo || ajustes?.titulo_inicio}
        subtitulo={hero?.subtitulo || temporada?.subtitulo || ajustes?.subtitulo_inicio}
        imagenPath={temporada?.banner_url || ajustes?.banner_inicio}
        imagenDesktop={hero?.imagen_desktop}
        imagenMobile={hero?.imagen_mobile}
        enlace={hero?.enlace || '/catalogo'}
        prioridad
        hero
      />

      <section className="grid gap-3 sm:grid-cols-3">
        {ACCESOS_PRINCIPALES.map((acceso) => (
          <Link
            key={acceso.to}
            to={acceso.to}
            className={`rounded-2xl border p-4 transition ${
              acceso.primario
                ? 'border-[var(--color-acento)] bg-[var(--color-acento)] text-white'
                : 'border-[var(--color-borde)] bg-[var(--color-superficie)] hover:border-[var(--color-acento)]'
            }`}
          >
            <h2 className="font-bold">{acceso.titulo}</h2>
            <p className={`mt-1 text-xs ${acceso.primario ? 'text-white/90' : 'text-[var(--color-texto-suave)]'}`}>
              {acceso.descripcion}
            </p>
          </Link>
        ))}
      </section>

      {flyers.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-bold">Promociones</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {flyers.map((promo) => (
              <Banner
                key={promo.id}
                titulo={promo.titulo}
                subtitulo={promo.subtitulo}
                imagenPath={promo.imagen}
                enlace={promo.enlace}
              />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Categorías {categoriasTemporada.length > 0 && <span className="text-sm font-medium text-[var(--color-texto-suave)]">de temporada</span>}</h2>
          <Link to="/catalogo" className="text-sm font-medium text-[var(--color-acento)]">
            Ver todas
          </Link>
        </div>

        <EstadoConsulta
          cargando={cargandoCategorias}
          error={errorCategorias}
          vacio={!categoriasInicio.length}
          mensajeVacio="Aún no hay categorías publicadas."
          onReintentar={recargarCategorias}
        >
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {categoriasInicio.map((categoria) => {
              const portada = urlPublica(categoria.portada_url)
              return (
                <Link
                  key={categoria.id}
                  to={`/catalogo/${categoria.slug}`}
                  className="overflow-hidden rounded-xl border border-[var(--color-borde)] bg-[var(--color-superficie)] transition hover:border-[var(--color-acento)]"
                >
                  {portada && (
                    <img
                      src={portada}
                      alt={categoria.nombre}
                      width="400"
                      height="300"
                      loading="lazy"
                      decoding="async"
                      className="aspect-[4/3] w-full object-cover"
                    />
                  )}
                  <p className="p-3 text-center text-sm font-semibold">{categoria.nombre}</p>
                </Link>
              )
            })}
          </div>
        </EstadoConsulta>
      </section>

      {destacados.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold">Diseños destacados</h2>
          <EstadoConsulta
            cargando={cargandoDestacados}
            error={errorDestacados}
            vacio={false}
            onReintentar={recargarDestacados}
          >
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {destacados.map((diseno) => (
                <TarjetaDiseno
                  key={diseno.id}
                  diseno={diseno}
                  precioDesde={ajustes?.precio_desde}
                />
              ))}
            </div>
          </EstadoConsulta>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-bold">Diseños nuevos</h2>
        <EstadoConsulta
          cargando={cargandoNuevos}
          error={errorNuevos}
          vacio={nuevos.length === 0}
          mensajeVacio="Aún no hay diseños publicados."
          onReintentar={recargarNuevos}
        >
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {nuevos.map((diseno) => (
              <TarjetaDiseno
                key={diseno.id}
                diseno={diseno}
                precioDesde={ajustes?.precio_desde}
              />
            ))}
          </div>
        </EstadoConsulta>
      </section>
    </div>
  )
}
