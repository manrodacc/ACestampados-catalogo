import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { EstadoConsulta } from '../components/EstadoConsulta'
import { FormularioPedidoDiseno } from '../components/FormularioPedidoDiseno'
import { ResumenWhatsApp } from '../components/ResumenWhatsApp'
import { SolicitudDisenoNoListado } from '../components/SolicitudDisenoNoListado'
import { obtenerAjustes } from '../data/ajustes'
import {
  obtenerDiseno,
  obtenerImagenPrincipalDiseno,
  ordenarImagenesDiseno,
} from '../data/disenos'
import { listarModelos } from '../data/modelos'
import { useConsulta } from '../hooks/useConsulta'
import { useSeo } from '../hooks/useSeo'
import { formatearSoles } from '../lib/formato'
import { urlPublica } from '../lib/imagenes'
import {
  MAX_TEXTO_LIBRE,
  mensajeCambioDiseno,
} from '../lib/whatsapp'

/**
 * Ficha individual de un diseño (/diseno/:codigo) con zoom, pedido y opciones de cambio.
 */
export function Diseno() {
  const { codigo } = useParams()
  const [indiceImagen, setIndiceImagen] = useState(0)
  const [ampliada, setAmpliada] = useState(false)
  const [modoAccion, setModoAccion] = useState('pedido')
  const [detalleCambio, setDetalleCambio] = useState('')
  const [mensajeCambio, setMensajeCambio] = useState('')
  const [errorCambio, setErrorCambio] = useState('')

  const { datos: ajustes } = useConsulta(obtenerAjustes, [])
  const { datos: modelos } = useConsulta(listarModelos, [])
  const { datos: diseno, cargando, error, recargar } = useConsulta(
    () => obtenerDiseno(codigo),
    [codigo],
  )

  const galeria = ordenarImagenesDiseno(diseno)
  const imagenActiva = galeria[indiceImagen]
  const imagen = urlPublica(
    imagenActiva?.ruta ||
      imagenActiva?.miniatura_ruta ||
      obtenerImagenPrincipalDiseno(diseno),
  )
  const precio = formatearSoles(diseno?.precio_desde ?? ajustes?.precio_desde)

  useSeo({
    titulo: diseno ? `${diseno.nombre} (${diseno.codigo})` : `Diseño ${codigo}`,
    descripcion: diseno?.descripcion || `Diseño ${codigo} disponible en ACestampados.`,
    imagen,
  })

  function manejarCambioSubmit(evento) {
    evento.preventDefault()
    if (!detalleCambio.trim()) {
      setErrorCambio('Describe qué cambio quieres en este diseño.')
      return
    }
    setErrorCambio('')
    setMensajeCambio(mensajeCambioDiseno(diseno.codigo, detalleCambio))
  }

  return (
    <div className="space-y-6">
      <Link to="/catalogo" className="inline-block text-sm text-[var(--color-acento)]">
        ← Volver al catálogo
      </Link>

      <EstadoConsulta
        cargando={cargando}
        error={error}
        vacio={!diseno}
        mensajeVacio="No encontramos el diseño solicitado."
        onReintentar={recargar}
      >
        {diseno && (
          <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => imagen && setAmpliada(true)}
                className="relative block aspect-square w-full overflow-hidden rounded-2xl border border-[var(--color-borde)] bg-[var(--color-superficie)] text-left"
              >
                {imagen ? (
                  <>
                    <img
                      src={imagen}
                      alt={diseno.nombre || diseno.codigo}
                      width="1200"
                      height="1200"
                      loading="eager"
                      fetchPriority="high"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute bottom-3 right-3 rounded-lg bg-black/65 px-2.5 py-1 text-xs font-medium text-white">
                      Toca para ampliar
                    </span>
                  </>
                ) : (
                  <div className="flex aspect-square items-center justify-center text-sm text-[var(--color-texto-suave)]">
                    Sin imagen
                  </div>
                )}
              </button>

              {galeria.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {galeria.map((item, idx) => (
                    <button
                      key={item.id || idx}
                      type="button"
                      onClick={() => setIndiceImagen(idx)}
                      className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 ${
                        idx === indiceImagen
                          ? 'border-[var(--color-acento)]'
                          : 'border-[var(--color-borde)]'
                      }`}
                    >
                      <img
                        src={urlPublica(item.miniatura_ruta || item.ruta)}
                        alt={`${diseno.nombre} vista ${idx + 1}`}
                        width="400"
                        height="400"
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-texto-suave)]">
                  <span className="font-mono font-semibold">{diseno.codigo}</span>
                  {diseno.categorias && (
                    <Link
                      to={`/catalogo/${diseno.categorias.slug}`}
                      className="rounded-full bg-[var(--color-superficie)] px-2.5 py-0.5 hover:text-[var(--color-acento)]"
                    >
                      {diseno.categorias.nombre}
                    </Link>
                  )}
                </div>

                <h1 className="mt-1 text-3xl font-bold">{diseno.nombre}</h1>

                {precio && (
                  <div className="mt-2 space-y-0.5">
                    <p className="text-lg font-bold text-[var(--color-acento)]">
                      Polo clásico desde {precio}
                    </p>
                    <p className="text-xs text-[var(--color-texto-suave)]">
                      Puede variar según el tamaño del diseño.
                    </p>
                    <p className="text-xs font-medium text-[var(--color-texto-suave)]">
                      ¿Pides 3 o más? Consulta nuestro precio especial.
                    </p>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setModoAccion('pedido')}
                  className={`min-h-11 rounded-xl px-4 py-2 text-sm font-semibold ${
                    modoAccion === 'pedido'
                      ? 'bg-[var(--color-acento)] text-white'
                      : 'border border-[var(--color-borde)]'
                  }`}
                >
                  Quiero este diseño
                </button>
                <button
                  type="button"
                  onClick={() => setModoAccion('cambio')}
                  className={`min-h-11 rounded-xl px-4 py-2 text-sm font-semibold ${
                    modoAccion === 'cambio'
                      ? 'bg-[var(--color-primario)] text-white'
                      : 'border border-[var(--color-borde)]'
                  }`}
                >
                  Quiero cambiar algo de este
                </button>
                <button
                  type="button"
                  onClick={() => setModoAccion('no-listado')}
                  className={`min-h-11 rounded-xl px-4 py-2 text-sm font-semibold ${
                    modoAccion === 'no-listado'
                      ? 'bg-[var(--color-primario)] text-white'
                      : 'border border-[var(--color-borde)]'
                  }`}
                >
                  Quiero un diseño que no veo
                </button>
              </div>

              {modoAccion === 'pedido' && (
                <FormularioPedidoDiseno
                  key={diseno.id}
                  codigo={diseno.codigo}
                  nombreDiseno={diseno.nombre}
                  modelos={modelos ?? []}
                  telefono={ajustes?.whatsapp}
                />
              )}

              {modoAccion === 'cambio' && (
                <div className="space-y-4 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-superficie)] p-5">
                  <form onSubmit={manejarCambioSubmit} noValidate className="space-y-3">
                    <label className="block space-y-1 text-sm">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">
                          ¿Qué cambio deseas? (nombre, fecha, color...)
                        </span>
                        <span className="text-xs text-[var(--color-texto-suave)]">
                          {detalleCambio.length}/{MAX_TEXTO_LIBRE}
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        maxLength={MAX_TEXTO_LIBRE}
                        value={detalleCambio}
                        onChange={(e) => {
                          setDetalleCambio(e.target.value)
                          setErrorCambio('')
                          setMensajeCambio('')
                        }}
                        className={`w-full rounded-xl border bg-[var(--color-fondo)] px-3 py-2 text-base ${
                          errorCambio ? 'border-red-500' : 'border-[var(--color-borde)]'
                        }`}
                      />
                    </label>

                    {errorCambio && (
                      <p className="text-xs font-medium text-red-700">{errorCambio}</p>
                    )}

                    <button
                      type="submit"
                      className="min-h-11 w-full rounded-xl bg-[var(--color-primario)] px-4 py-2 text-sm font-semibold text-white"
                    >
                      Ver resumen para WhatsApp
                    </button>
                  </form>

                  <ResumenWhatsApp
                    telefono={ajustes?.whatsapp}
                    mensaje={mensajeCambio}
                  />
                </div>
              )}

              {modoAccion === 'no-listado' && (
                <SolicitudDisenoNoListado telefono={ajustes?.whatsapp} />
              )}
            </div>
          </div>
        )}
      </EstadoConsulta>

      {ampliada && imagen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setAmpliada(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            onClick={() => setAmpliada(false)}
            className="absolute right-4 top-4 rounded-full bg-white/15 px-3.5 py-2 text-sm font-semibold text-white"
          >
            Cerrar ×
          </button>
          <img
            src={imagen}
            alt={diseno?.nombre || diseno?.codigo}
            width="1200"
            height="1200"
            decoding="async"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-full rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  )
}
