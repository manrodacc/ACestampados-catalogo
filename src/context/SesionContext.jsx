import { useCallback, useEffect, useState } from 'react'
import { mensajeErrorClaro } from '../lib/errores'
import { SesionContext } from './contextos'

/**
 * Proveedor de sesión de administrador. Si el usuario no figura en admins, cierra la sesión.
 */
export function SesionProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [esAdmin, setEsAdmin] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  const sincronizarSesion = useCallback(async (sesion) => {
    const user = sesion?.user ?? null

    if (!user) {
      setUsuario(null)
      setEsAdmin(false)
      setCargando(false)
      return
    }

    try {
      const { verificarEsAdmin, cerrarSesion: cerrarSesionData } = await import('../data/sesion')
      const admin = await verificarEsAdmin(user.id)
      if (!admin) {
        await cerrarSesionData()
        setUsuario(null)
        setEsAdmin(false)
        setError('Sin permiso')
        return
      }

      setUsuario(user)
      setEsAdmin(true)
      setError(null)
    } catch (err) {
      setUsuario(null)
      setEsAdmin(false)
      setError(mensajeErrorClaro(err, 'No se pudo verificar el acceso.'))
    } finally {
      setCargando(false)
    }
  }, [])

  useEffect(() => {
    let activo = true
    let desuscribir = () => {}

    import('../data/sesion')
      .then(async (servicio) => {
        if (!activo) return
        const sesion = await servicio.obtenerSesionActual()
        if (activo) await sincronizarSesion(sesion)
        if (activo) {
          desuscribir = servicio.suscribirCambioSesion((nuevaSesion) => {
            if (activo) sincronizarSesion(nuevaSesion)
          })
        }
      })
      .catch((err) => {
        if (!activo) return
        setError(mensajeErrorClaro(err, 'No se pudo recuperar la sesión.'))
        setCargando(false)
      })

    return () => {
      activo = false
      desuscribir()
    }
  }, [sincronizarSesion])

  const iniciarSesion = useCallback(async (credenciales) => {
    setError(null)
    const { iniciarSesion: iniciarSesionData, verificarEsAdmin, cerrarSesion: cerrarSesionData } = await import('../data/sesion')
    const data = await iniciarSesionData(credenciales)
    const user = data?.user

    const admin = await verificarEsAdmin(user?.id)
    if (!admin) {
      await cerrarSesionData()
      setUsuario(null)
      setEsAdmin(false)
      setError('Sin permiso')
      throw new Error('Sin permiso')
    }

    setUsuario(user)
    setEsAdmin(true)
    return data
  }, [])

  const cerrarSesion = useCallback(async () => {
    setError(null)
    const { cerrarSesion: cerrarSesionData } = await import('../data/sesion')
    await cerrarSesionData()
    setUsuario(null)
    setEsAdmin(false)
  }, [])

  return (
    <SesionContext.Provider
      value={{ usuario, esAdmin, cargando, error, iniciarSesion, cerrarSesion }}
    >
      {children}
    </SesionContext.Provider>
  )
}
