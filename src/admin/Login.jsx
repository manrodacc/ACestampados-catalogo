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
    <div className="admin-shell admin-login-shell flex min-h-screen items-center justify-center bg-[var(--admin-bg)] px-4 py-8">
      <form
        onSubmit={manejarEnvio}
        className="w-full max-w-md space-y-5 rounded-xl border border-[var(--admin-border)] bg-white p-6 shadow-sm sm:p-8"
      >
        <div className="space-y-3 border-b border-[var(--admin-border)] pb-5">
          <img src="/ac-estampados.jpeg" alt="AC Estampados" width="160" height="160" className="h-16 w-24 object-cover object-center" />
          <div><p className="text-xs font-semibold uppercase tracking-[.14em] text-[var(--admin-muted)]">Administración</p><h1 className="mt-1 text-2xl font-bold">Acceso al panel</h1></div>
          <p className="text-sm text-[var(--admin-muted)]">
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
          className="min-h-12 w-full rounded-lg bg-[var(--admin-ink)] py-3 text-sm font-semibold text-white transition hover:bg-[#28364a] disabled:opacity-50"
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
