import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EstadoConsulta } from '../components/EstadoConsulta'
import {
  eliminarTemporada,
  guardarTemporada,
  listarTemporadas,
  marcarTemporada,
} from '../data/temporadas'
import {
  actualizarPromocion,
  eliminarPromocion,
  guardarPromocion,
  listarPromocionesAdmin,
  ordenarPromociones,
} from '../data/promociones'
import { useConsulta } from '../hooks/useConsulta'
import { useSeo } from '../hooks/useSeo'
import { mensajeErrorClaro } from '../lib/errores'
import { urlPublica, validarArchivoImagen } from '../lib/imagenes'
import { AvisoAccion } from './AvisoAccion'
import { ConfirmarEliminacion } from './ConfirmarEliminacion'

const TEMPORADA_VACIA = {
  nombre: '', fecha_inicio: '', fecha_fin: '', color_primario: '#111827',
  color_acento: '#e11d48', mensaje_barra: '',
}
const PROMO_VACIA = { tipo: 'hero', titulo: '', subtitulo: '', enlace: '', visible: true }
const CLASE_INPUT = 'min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base'

function fechaLima() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Lima' }).format(new Date())
}

function estadoTemporada(item) {
  if (item.forzada) return 'Activa ahora'
  if (item.por_defecto) return 'Por defecto'
  const hoy = fechaLima()
  if (item.fecha_inicio && item.fecha_inicio > hoy) return 'Programada'
  if (item.fecha_fin && item.fecha_fin < hoy) return 'Terminada'
  return item.fecha_inicio || item.fecha_fin ? 'Activa por fecha' : 'Inactiva'
}

function FormularioPromocion({ temporadaId, promocion, onCerrar, onGuardado }) {
  const [form, setForm] = useState(promocion ? {
    tipo: promocion.tipo, titulo: promocion.titulo || '', subtitulo: promocion.subtitulo || '',
    enlace: promocion.enlace || '', visible: promocion.visible !== false,
  } : PROMO_VACIA)
  const [archivos, setArchivos] = useState({})
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState(null)

  async function enviar(evento) {
    evento.preventDefault()
    setAviso(null)
    if (form.enlace && !form.enlace.startsWith('/')) {
      setAviso({ tipo: 'error', mensaje: 'Usa un enlace interno que comience con /.' })
      return
    }
    if (form.tipo === 'hero' && !promocion && (!archivos.desktop || !archivos.mobile)) {
      setAviso({ tipo: 'error', mensaje: 'El banner principal necesita una imagen para computadora y otra para celular.' })
      return
    }
    if (form.tipo === 'flyer' && !promocion && !archivos.imagen) {
      setAviso({ tipo: 'error', mensaje: 'Selecciona la imagen del flyer.' })
      return
    }
    setGuardando(true)
    try {
      await guardarPromocion(temporadaId, form, archivos, promocion)
      onGuardado()
      onCerrar()
    } catch (error) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(error) })
    } finally {
      setGuardando(false)
    }
  }

  function elegir(campo, archivo) {
    if (!archivo) return
    const error = validarArchivoImagen(archivo)
    if (error) return setAviso({ tipo: 'error', mensaje: error })
    setArchivos((actual) => ({ ...actual, [campo]: archivo }))
    setAviso(null)
  }

  return (
    <form onSubmit={enviar} className="mt-4 space-y-3 rounded-xl border border-[var(--color-borde)] bg-[var(--color-superficie)] p-4">
      <AvisoAccion aviso={aviso} />
      <label className="block space-y-1 text-sm font-medium">Tipo
        <select className={CLASE_INPUT} value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
          <option value="hero">Banner principal</option><option value="flyer">Flyer</option>
        </select>
      </label>
      <label className="block space-y-1 text-sm font-medium">Título
        <input className={CLASE_INPUT} value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} required />
      </label>
      <label className="block space-y-1 text-sm font-medium">Subtítulo
        <input className={CLASE_INPUT} value={form.subtitulo} onChange={(e) => setForm({ ...form, subtitulo: e.target.value })} />
      </label>
      <label className="block space-y-1 text-sm font-medium">Enlace interno (opcional)
        <input className={CLASE_INPUT} placeholder="/catalogo/navidad o /diseno/NAV-001" value={form.enlace} onChange={(e) => setForm({ ...form, enlace: e.target.value })} />
      </label>
      {form.tipo === 'hero' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm">Imagen de computadora (16:6)
            <input className="block w-full text-sm" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => elegir('desktop', e.target.files?.[0])} />
            {promocion?.imagen_desktop && <img className="mt-2 h-20 w-full rounded-lg object-cover" src={urlPublica(promocion.imagen_desktop)} alt="Banner actual para computadora" />}
          </label>
          <label className="space-y-1 text-sm">Imagen de celular (4:5)
            <input className="block w-full text-sm" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => elegir('mobile', e.target.files?.[0])} />
            {promocion?.imagen_mobile && <img className="mt-2 h-20 w-full rounded-lg object-cover" src={urlPublica(promocion.imagen_mobile)} alt="Banner actual para celular" />}
          </label>
        </div>
      ) : (
        <label className="block space-y-1 text-sm">Imagen del flyer (4:5)
          <input className="block w-full text-sm" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => elegir('imagen', e.target.files?.[0])} />
          {promocion?.imagen && <img className="mt-2 h-28 rounded-lg object-cover" src={urlPublica(promocion.imagen)} alt="Flyer actual" />}
        </label>
      )}
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.visible} onChange={(e) => setForm({ ...form, visible: e.target.checked })} /> Visible en la web</label>
      <p className="text-xs text-[var(--color-texto-suave)]">Las imágenes se convierten a WebP. Peso recomendado: hasta 300 KB para banners y 200 KB para flyers.</p>
      <div className="flex gap-2">
        <button disabled={guardando} className="min-h-11 rounded-xl bg-[var(--color-primario)] px-4 font-semibold text-white disabled:opacity-50">{guardando ? 'Guardando…' : 'Guardar promoción'}</button>
        <button type="button" disabled={guardando} onClick={onCerrar} className="min-h-11 rounded-xl border border-[var(--color-borde)] px-4">Cancelar</button>
      </div>
    </form>
  )
}

function PanelPromociones({ temporada, recargarTemporadas, avisar }) {
  const consulta = useConsulta(() => listarPromocionesAdmin(temporada.id), [temporada.id])
  const [formulario, setFormulario] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const items = consulta.datos ?? []

  async function borrar(promo) {
    if (!window.confirm(`¿Eliminar “${promo.titulo}” y sus imágenes?`)) return
    setOcupado(true)
    try { await eliminarPromocion(promo); avisar('ok', 'Promoción eliminada.'); consulta.recargar() }
    catch (error) { avisar('error', mensajeErrorClaro(error)) }
    finally { setOcupado(false) }
  }

  async function mover(indice, destino) {
    setOcupado(true)
    try { await ordenarPromociones(items, indice, destino); consulta.recargar() }
    catch (error) { avisar('error', mensajeErrorClaro(error)) }
    finally { setOcupado(false) }
  }

  async function alternar(promo) {
    setOcupado(true)
    try { await actualizarPromocion(promo.id, { visible: !promo.visible }); consulta.recargar(); avisar('ok', 'Guardado') }
    catch (error) { avisar('error', mensajeErrorClaro(error)) }
    finally { setOcupado(false) }
  }

  return (
    <div className="border-t border-[var(--color-borde)] px-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">Banners y flyers</h3>
        <button type="button" onClick={() => setFormulario({ nueva: true })} className="min-h-10 rounded-xl bg-[var(--color-primario)] px-3 text-sm font-semibold text-white">Agregar promoción</button>
      </div>
      <EstadoConsulta cargando={consulta.cargando} error={consulta.error} vacio={!items.length} mensajeVacio="Esta temporada aún no tiene promociones." onReintentar={consulta.recargar}>
        <ul className="mt-3 divide-y divide-[var(--color-borde)]">
          {items.map((promo, i) => <li key={promo.id} className="flex flex-wrap items-center gap-3 py-3">
            {(promo.imagen_desktop || promo.imagen) && <img className="h-14 w-20 rounded-lg object-cover" src={urlPublica(promo.imagen_desktop || promo.imagen)} alt="" />}
            <div className="min-w-32 flex-1"><p className="font-medium">{promo.titulo}</p><p className="text-xs text-[var(--color-texto-suave)]">{promo.tipo} · {promo.visible ? 'Visible' : 'Oculta'}</p></div>
            <div className="flex flex-wrap gap-1">
              <button type="button" disabled={ocupado || i === 0} onClick={() => mover(i, i - 1)} className="min-h-9 rounded-lg border px-2 text-sm disabled:opacity-40" aria-label="Subir">↑</button>
              <button type="button" disabled={ocupado || i === items.length - 1} onClick={() => mover(i, i + 1)} className="min-h-9 rounded-lg border px-2 text-sm disabled:opacity-40" aria-label="Bajar">↓</button>
              <button type="button" disabled={ocupado} onClick={() => alternar(promo)} className="min-h-9 rounded-lg border px-2 text-xs">{promo.visible ? 'Ocultar' : 'Mostrar'}</button>
              <button type="button" disabled={ocupado} onClick={() => setFormulario(promo)} className="min-h-9 rounded-lg border px-2 text-xs">Editar</button>
              <button type="button" disabled={ocupado} onClick={() => borrar(promo)} className="min-h-9 rounded-lg border border-red-200 px-2 text-xs text-red-700">Borrar</button>
            </div>
          </li>)}
        </ul>
      </EstadoConsulta>
      {formulario && <FormularioPromocion temporadaId={temporada.id} promocion={formulario.nueva ? null : formulario} onCerrar={() => setFormulario(null)} onGuardado={() => { consulta.recargar(); recargarTemporadas() }} />}
    </div>
  )
}

export default function Temporadas() {
  const { datos, cargando, error, recargar } = useConsulta(listarTemporadas, [])
  const [editando, setEditando] = useState(null)
  const [formAbierto, setFormAbierto] = useState(false)
  const [form, setForm] = useState(TEMPORADA_VACIA)
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState(null)
  const [expandida, setExpandida] = useState(null)
  const [borrar, setBorrar] = useState(null)
  const temporadas = datos ?? []
  useSeo({ titulo: 'Admin - Temporadas' })

  function abrirNueva(origen = null) {
    setEditando(null)
    setFormAbierto(true)
    setForm(origen ? { ...origen, id: undefined, nombre: `${origen.nombre} copia`, slug: undefined, fecha_inicio: '', fecha_fin: '', forzada: false, por_defecto: false } : TEMPORADA_VACIA)
    setAviso(null)
  }

  function abrirEdicion(item) {
    setEditando(item)
    setFormAbierto(true)
    setForm({ ...TEMPORADA_VACIA, ...item, fecha_inicio: item.fecha_inicio || '', fecha_fin: item.fecha_fin || '', mensaje_barra: item.mensaje_barra || '' })
    setAviso(null)
  }

  async function guardar(evento) {
    evento.preventDefault(); setGuardando(true); setAviso(null)
    try { await guardarTemporada(editando?.id, form); setEditando(null); setFormAbierto(false); setForm(TEMPORADA_VACIA); setAviso({ tipo: 'ok', mensaje: 'Guardado' }); recargar() }
    catch (err) { setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) }) }
    finally { setGuardando(false) }
  }

  async function marcar(item, campo) {
    const activo = !item[campo]
    if (campo === 'por_defecto' && !activo && temporadas.filter((t) => t.por_defecto).length <= 1) {
      setAviso({ tipo: 'error', mensaje: 'Debe existir siempre una temporada por defecto.' }); return
    }
    setGuardando(true)
    try { await marcarTemporada(item.id, campo, activo); setAviso({ tipo: 'ok', mensaje: 'Guardado' }); recargar() }
    catch (err) { setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) }) }
    finally { setGuardando(false) }
  }

  async function confirmarBorrado() {
    setGuardando(true)
    try { await eliminarTemporada(borrar.id); setAviso({ tipo: 'ok', mensaje: 'Temporada eliminada.' }); setBorrar(null); recargar() }
    catch (err) { setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) }) }
    finally { setGuardando(false) }
  }

  return <section className="space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-xl font-bold">Temporadas</h1><p className="text-sm text-[var(--color-texto-suave)]">Programa campañas, colores y promociones sin publicar cambios de código.</p></div>
      <button type="button" onClick={() => abrirNueva()} className="min-h-11 rounded-xl bg-[var(--color-primario)] px-4 font-semibold text-white">Nueva temporada</button>
    </div>
    <AvisoAccion aviso={aviso} onCerrar={() => setAviso(null)} />
    {formAbierto && <form onSubmit={guardar} className="space-y-4 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-4">
      <h2 className="font-semibold">{editando ? `Editar ${editando.nombre}` : 'Nueva temporada'}</h2>
      <label className="block space-y-1 text-sm font-medium">Nombre<input className={CLASE_INPUT} value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">Inicio<input type="date" className={CLASE_INPUT} value={form.fecha_inicio || ''} onChange={(e) => setForm({ ...form, fecha_inicio: e.target.value })} /></label>
        <label className="block space-y-1 text-sm">Fin<input type="date" className={CLASE_INPUT} value={form.fecha_fin || ''} onChange={(e) => setForm({ ...form, fecha_fin: e.target.value })} /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {[['color_primario', 'Color primario'], ['color_acento', 'Color de acento']].map(([key, label]) => <label key={key} className="block space-y-1 text-sm">{label}<div className="flex gap-2"><input aria-label={label} type="color" className="h-11 w-16 rounded-lg border" value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} /><input className={CLASE_INPUT} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} pattern="#[0-9A-Fa-f]{6}" required /></div></label>)}
      </div>
      <label className="block space-y-1 text-sm">Mensaje de la barra superior<input className={CLASE_INPUT} value={form.mensaje_barra || ''} onChange={(e) => setForm({ ...form, mensaje_barra: e.target.value })} /></label>
      <p className="text-xs text-[var(--color-texto-suave)]">El color primario se usa en botones y barra. Fechas interpretadas en hora de Lima.</p>
      {(() => { const hex = form.color_primario || '#111827'; const n = parseInt(hex.slice(1), 16); const l = [n >> 16, (n >> 8) & 255, n & 255].map((v) => { const x = v / 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }); const contraste = 1.05 / (0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2] + 0.05); return contraste < 4.5 ? <p role="status" className="text-sm font-medium text-amber-800">Aviso: el texto blanco puede tener poco contraste con este color ({contraste.toFixed(1)}:1).</p> : null })()}
      <div className="flex gap-2"><button disabled={guardando} className="min-h-11 rounded-xl bg-[var(--color-primario)] px-4 font-semibold text-white disabled:opacity-50">{guardando ? 'Guardando…' : 'Guardar temporada'}</button><button type="button" onClick={() => { setEditando(null); setFormAbierto(false); setForm(TEMPORADA_VACIA) }} className="min-h-11 rounded-xl border px-4">Cancelar</button></div>
    </form>}
    <EstadoConsulta cargando={cargando} error={error} vacio={!temporadas.length} mensajeVacio="No hay temporadas registradas." onReintentar={recargar}>
      <div className="divide-y divide-[var(--color-borde)] overflow-hidden rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)]">
        {temporadas.map((item) => <article key={item.id} className="text-sm">
          <div className="flex flex-wrap items-center gap-3 px-4 py-4">
            <div className="flex flex-1 items-center gap-3"><div className="flex h-9 w-9 shrink-0 overflow-hidden rounded-full border"><span className="w-1/2" style={{ backgroundColor: item.color_primario }} /><span className="w-1/2" style={{ backgroundColor: item.color_acento }} /></div><div><p className="font-semibold">{item.nombre}</p><p className="text-xs text-[var(--color-texto-suave)]">{item.fecha_inicio || 'Sin inicio'} – {item.fecha_fin || 'Sin fin'}</p></div></div>
            <span className="rounded-full bg-[var(--color-superficie)] px-3 py-1 text-xs">{estadoTemporada(item)}</span>
            <div className="flex flex-wrap gap-2">
              <button disabled={guardando || item.forzada} onClick={() => marcar(item, 'forzada')} className="min-h-9 rounded-lg border px-2.5 text-xs">{item.forzada ? 'Activada ahora' : 'Activar ahora'}</button>
              <button disabled={guardando || item.por_defecto} onClick={() => marcar(item, 'por_defecto')} className="min-h-9 rounded-lg border px-2.5 text-xs">{item.por_defecto ? 'Por defecto' : 'Hacer defecto'}</button>
              <button onClick={() => abrirEdicion(item)} className="min-h-9 rounded-lg border px-2.5 text-xs">Editar</button>
              <button onClick={() => abrirNueva(item)} className="min-h-9 rounded-lg border px-2.5 text-xs">Duplicar</button>
              <Link to={`/?preview=${encodeURIComponent(item.slug)}`} target="_blank" className="flex min-h-9 items-center rounded-lg border px-2.5 text-xs">Vista previa</Link>
              <button onClick={() => setBorrar(item)} className="min-h-9 rounded-lg border border-red-200 px-2.5 text-xs text-red-700">Borrar</button>
              <button onClick={() => setExpandida(expandida === item.id ? null : item.id)} className="min-h-9 rounded-lg border px-2.5 text-xs">{expandida === item.id ? 'Cerrar contenido' : 'Banners y flyers'}</button>
            </div>
          </div>
          {expandida === item.id && <PanelPromociones temporada={item} recargarTemporadas={recargar} avisar={(tipo, mensaje) => setAviso({ tipo, mensaje })} />}
        </article>)}
      </div>
    </EstadoConsulta>
    <ConfirmarEliminacion abierto={Boolean(borrar)} titulo="Eliminar temporada" descripcion={borrar ? `Se eliminará “${borrar.nombre}”. Solo se podrá borrar cuando no tenga promociones ni categorías asignadas.` : ''} ocupado={guardando} onCancelar={() => setBorrar(null)} onConfirmar={confirmarBorrado} />
  </section>
}
