import { useCallback, useEffect, useRef, useState } from 'react'

function esErrorDeRed(error) {
  const mensaje = String(error?.message || error || '').toLowerCase()
  return error instanceof TypeError || /failed to fetch|network|timeout|timed out|fetch failed|conexi[oó]n/.test(mensaje)
}

async function consultarConReintento(consulta) {
  try {
    return await consulta()
  } catch (error) {
    if (!esErrorDeRed(error)) throw error
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    return consulta()
  }
}

/**
 * Ejecuta una consulta de src/data/ manejando estados de carga, error y recarga.
 */
export function useConsulta(consultaFn, dependencias = []) {
  const [estado, setEstado] = useState({
    datos: null,
    cargando: true,
    error: null,
  })
  const [version, setVersion] = useState(0)
  const consultaRef = useRef(consultaFn)

  useEffect(() => {
    consultaRef.current = consultaFn
  })

  const claveDeps = JSON.stringify(dependencias)

  useEffect(() => {
    let activo = true

    Promise.resolve()
      .then(() => {
        if (activo) {
          setEstado((prev) => ({ ...prev, cargando: true, error: null }))
        }
        return consultarConReintento(consultaRef.current)
      })
      .then((datos) => {
        if (activo) {
          setEstado({ datos, cargando: false, error: null })
        }
      })
      .catch((err) => {
        if (activo) {
          setEstado({
            datos: null,
            cargando: false,
            error: err instanceof Error ? err.message : 'Ocurrió un error al cargar los datos.',
          })
        }
      })

    return () => {
      activo = false
    }
  }, [claveDeps, version])

  const recargar = useCallback(() => {
    setVersion((v) => v + 1)
  }, [])

  return { ...estado, recargar }
}
