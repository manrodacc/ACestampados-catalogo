import { useState } from 'react'
import {
  actualizarDiseno,
  agregarImagenesDiseno,
  eliminarImagenDiseno,
  guardarOrdenImagenesDiseno,
  obtenerDiseno,
  ordenarImagenesDiseno,
  siguienteCodigoCategoria,
} from '../data/disenos'
import { mensajeErrorClaro } from '../lib/errores'
import { urlPublica, validarArchivoImagen } from '../lib/imagenes'
import { BarraProgreso } from './BarraProgreso'
import { BotonesOrden } from './BotonesOrden'
import { ConfirmarEliminacion } from './ConfirmarEliminacion'

/**
 * Editor de un diseño existente: categoría, nombre, orden y principal de imágenes.
 */
export function EditorDiseno({
  disenoInicial,
  categorias = [],
  onCerrar,
  onGuardado,
  onError,
}) {
  const [diseno, setDiseno] = useState(disenoInicial)
  const [nombre, setNombre] = useState(disenoInicial.nombre || '')
  const [categoriaId, setCategoriaId] = useState(disenoInicial.categoria_id || '')
  const [recalcularCodigo, setRecalcularCodigo] = useState(false)
  const [imagenes, setImagenes] = useState(() => ordenarImagenesDiseno(disenoInicial))
  const [guardando, setGuardando] = useState(false)
  const [progreso, setProgreso] = useState(null)
  const [imagenBorrar, setImagenBorrar] = useState(null)

  const cambioCategoria = categoriaId && categoriaId !== diseno.categoria_id

  async function guardarDatos(evento) {
    evento.preventDefault()
    setGuardando(true)
    try {
      let nuevoCodigo = diseno.codigo
      if (cambioCategoria && recalcularCodigo) {
        const cat = categorias.find((c) => c.id === categoriaId)
        if (cat?.prefijo) {
          nuevoCodigo = await siguienteCodigoCategoria(cat.prefijo)
        }
      }

      const actualizado = await actualizarDiseno(diseno.id, {
        nombre: nombre.trim(),
        categoria_id: categoriaId,
        codigo: nuevoCodigo,
      })

      if (imagenes.length > 0) {
        await guardarOrdenImagenesDiseno(imagenes)
      }

      setDiseno(actualizado)
      onGuardado('Guardado')
    } catch (err) {
      onError(mensajeErrorClaro(err))
    } finally {
      setGuardando(false)
    }
  }

  function moverImagen(indice, direccion) {
    const destino = indice + direccion
    if (destino < 0 || destino >= imagenes.length) return
    const copia = [...imagenes]
    const [item] = copia.splice(indice, 1)
    copia.splice(destino, 0, item)
    setImagenes(copia)
  }

  function marcarPrincipal(idImagen) {
    setImagenes((prev) =>
      prev.map((img) => ({
        ...img,
        es_principal: img.id === idImagen,
      })),
    )
  }

  async function subirMasImagenes(evento) {
    const archivos = Array.from(evento.target.files || [])
    evento.target.value = ''
    if (archivos.length === 0) return

    for (const archivo of archivos) {
      const err = validarArchivoImagen(archivo)
      if (err) {
        onError(err)
        return
      }
    }

    setGuardando(true)
    setProgreso({ porcentaje: 10, etiqueta: 'Subiendo imágenes...' })
    try {
      await agregarImagenesDiseno(diseno, archivos, (porcentaje, etiqueta) =>
        setProgreso({ porcentaje, etiqueta }),
      )
      const refrescado = await obtenerDiseno(diseno.codigo)
      if (refrescado) {
        setDiseno(refrescado)
        setImagenes(ordenarImagenesDiseno(refrescado))
      }
      onGuardado('Imágenes agregadas')
    } catch (err) {
      onError(mensajeErrorClaro(err))
    } finally {
      setGuardando(false)
      setProgreso(null)
    }
  }

  async function confirmarEliminarImagen() {
    if (!imagenBorrar) return
    setGuardando(true)
    try {
      await eliminarImagenDiseno(imagenBorrar)
      const restantes = imagenes.filter((img) => img.id !== imagenBorrar.id)
      if (restantes.length > 0 && !restantes.some((img) => img.es_principal)) {
        restantes[0] = { ...restantes[0], es_principal: true }
        await guardarOrdenImagenesDiseno(restantes)
      }
      setImagenes(restantes)
      setImagenBorrar(null)
      onGuardado('Imagen eliminada')
    } catch (err) {
      onError(mensajeErrorClaro(err))
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold">
          Editar diseño ({diseno.codigo})
        </h2>
        <button
          type="button"
          onClick={onCerrar}
          className="rounded-lg border border-[var(--color-borde)] px-3 py-1.5 text-xs"
        >
          Cerrar
        </button>
      </div>

      <form onSubmit={guardarDatos} className="space-y-4">
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Nombre</span>
          <input
            type="text"
            required
            disabled={guardando}
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
          />
        </label>

        <label className="block space-y-1 text-sm">
          <span className="font-medium">Categoría</span>
          <select
            disabled={guardando}
            value={categoriaId}
            onChange={(e) => setCategoriaId(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] px-3 py-2 text-base"
          >
            {categorias.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.nombre} ({cat.prefijo})
              </option>
            ))}
          </select>
        </label>

        {cambioCategoria && (
          <label className="flex min-h-10 items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={recalcularCodigo}
              onChange={(e) => setRecalcularCodigo(e.target.checked)}
              className="h-5 w-5"
            />
            Recalcular código según la nueva categoría (si no, conserva {diseno.codigo})
          </label>
        )}

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-medium">Imágenes del diseño</span>
            <label className="cursor-pointer rounded-xl border border-[var(--color-borde)] px-3 py-2 text-xs font-semibold">
              + Añadir imágenes
              <input
                type="file"
                multiple
                disabled={guardando}
                accept="image/jpeg,image/png,image/webp"
                onChange={subirMasImagenes}
                className="hidden"
              />
            </label>
          </div>

          {progreso && (
            <BarraProgreso porcentaje={progreso.porcentaje} etiqueta={progreso.etiqueta} />
          )}

          <div className="space-y-2">
            {imagenes.map((img, idx) => (
              <div
                key={img.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--color-borde)] p-2.5"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={urlPublica(img.miniatura_ruta || img.ruta)}
                    alt=""
                    className="h-14 w-14 rounded-lg object-cover"
                  />
                  <button
                    type="button"
                    disabled={guardando}
                    onClick={() => marcarPrincipal(img.id)}
                    className={`min-h-10 rounded-xl px-3 text-xs font-semibold ${
                      img.es_principal
                        ? 'bg-[var(--color-acento)] text-white'
                        : 'border border-[var(--color-borde)]'
                    }`}
                  >
                    {img.es_principal ? 'Principal' : 'Hacer principal'}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <BotonesOrden
                    esPrimero={idx === 0}
                    esUltimo={idx === imagenes.length - 1}
                    deshabilitado={guardando}
                    onSubir={() => moverImagen(idx, -1)}
                    onBajar={() => moverImagen(idx, 1)}
                  />
                  <button
                    type="button"
                    disabled={guardando}
                    onClick={() => setImagenBorrar(img)}
                    className="min-h-10 rounded-xl border border-red-200 px-3 text-xs font-medium text-red-700"
                  >
                    Quitar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={guardando}
          className="min-h-12 w-full rounded-xl bg-[var(--color-primario)] py-3 text-sm font-semibold text-white disabled:opacity-50"
        >
          {guardando ? 'Guardando...' : 'Guardar cambios'}
        </button>
      </form>

      <ConfirmarEliminacion
        abierto={Boolean(imagenBorrar)}
        ocupado={guardando}
        descripcion="Se eliminará esta imagen de la base de datos y del almacenamiento."
        onCancelar={() => setImagenBorrar(null)}
        onConfirmar={confirmarEliminarImagen}
      />
    </div>
  )
}
