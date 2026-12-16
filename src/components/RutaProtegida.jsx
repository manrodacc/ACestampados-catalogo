import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSesion } from '../hooks/useSesion'
import { Cargando } from './Cargando'

/**
 * Redirige a /admin/login recordando la ruta actual si la sesión expiró o no es admin.
 */
export function RutaProtegida() {
  const { usuario, esAdmin, cargando } = useSesion()
  const ubicacion = useLocation()

  if (cargando) {
    return <Cargando mensaje="Verificando acceso..." />
  }

  if (!usuario || !esAdmin) {
    const desde = `${ubicacion.pathname}${ubicacion.search}`
    return <Navigate to="/admin/login" replace state={{ desde }} />
  }

  return <Outlet />
}
