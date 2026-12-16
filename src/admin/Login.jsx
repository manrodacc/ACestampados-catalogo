import { useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useSeo } from '../hooks/useSeo'
import { useSesion } from '../hooks/useSesion'
import { mensajeErrorClaro } from '../lib/errores'

/**
 * Inicio de sesión para administradores (sin registro público ni recuperación abierta).
 */
export default function Login() {
  const { usuario, esAdmin, cargando, error: errorSesion, iniciarSesion } = useSesion()
  const ubicacion = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)

  useSeo({ titulo: 'Acceso Admin' })

  const destino = ubicacion.state?.desde || '/admin'

  if (!cargando && usuario && esAdmin) {
    return <Navigate to={destino} replace />
  }

  async function manejarEnvio(evento) {
    evento.preventDefault()
    setEnviando(true)
    setError(null)
    try {
      await iniciarSesion({ email: email.trim(), password })
    } catch (err) {
      setError(mensajeErrorClaro(err, 'No se pudo iniciar sesión.'))
    } finally {
      setEnviando(false)
    }
  }

  const mensajeError = error || errorSesion

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-superficie)] px-4">
      <form
        onSubmit={manejarEnvio}
        className="w-full max-w-sm space-y-4 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-6 shadow-sm"
      >
        <div className="space-y-1">
          <h1 className="text-xl font-bold">Panel ACestampados</h1>
          <p className="text-xs text-[var(--color-texto-suave)]">
            Acceso exclusivo para administradores autorizados.
          </p>
        </div>

        {mensajeError && (
          <p className="rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">
            Error: {mensajeError}
          </p>
        )}

        <label className="block space-y-1 text-sm">
          <span className="font-medium">Correo electrónico</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2.5 text-base"
          />
        </label>

        <label className="block space-y-1 text-sm">
          <span className="font-medium">Contraseña</span>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2.5 text-base"
          />
        </label>

        <button
          type="submit"
          disabled={enviando}
          className="min-h-12 w-full rounded-xl bg-[var(--color-primario)] py-3 text-base font-semibold text-white disabled:opacity-50"
        >
          {enviando ? 'Ingresando...' : 'Ingresar'}
        </button>

        <p className="text-center text-xs text-[var(--color-texto-suave)]">
          Si necesitas restablecer tu clave, solicítalo desde Supabase.
        </p>
      </form>
    </div>
  )
}
