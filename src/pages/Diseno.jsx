import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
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
  const location = useLocation()
  const navigate = useNavigate()
  const esModal = Boolean(location.state?.fondo)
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

  useEffect(() => {
    if (!esModal) return undefined
    const anterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const cerrarConEscape = (evento) => { if (evento.key === 'Escape') navigate(-1) }
    window.addEventListener('keydown', cerrarConEscape)
    return () => { document.body.style.overflow = anterior; window.removeEventListener('keydown', cerrarConEscape) }
  }, [esModal, navigate])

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
    <div className={esModal ? 'fixed inset-0 z-[60] flex items-end justify-center bg-black/60 sm:items-center sm:p-5' : ''} onMouseDown={(event) => { if (esModal && event.target === event.currentTarget) navigate(-1) }}>
    <div role={esModal ? 'dialog' : undefined} aria-modal={esModal ? 'true' : undefined} aria-label={diseno?.nombre || 'Detalle del diseño'} className={esModal ? 'relative max-h-[95dvh] w-full max-w-[980px] overflow-y-auto bg-white p-4 sm:p-7' : 'space-y-6'}>
      {esModal && <button type="button" aria-label="Cerrar detalle del diseño" onClick={() => navigate(-1)} className="absolute right-3 top-3 z-10 flex min-h-11 min-w-11 items-center justify-center border border-[var(--line)] bg-white text-2xl">×</button>}
      {!esModal && <Link to="/catalogo" className="line-link text-[var(--muted)]">← Volver al catálogo</Link>}

      <div className={esModal ? 'pt-10' : ''}>
      <EstadoConsulta
        cargando={cargando}
        error={error}
        vacio={!diseno}
        mensajeVacio="No encontramos el diseño solicitado."
        onReintentar={recargar}
      >
        {diseno && (
          <div className="grid gap-6 md:grid-cols-2 md:gap-8">
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => imagen && setAmpliada(true)}
                className="relative block aspect-[4/5] w-full overflow-hidden bg-[var(--photo)] text-left"
              >
                {imagen ? <img src={imagen} alt={diseno.nombre || diseno.codigo} width="1200" height="1500" loading="eager" fetchPriority="high" decoding="async" className="h-full w-full object-contain" /> : <div className="flex aspect-[4/5] items-center justify-center text-sm text-[var(--muted)]">Sin imagen</div>}
                {imagen && <span className="absolute bottom-3 right-3 bg-black/65 px-2.5 py-1 text-xs font-medium text-white">Toca para ampliar</span>}
              </button>
              {galeria.length > 1 && <div className="flex gap-2 overflow-x-auto pb-1">{galeria.map((item, idx) => <button key={item.id || idx} type="button" aria-label={`Ver imagen ${idx + 1}`} onClick={() => setIndiceImagen(idx)} className={`h-16 w-14 shrink-0 overflow-hidden border ${idx === indiceImagen ? 'border-2 border-[var(--ink)]' : 'border-[var(--line)]'}`}><img src={urlPublica(item.miniatura_ruta || item.ruta)} alt={`${diseno.nombre} vista ${idx + 1}`} width="400" height="500" loading="lazy" decoding="async" className="h-full w-full object-cover" /></button>)}</div>}
            </div>

            <div className="space-y-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]"><span className="font-semibold tracking-[.1em]">{diseno.codigo}</span>{diseno.categorias && <Link to={`/catalogo/${diseno.categorias.slug}`} className="underline underline-offset-4 hover:text-[var(--accent)]">{diseno.categorias.nombre}</Link>}</div>
                <h1 className="mt-3 pr-9 text-3xl sm:text-4xl">{diseno.nombre}</h1>
                {precio && <div className="mt-4 space-y-1"><p className="text-lg font-semibold">Desde {precio}</p><p className="text-xs text-[var(--muted)]">El precio puede variar según el tamaño.</p><p className="text-xs text-[var(--muted)]">¿Pides 3 o más? Consulta el precio especial.</p></div>}
              </div>

              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setModoAccion('pedido')} className={`min-h-11 border px-3 text-xs font-semibold ${modoAccion === 'pedido' ? 'border-[var(--ink)] bg-[var(--ink)] text-white' : 'border-[var(--line)]'}`}>Quiero este diseño</button>
                <button type="button" onClick={() => setModoAccion('cambio')} className={`min-h-11 border px-3 text-xs font-semibold ${modoAccion === 'cambio' ? 'border-[var(--ink)] bg-[var(--ink)] text-white' : 'border-[var(--line)]'}`}>Quiero cambiar algo</button>
                <button type="button" onClick={() => setModoAccion('no-listado')} className={`min-h-11 border px-3 text-xs font-semibold ${modoAccion === 'no-listado' ? 'border-[var(--ink)] bg-[var(--ink)] text-white' : 'border-[var(--line)]'}`}>Otro diseño</button>
              </div>

              {modoAccion === 'pedido' && <FormularioPedidoDiseno key={diseno.id} codigo={diseno.codigo} nombreDiseno={diseno.nombre} modelos={modelos ?? []} telefono={ajustes?.whatsapp} />}
              {modoAccion === 'cambio' && <div className="space-y-4 border border-[var(--line)] p-4"><form onSubmit={manejarCambioSubmit} noValidate className="space-y-3"><label className="block space-y-1 text-sm"><div className="flex items-center justify-between"><span className="font-semibold">¿Qué cambio deseas? (nombre, fecha, color...)</span><span className="text-xs text-[var(--muted)]">{detalleCambio.length}/{MAX_TEXTO_LIBRE}</span></div><textarea rows={3} maxLength={MAX_TEXTO_LIBRE} value={detalleCambio} onChange={(e) => { setDetalleCambio(e.target.value); setErrorCambio(''); setMensajeCambio('') }} className={`w-full border bg-white px-3 py-2 text-base ${errorCambio ? 'border-red-500' : 'border-[var(--line)]'}`} /></label>{errorCambio && <p className="text-xs font-medium text-red-700">{errorCambio}</p>}<button type="submit" className="btn-ink w-full">Ver resumen para WhatsApp</button></form><ResumenWhatsApp telefono={ajustes?.whatsapp} mensaje={mensajeCambio} /></div>}
              {modoAccion === 'no-listado' && <SolicitudDisenoNoListado telefono={ajustes?.whatsapp} />}
            </div>
          </div>
        )}
      </EstadoConsulta>
      </div>

      {ampliada && imagen && <div role="dialog" aria-modal="true" onClick={() => setAmpliada(false)} className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4"><button type="button" aria-label="Cerrar imagen ampliada" onClick={() => setAmpliada(false)} className="absolute right-4 top-4 min-h-11 bg-white/15 px-4 text-sm font-semibold text-white">Cerrar ×</button><img src={imagen} alt={diseno?.nombre || diseno?.codigo} width="1200" height="1500" decoding="async" onClick={(e) => e.stopPropagation()} className="max-h-[90vh] max-w-full object-contain" /></div>}
    </div>
    </div>
  )
}