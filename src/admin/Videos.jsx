import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EstadoConsulta } from '../components/EstadoConsulta'
import { listarDisenos } from '../data/disenos'
import {
  actualizarVideo,
  crearVideo,
  eliminarVideo,
  intercambiarOrdenVideo,
  listarVideos,
} from '../data/videos'
import { useConsulta } from '../hooks/useConsulta'
import { useSeo } from '../hooks/useSeo'
import { mensajeErrorClaro } from '../lib/errores'
import {
  urlPublica,
  validarArchivoImagen,
  validarArchivoVideo,
} from '../lib/imagenes'
import { AvisoAccion } from './AvisoAccion'
import { BarraProgreso } from './BarraProgreso'
import { BotonesOrden } from './BotonesOrden'
import { ConfirmarEliminacion } from './ConfirmarEliminacion'

/**
 * Gestión de videos MP4: vista previa, advertencia de duración, orden, ocultar y borrado.
 */
export default function Videos() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { datos: videos, cargando, error, recargar } = useConsulta(
    () => listarVideos({ incluirOcultos: true }),
    [],
  )
  const { datos: disenosData } = useConsulta(
    () => listarDisenos({ pagina: 1, porPagina: 100, incluirOcultos: true }),
    [],
  )

  const [mostrarForm, setMostrarForm] = useState(
    () => searchParams.get('nuevo') === '1',
  )
  const [titulo, setTitulo] = useState('')
  const [disenoId, setDisenoId] = useState('')
  const [archivoVideo, setArchivoVideo] = useState(null)
  const [previewVideo, setPreviewVideo] = useState('')
  const [avisoDuracion, setAvisoDuracion] = useState('')
  const [archivoPoster, setArchivoPoster] = useState(null)
  const [editando, setEditando] = useState(null)
  const [progreso, setProgreso] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState(null)
  const [borrarObjetivo, setBorrarObjetivo] = useState(null)

  useSeo({ titulo: 'Admin - Videos' })

  const lista = videos ?? []

  useEffect(() => {
    return () => {
      if (previewVideo) URL.revokeObjectURL(previewVideo)
    }
  }, [previewVideo])

  function limpiarFormulario() {
    if (previewVideo) URL.revokeObjectURL(previewVideo)
    setTitulo('')
    setDisenoId('')
    setArchivoVideo(null)
    setPreviewVideo('')
    setAvisoDuracion('')
    setArchivoPoster(null)
    setEditando(null)
    setMostrarForm(false)
    if (searchParams.has('nuevo')) {
      setSearchParams({}, { replace: true })
    }
  }

  function seleccionarVideo(evento) {
    const archivo = evento.target.files?.[0]
    if (!archivo) return
    const err = validarArchivoVideo(archivo)
    if (err) {
      setAviso({ tipo: 'error', mensaje: err })
      evento.target.value = ''
      return
    }

    if (previewVideo) URL.revokeObjectURL(previewVideo)
    const url = URL.createObjectURL(archivo)
    setArchivoVideo(archivo)
    setPreviewVideo(url)
    setAvisoDuracion('')
  }

  function revisarMetadatosVideo(evento) {
    const el = evento.currentTarget
    const alertas = []
    if (el.duration > 30) {
      alertas.push(
        `El video dura ${Math.round(el.duration)} s (se recomienda 15 a 30 segundos).`,
      )
    }
    if (el.duration < 15) alertas.push('Se recomiendan videos de 15 a 30 segundos.')
    if (el.videoWidth > el.videoHeight) {
      alertas.push('El video es horizontal (se recomienda formato vertical).')
    }
    if (el.videoHeight > 1280 || el.videoWidth > 720) {
      alertas.push('La resolución supera el tamaño recomendado para 720p.')
    }
    setAvisoDuracion(alertas.join(' '))
  }

  function seleccionarPoster(evento) {
    const archivo = evento.target.files?.[0]
    if (!archivo) return
    const err = validarArchivoImagen(archivo)
    if (err) {
      setAviso({ tipo: 'error', mensaje: err })
      evento.target.value = ''
      return
    }
    setArchivoPoster(archivo)
  }

  async function manejarSubmit(evento) {
    evento.preventDefault()
    setOcupado(true)
    setAviso(null)
    try {
      if (editando) {
        await actualizarVideo(editando.id, {
          titulo: titulo.trim(),
          diseno_id: disenoId || null,
        })
      } else {
        if (!archivoVideo) {
          throw new Error('Selecciona un video MP4 para publicar.')
        }
        setProgreso({ porcentaje: 5, etiqueta: 'Iniciando subida...' })
        await crearVideo({
          titulo,
          archivoVideo,
          archivoPoster,
          disenoId: disenoId || null,
          onProgreso: (porcentaje, etiqueta) => setProgreso({ porcentaje, etiqueta }),
        })
      }

      limpiarFormulario()
      setAviso({ tipo: 'ok', mensaje: 'Guardado' })
      recargar()
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setOcupado(false)
      setProgreso(null)
    }
  }

  function abrirEdicion(video) {
    setEditando(video)
    setTitulo(video.titulo || '')
    setDisenoId(video.diseno_id || '')
    setArchivoVideo(null)
    setPreviewVideo('')
    setMostrarForm(true)
  }

  async function alternarVisibilidad(video) {
    setOcupado(true)
    setAviso(null)
    try {
      await actualizarVideo(video.id, { visible: video.visible === false })
      setAviso({ tipo: 'ok', mensaje: 'Guardado' })
      recargar()
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setOcupado(false)
    }
  }

  async function moverOrden(indice, direccion) {
    const destino = indice + direccion
    if (destino < 0 || destino >= lista.length) return
    setOcupado(true)
    try {
      await intercambiarOrdenVideo(lista[indice], lista[destino])
      setAviso({ tipo: 'ok', mensaje: 'Guardado' })
      recargar()
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setOcupado(false)
    }
  }

  async function confirmarBorrado() {
    if (!borrarObjetivo) return
    setOcupado(true)
    setAviso(null)
    try {
      await eliminarVideo(borrarObjetivo)
      setBorrarObjetivo(null)
      setAviso({ tipo: 'ok', mensaje: 'Video eliminado' })
      recargar()
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setOcupado(false)
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Videos</h1>
        <button
          type="button"
          onClick={() => {
            if (mostrarForm) {
              limpiarFormulario()
            } else {
              setEditando(null)
              setMostrarForm(true)
            }
          }}
          className="min-h-11 rounded-xl bg-[var(--color-acento)] px-4 py-2.5 text-sm font-semibold text-white"
        >
          {mostrarForm ? 'Cerrar' : '+ Subir video'}
        </button>
      </div>

      <AvisoAccion aviso={aviso} onCerrar={() => setAviso(null)} />

      {mostrarForm && (
        <form
          onSubmit={manejarSubmit}
          className="space-y-4 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-5"
        >
          <h2 className="text-base font-bold">
            {editando ? 'Editar video' : 'Subir video (MP4, máx. 15 MB)'}
          </h2>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Título</span>
            <input
              type="text"
              required
              disabled={ocupado}
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
            />
          </label>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Diseño enlazado (opcional)</span>
            <select
              disabled={ocupado}
              value={disenoId}
              onChange={(e) => setDisenoId(e.target.value)}
              className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] px-3 py-2 text-base"
            >
              <option value="">Ninguno</option>
              {(disenosData?.items ?? []).map((diseno) => (
                <option key={diseno.id} value={diseno.id}>
                  {diseno.codigo} · {diseno.nombre}
                </option>
              ))}
            </select>
          </label>

          {!editando && (
            <>
              <label className="block space-y-1 text-sm">
                <span className="font-medium">Archivo MP4 (recomendado 15-30 s, vertical)</span>
                <input
                  type="file"
                  required
                  disabled={ocupado}
                  accept="video/mp4"
                  onChange={seleccionarVideo}
                  className="block w-full text-sm"
                />
              </label>

              {previewVideo && (
                <div className="space-y-2">
                  <video
                    src={previewVideo}
                    controls
                    onLoadedMetadata={revisarMetadatosVideo}
                    className="max-h-80 w-full rounded-xl bg-black"
                  />
                  {avisoDuracion && (
                    <p className="rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800">
                      Aviso: {avisoDuracion}
                    </p>
                  )}
                </div>
              )}

              <label className="block space-y-1 text-sm">
                <span className="font-medium">Póster opcional (si lo omites, se genera desde el primer cuadro del video)</span>
                <input
                  type="file"
                  disabled={ocupado}
                  accept="image/jpeg,image/png,image/webp"
                  onChange={seleccionarPoster}
                  className="block w-full text-sm"
                />
              </label>
            </>
          )}

          {progreso && (
            <BarraProgreso porcentaje={progreso.porcentaje} etiqueta={progreso.etiqueta} />
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={ocupado}
              onClick={limpiarFormulario}
              className="min-h-11 rounded-xl border border-[var(--color-borde)] px-4 py-2 text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={ocupado}
              className="min-h-12 rounded-xl bg-[var(--color-primario)] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {ocupado ? 'Guardando...' : editando ? 'Guardar cambios' : 'Publicar video'}
            </button>
          </div>
        </form>
      )}

      <EstadoConsulta
        cargando={cargando}
        error={error}
        vacio={lista.length === 0}
        mensajeVacio="No hay videos registrados."
        onReintentar={recargar}
      >
        <div className="space-y-3">
          {lista.map((video, idx) => {
            const oculto = video.visible === false
            const poster = urlPublica(video.poster_url)
            return (
              <article
                key={video.id}
                className="flex flex-col gap-3 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex flex-1 items-center gap-3">
                  {poster ? (
                    <img
                      src={poster}
                      alt={video.titulo}
                      className="h-16 w-12 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-12 shrink-0 items-center justify-center rounded-lg bg-[var(--color-superficie)] text-xs font-bold">
                      MP4
                    </div>
                  )}

                  <div className="min-w-0">
                    <h2 className="truncate font-semibold">{video.titulo}</h2>
                    {video.disenos && (
                      <p className="text-xs text-[var(--color-texto-suave)]">
                        Diseño: {video.disenos.codigo} · {video.disenos.nombre}
                      </p>
                    )}
                    {oculto && (
                      <span className="mt-1 inline-block rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                        Oculto
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <BotonesOrden
                    esPrimero={idx === 0}
                    esUltimo={idx === lista.length - 1}
                    deshabilitado={ocupado}
                    onSubir={() => moverOrden(idx, -1)}
                    onBajar={() => moverOrden(idx, 1)}
                  />
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => alternarVisibilidad(video)}
                    className="min-h-10 rounded-xl border border-[var(--color-borde)] px-3 text-xs font-medium"
                  >
                    {oculto ? 'Mostrar' : 'Ocultar'}
                  </button>
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => abrirEdicion(video)}
                    className="min-h-10 rounded-xl border border-[var(--color-borde)] px-3 text-xs font-medium"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => setBorrarObjetivo(video)}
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

      <ConfirmarEliminacion
        abierto={Boolean(borrarObjetivo)}
        ocupado={ocupado}
        descripcion={`Se eliminará el video "${borrarObjetivo?.titulo}" junto con su archivo MP4 y póster del almacenamiento.`}
        onCancelar={() => setBorrarObjetivo(null)}
        onConfirmar={confirmarBorrado}
      />
    </section>
  )
}
