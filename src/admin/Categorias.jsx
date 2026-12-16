import { useEffect, useRef, useState } from 'react'
import { EstadoConsulta } from '../components/EstadoConsulta'
import {
  actualizarCategoria,
  contarDisenosPorCategoria,
  crearCategoria,
  eliminarCategoria,
  generarSlug,
  intercambiarOrdenCategoria,
  listarCategorias,
  moverDisenosCategoria,
  normalizarPrefijo,
} from '../data/categorias'
import { listarTemporadas } from '../data/temporadas'
import { useConsulta } from '../hooks/useConsulta'
import { useSeo } from '../hooks/useSeo'
import { mensajeErrorClaro } from '../lib/errores'
import { urlPublica, validarArchivoImagen } from '../lib/imagenes'
import { AvisoAccion } from './AvisoAccion'
import { BotonesOrden } from './BotonesOrden'
import { ConfirmarEliminacion } from './ConfirmarEliminacion'

const FORM_INICIAL = {
  nombre: '',
  prefijo: '',
  temporadaId: '',
  visible: true,
}

/**
 * Gestión completa de categorías: crear, editar, ordenar, ocultar y mover diseños al borrar.
 */
export default function Categorias() {
  const { datos: categorias, cargando, error, recargar } = useConsulta(
    () => listarCategorias({ incluirOcultas: true }),
    [],
  )
  const { datos: temporadas } = useConsulta(listarTemporadas, [])

  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState(null)
  const [tieneDisenos, setTieneDisenos] = useState(false)
  const [form, setForm] = useState(FORM_INICIAL)
  const [portadaArchivo, setPortadaArchivo] = useState(null)
  const [portadaVistaPrevia, setPortadaVistaPrevia] = useState('')
  const urlPortadaPrevia = useRef('')
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState(null)

  const [borrarObjetivo, setBorrarObjetivo] = useState(null)
  const [conteoBorrar, setConteoBorrar] = useState(0)
  const [categoriaDestino, setCategoriaDestino] = useState('')
  const [eliminando, setEliminando] = useState(false)

  useSeo({ titulo: 'Admin - Categorías' })

  const lista = categorias ?? []

  useEffect(() => () => {
    if (urlPortadaPrevia.current) URL.revokeObjectURL(urlPortadaPrevia.current)
  }, [])

  function cambiarArchivoPortada(archivo) {
    if (urlPortadaPrevia.current) URL.revokeObjectURL(urlPortadaPrevia.current)
    urlPortadaPrevia.current = archivo ? URL.createObjectURL(archivo) : ''
    setPortadaVistaPrevia(urlPortadaPrevia.current)
    setPortadaArchivo(archivo)
  }

  function abrirNueva() {
    setEditando(null)
    setTieneDisenos(false)
    setForm(FORM_INICIAL)
    cambiarArchivoPortada(null)
    setMostrarForm(true)
  }

  async function abrirEdicion(categoria) {
    setEditando(categoria)
    setForm({
      nombre: categoria.nombre || '',
      prefijo: categoria.prefijo || '',
      temporadaId: categoria.temporada_id || '',
      visible: categoria.visible !== false,
    })
    cambiarArchivoPortada(null)
    setMostrarForm(true)
    try {
      const total = await contarDisenosPorCategoria(categoria.id)
      setTieneDisenos(total > 0)
    } catch {
      setTieneDisenos(true)
    }
  }

  function seleccionarPortada(evento) {
    const archivo = evento.target.files?.[0]
    if (!archivo) return
    const err = validarArchivoImagen(archivo)
    if (err) {
      setAviso({ tipo: 'error', mensaje: err })
      evento.target.value = ''
      return
    }
    cambiarArchivoPortada(archivo)
  }

  async function guardarFormulario(evento) {
    evento.preventDefault()
    setGuardando(true)
    setAviso(null)
    try {
      if (editando) {
        await actualizarCategoria(
          editando.id,
          {
            nombre: form.nombre,
            prefijo: tieneDisenos ? undefined : form.prefijo,
            temporadaId: form.temporadaId || null,
            visible: form.visible,
          },
          {
            portadaArchivo,
            portadaAnterior: editando.portada_url,
          },
        )
      } else {
        await crearCategoria({
          nombre: form.nombre,
          prefijo: form.prefijo,
          portadaArchivo,
          temporadaId: form.temporadaId || null,
          visible: form.visible,
        })
      }

      setMostrarForm(false)
      setEditando(null)
      cambiarArchivoPortada(null)
      setAviso({ tipo: 'ok', mensaje: 'Guardado' })
      recargar()
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setGuardando(false)
    }
  }

  async function alternarVisibilidad(categoria) {
    setGuardando(true)
    setAviso(null)
    try {
      await actualizarCategoria(categoria.id, { visible: categoria.visible === false })
      setAviso({ tipo: 'ok', mensaje: 'Guardado' })
      recargar()
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setGuardando(false)
    }
  }

  async function moverOrden(indice, direccion) {
    const destino = indice + direccion
    if (destino < 0 || destino >= lista.length) return
    setGuardando(true)
    setAviso(null)
    try {
      await intercambiarOrdenCategoria(lista[indice], lista[destino])
      setAviso({ tipo: 'ok', mensaje: 'Guardado' })
      recargar()
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setGuardando(false)
    }
  }

  async function solicitarEliminar(categoria) {
    setAviso(null)
    try {
      const total = await contarDisenosPorCategoria(categoria.id)
      setConteoBorrar(total)
      setCategoriaDestino('')
      setBorrarObjetivo(categoria)
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    }
  }

  async function moverYPermitirBorrar() {
    if (!borrarObjetivo || !categoriaDestino) return
    setEliminando(true)
    try {
      await moverDisenosCategoria(borrarObjetivo.id, categoriaDestino)
      setConteoBorrar(0)
      setAviso({ tipo: 'ok', mensaje: 'Diseños movidos. Ya puedes eliminar la categoría.' })
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setEliminando(false)
    }
  }

  async function confirmarBorrado() {
    if (!borrarObjetivo) return
    setEliminando(true)
    try {
      await eliminarCategoria(borrarObjetivo)
      setBorrarObjetivo(null)
      setAviso({ tipo: 'ok', mensaje: 'Categoría eliminada' })
      recargar()
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setEliminando(false)
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Categorías</h1>
        <button
          type="button"
          onClick={abrirNueva}
          className="min-h-11 rounded-xl bg-[var(--color-acento)] px-4 py-2.5 text-sm font-semibold text-white"
        >
          + Nueva categoría
        </button>
      </div>

      <AvisoAccion aviso={aviso} onCerrar={() => setAviso(null)} />

      {mostrarForm && (
        <form
          onSubmit={guardarFormulario}
          className="space-y-4 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-5"
        >
          <h2 className="text-base font-bold">
            {editando ? 'Editar categoría' : 'Nueva categoría'}
          </h2>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Nombre</span>
            <input
              type="text"
              required
              value={form.nombre}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
              className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
            />
            {form.nombre && (
              <span className="block text-xs text-[var(--color-texto-suave)]">
                Slug: /{generarSlug(form.nombre)}
              </span>
            )}
          </label>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Prefijo (3 a 4 letras mayúsculas)</span>
            <input
              type="text"
              required
              disabled={Boolean(editando && tieneDisenos)}
              maxLength={4}
              value={form.prefijo}
              onChange={(e) =>
                setForm((f) => ({ ...f, prefijo: normalizarPrefijo(e.target.value) }))
              }
              placeholder="Ej. PAR"
              className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base uppercase disabled:bg-[var(--color-superficie)]"
            />
            {editando && tieneDisenos && (
              <span className="block text-xs text-amber-700">
                El prefijo no se puede cambiar porque esta categoría ya tiene diseños.
              </span>
            )}
          </label>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Temporada (opcional)</span>
            <select
              value={form.temporadaId}
              onChange={(e) => setForm((f) => ({ ...f, temporadaId: e.target.value }))}
              className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] px-3 py-2 text-base"
            >
              <option value="">Sin temporada</option>
              {(temporadas ?? []).map((temp) => (
                <option key={temp.id} value={temp.id}>
                  {temp.nombre || temp.titulo}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-2 text-sm">
            <span className="font-medium">Imagen de referencia (opcional, recomendada)</span>
            <input
              type="file"
              disabled={guardando}
              accept="image/jpeg,image/png,image/webp"
              onChange={seleccionarPortada}
              className="block w-full text-sm"
            />
            <span className="block text-xs text-[var(--color-texto-suave)]">
              JPEG, PNG o WebP; máximo 10 MB. Se recorta al centro en 4:5 y se comprime a WebP, 800 × 1000 px y menos de 100 KB.
            </span>
            <div className="w-40 overflow-hidden rounded-xl border border-[var(--color-borde)] bg-[var(--color-superficie)]">
              <div className="aspect-[4/5]">
                {portadaVistaPrevia || editando?.portada_url ? (
                  <img
                    src={portadaVistaPrevia || urlPublica(editando.portada_url)}
                    alt="Vista previa de la tarjeta de categoría"
                    width="800"
                    height="1000"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-4xl font-bold text-[var(--color-texto-suave)]">
                    {(form.nombre?.trim()?.[0] || 'C').toLocaleUpperCase('es')}
                  </div>
                )}
              </div>
              <p className="p-2 text-center text-xs font-medium">Así se verá la tarjeta</p>
            </div>
          </label>

          <label className="flex min-h-11 items-center gap-3 text-sm font-medium">
            <input
              type="checkbox"
              checked={form.visible}
              onChange={(e) => setForm((f) => ({ ...f, visible: e.target.checked }))}
              className="h-5 w-5"
            />
            Visible en el catálogo
          </label>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={guardando}
              onClick={() => { setMostrarForm(false); cambiarArchivoPortada(null) }}
              className="min-h-11 rounded-xl border border-[var(--color-borde)] px-4 py-2 text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="min-h-11 rounded-xl bg-[var(--color-primario)] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {guardando ? 'Guardando...' : 'Guardar categoría'}
            </button>
          </div>
        </form>
      )}

      <EstadoConsulta
        cargando={cargando}
        error={error}
        vacio={lista.length === 0}
        mensajeVacio="No hay categorías registradas."
        onReintentar={recargar}
      >
        <div className="space-y-3">
          {lista.map((categoria, idx) => {
            const portada = urlPublica(categoria.portada_url)
            const oculta = categoria.visible === false

            return (
              <article
                key={categoria.id}
                className="flex flex-col gap-3 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex flex-1 items-center gap-3">
                  {portada ? (
                    <img
                      src={portada}
                      alt={categoria.nombre}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[var(--color-superficie)] text-xs font-bold">
                      {(categoria.nombre?.trim()?.[0] || 'C').toLocaleUpperCase('es')}
                    </div>
                  )}

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold">{categoria.nombre}</h2>
                      <span className="rounded bg-[var(--color-superficie)] px-2 py-0.5 text-xs font-mono">
                        {categoria.prefijo}
                      </span>
                      {oculta && (
                        <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                          Oculta
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs text-[var(--color-texto-suave)]">
                      /{categoria.slug}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <BotonesOrden
                    esPrimero={idx === 0}
                    esUltimo={idx === lista.length - 1}
                    deshabilitado={guardando}
                    onSubir={() => moverOrden(idx, -1)}
                    onBajar={() => moverOrden(idx, 1)}
                  />
                  <button
                    type="button"
                    disabled={guardando}
                    onClick={() => alternarVisibilidad(categoria)}
                    className="min-h-10 rounded-xl border border-[var(--color-borde)] px-3 text-xs font-medium"
                  >
                    {oculta ? 'Mostrar' : 'Ocultar'}
                  </button>
                  <button
                    type="button"
                    disabled={guardando}
                    onClick={() => abrirEdicion(categoria)}
                    className="min-h-10 rounded-xl border border-[var(--color-borde)] px-3 text-xs font-medium"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    disabled={guardando}
                    onClick={() => solicitarEliminar(categoria)}
                    className="min-h-10 rounded-xl border border-red-200 px-3 text-xs font-medium text-red-700"
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </EstadoConsulta>

      {borrarObjetivo && conteoBorrar > 0 && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center">
          <div className="w-full max-w-md space-y-4 rounded-2xl bg-[var(--color-fondo)] p-5 shadow-xl">
            <h2 className="text-lg font-bold">Categoría con diseños</h2>
            <p className="text-sm text-[var(--color-texto-suave)]">
              La categoría <strong>{borrarObjetivo.nombre}</strong> tiene{' '}
              <strong>{conteoBorrar}</strong> diseños. Para eliminarla, primero mueve esos
              diseños a otra categoría.
            </p>

            <select
              value={categoriaDestino}
              onChange={(e) => setCategoriaDestino(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] px-3 py-2 text-base"
            >
              <option value="">Elige categoría de destino</option>
              {lista
                .filter((cat) => cat.id !== borrarObjetivo.id)
                .map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nombre} ({cat.prefijo})
                  </option>
                ))}
            </select>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={eliminando}
                onClick={() => setBorrarObjetivo(null)}
                className="min-h-11 rounded-xl border border-[var(--color-borde)] px-4 py-2 text-sm"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={eliminando || !categoriaDestino}
                onClick={moverYPermitirBorrar}
                className="min-h-11 rounded-xl bg-[var(--color-primario)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {eliminando ? 'Moviendo...' : 'Mover diseños a otra categoría'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmarEliminacion
        abierto={Boolean(borrarObjetivo && conteoBorrar === 0)}
        ocupado={eliminando}
        descripcion={`Se eliminará la categoría "${borrarObjetivo?.nombre}" y su portada del almacenamiento.`}
        onCancelar={() => setBorrarObjetivo(null)}
        onConfirmar={confirmarBorrado}
      />
    </section>
  )
}
