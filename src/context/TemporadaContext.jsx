import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { TemporadaContext } from './contextos'
import { useSesion } from '../hooks/useSesion'

const MAPA_VARIABLES_COLOR = {
  color_primario: ['--color-primario', '--marca'],
  color_acento: ['--color-acento', '--acento'],
}

function aplicarColoresTemporada(temporada) {
  if (!temporada) return
  const raiz = document.documentElement
  const fuente = { ...temporada, ...(temporada.colores || {}) }

  for (const [clave, variablesCss] of Object.entries(MAPA_VARIABLES_COLOR)) {
    if (fuente[clave]) {
      for (const variableCss of variablesCss) raiz.style.setProperty(variableCss, fuente[clave])
    }
  }
}

async function obtenerEstadoTemporada(slugPreview) {
  const [{ obtenerTemporadaActual, obtenerTemporadaPorSlug }, { listarPromociones }] = await Promise.all([
    import('../data/temporadas'),
    import('../data/promociones'),
  ])
  const actual = slugPreview ? await obtenerTemporadaPorSlug(slugPreview) : await obtenerTemporadaActual()
  if (slugPreview && !actual) throw new Error('No se encontró esa temporada.')
  aplicarColoresTemporada(actual)
  const promociones = await listarPromociones(actual?.id)
  return { temporada: actual, promociones }
}

/**
 * Carga la temporada activa al inicio, aplica sus variables CSS y expone promociones.
 */
export function TemporadaProvider({ children }) {
  const location = useLocation()
  const { esAdmin } = useSesion()
  const slugPreview = new URLSearchParams(location.search).get('preview')
  const previewPermitido = esAdmin ? slugPreview : null
  const [estado, setEstado] = useState({
    temporada: null,
    promociones: [],
    cargando: true,
    error: null,
  })
  const [version, setVersion] = useState(0)

  useEffect(() => {
    let activo = true

    Promise.resolve()
      .then(() => {
        if (activo) {
          setEstado((prev) => ({ ...prev, cargando: true, error: null }))
        }
        return obtenerEstadoTemporada(previewPermitido)
      })
      .then(({ temporada, promociones }) => {
        if (activo) {
          setEstado({ temporada, promociones, cargando: false, error: null, vistaPrevia: Boolean(previewPermitido) })
        }
      })
      .catch((err) => {
        if (activo) {
          setEstado({
            temporada: null,
            promociones: [],
            cargando: false,
            error: err instanceof Error ? err.message : 'No se pudo cargar la temporada actual.',
          })
          document.documentElement.style.removeProperty('--marca')
          document.documentElement.style.removeProperty('--acento')
          document.documentElement.style.removeProperty('--color-primario')
          document.documentElement.style.removeProperty('--color-acento')
        }
      })

    return () => {
      activo = false
    }
  }, [version, previewPermitido])

  const recargar = useCallback(() => {
    setVersion((v) => v + 1)
  }, [])

  return (
    <TemporadaContext.Provider value={{ ...estado, recargar }}>
      {children}
    </TemporadaContext.Provider>
  )
}
