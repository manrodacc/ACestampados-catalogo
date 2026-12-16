import { useEffect, useState } from 'react'
import {
  crearDisenoConImagenes,
  siguienteCodigoCategoria,
} from '../data/disenos'
import { mensajeErrorClaro } from '../lib/errores'
import { validarArchivoImagen } from '../lib/imagenes'
import { BarraProgreso } from './BarraProgreso'

/**
 * Formulario de subida múltiple de imágenes para crear un diseño con código automático.
 */
export function SubidorDiseno({ categorias = [], onCancelar, onCreado, onError }) {
  const [categoriaId, setCategoriaId] = useState(categorias[0]?.id || '')
  const [nombre, setNombre] = useState('')
  const [codigo, setCodigo] = useState('')
  const [codigoEditado, setCodigoEditado] = useState(false)
  const [destacado, setDestacado] = useState(false)
  const [visible, setVisible] = useState(true)
  const [previews, setPreviews] = useState([])
  const [progreso, setProgreso] = useState(null)
  const [guardando, setGuardando] = useState(false)

  const categoriaSeleccionada = categorias.find((c) => c.id === categoriaId)

  useEffect(() => {
    let activo = true
    if (!categoriaSeleccionada?.prefijo || codigoEditado) return undefined

    siguienteCodigoCategoria(categoriaSeleccionada.prefijo)
      .then((sugerido) => {
        if (activo) setCodigo(sugerido)
      })
      .catch(() => {})

    return () => {
      activo = false
    }
  }, [categoriaSeleccionada?.prefijo, codigoEditado])

  useEffect(() => {
    return () => {
      for (const item of previews) {
        URL.revokeObjectURL(item.url)
      }
    }
  }, [previews])

  function manejarArchivos(evento) {
    const seleccionados = Array.from(evento.target.files || [])
    if (seleccionados.length === 0) return

    const validos = []
    for (const archivo of seleccionados) {
      const err = validarArchivoImagen(archivo)
      if (err) {
        onError(err)
        continue
      }
      validos.push({
        archivo,
        url: URL.createObjectURL(archivo),
      })
    }

    if (validos.length > 0) {
      setPreviews((prev) => [...prev, ...validos])
    }
    evento.target.value = ''
  }

  function quitarPreview(indice) {
    setPreviews((prev) => {
      const eliminado = prev[indice]
      if (eliminado) URL.revokeObjectURL(eliminado.url)
      return prev.filter((_, idx) => idx !== indice)
    })
  }

  async function manejarSubmit(evento) {
    evento.preventDefault()
    if (previews.length === 0) {
      onError('Selecciona al menos una imagen para el diseño.')
      return
    }

    setGuardando(true)
    setProgreso({ porcentaje: 5, etiqueta: 'Preparando imágenes...' })
    try {
      await crearDisenoConImagenes({
        nombre,
        categoriaId,
        prefijo: categoriaSeleccionada?.prefijo,
        codigo,
        archivos: previews.map((p) => p.archivo),
        destacado,
        visible,
        onProgreso: (porcentaje, etiqueta) => setProgreso({ porcentaje, etiqueta }),
      })
      onCreado()
    } catch (err) {
      onError(mensajeErrorClaro(err))
    } finally {
      setGuardando(false)
      setProgreso(null)
    }
  }

  return (
    <form
      onSubmit={manejarSubmit}
      className="space-y-4 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-5"
    >
      <h2 className="text-base font-bold">Subir nuevo diseño</h2>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Categoría</span>
        <select
          required
          disabled={guardando}
          value={categoriaId}
          onChange={(e) => {
            setCategoriaId(e.target.value)
            setCodigoEditado(false)
          }}
          className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] px-3 py-2 text-base"
        >
          <option value="">Selecciona una categoría</option>
          {categorias.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nombre} ({cat.prefijo})
            </option>
          ))}
        </select>
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Nombre del diseño</span>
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
          <span className="font-medium">Código (editable)</span>
          <input
            type="text"
            required
            disabled={guardando}
            value={codigo}
            onChange={(e) => {
              setCodigoEditado(true)
              setCodigo(e.target.value.toUpperCase())
            }}
            placeholder="PAR-001"
            className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 font-mono text-base uppercase"
          />
        </label>
      </div>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">
          Imágenes (varias a la vez, JPEG/PNG/WebP menores a 10 MB)
        </span>
        <input
          type="file"
          multiple
          disabled={guardando}
          accept="image/jpeg,image/png,image/webp"
          onChange={manejarArchivos}
          className="block w-full text-sm"
        />
      </label>

      {previews.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {previews.map((item, idx) => (
            <div
              key={item.url}
              className="relative overflow-hidden rounded-xl border border-[var(--color-borde)]"
            >
              <img src={item.url} alt="" className="aspect-square w-full object-cover" />
              {idx === 0 && (
                <span className="absolute left-1 top-1 rounded bg-black/70 px-1.5 py-0.5 text-[10px] text-white">
                  Principal
                </span>
              )}
              <button
                type="button"
                disabled={guardando}
                onClick={() => quitarPreview(idx)}
                className="absolute right-1 top-1 rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex min-h-10 items-center gap-2">
          <input
            type="checkbox"
            disabled={guardando}
            checked={destacado}
            onChange={(e) => setDestacado(e.target.checked)}
            className="h-5 w-5"
          />
          Destacado
        </label>
        <label className="flex min-h-10 items-center gap-2">
          <input
            type="checkbox"
            disabled={guardando}
            checked={visible}
            onChange={(e) => setVisible(e.target.checked)}
            className="h-5 w-5"
          />
          Visible
        </label>
      </div>

      {progreso && (
        <BarraProgreso porcentaje={progreso.porcentaje} etiqueta={progreso.etiqueta} />
      )}

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          disabled={guardando}
          onClick={onCancelar}
          className="min-h-11 rounded-xl border border-[var(--color-borde)] px-4 py-2 text-sm font-medium"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={guardando}
          className="min-h-12 rounded-xl bg-[var(--color-primario)] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {guardando ? 'Subiendo diseño...' : 'Confirmar y subir'}
        </button>
      </div>
    </form>
  )
}
