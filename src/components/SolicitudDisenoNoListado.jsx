import { useState } from 'react'
import { MAX_TEXTO_LIBRE, mensajeDisenoNoListado } from '../lib/whatsapp'
import { ResumenWhatsApp } from './ResumenWhatsApp'

/**
 * Formulario corto para pedir un diseño que el cliente no encuentra en el catálogo.
 */
export function SolicitudDisenoNoListado({ telefono }) {
  const [idea, setIdea] = useState('')
  const [mensajeListo, setMensajeListo] = useState('')
  const [error, setError] = useState('')

  function manejarSubmit(evento) {
    evento.preventDefault()
    if (!idea.trim()) {
      setError('Cuéntanos qué diseño estás buscando.')
      return
    }
    setError('')
    setMensajeListo(mensajeDisenoNoListado(idea))
  }

  return (
    <div className="space-y-4 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-superficie)] p-5">
      <form onSubmit={manejarSubmit} noValidate className="space-y-3">
        <label className="block space-y-1 text-sm">
          <div className="flex items-center justify-between">
            <span className="font-semibold">¿Qué diseño estás buscando?</span>
            <span className="text-xs text-[var(--color-texto-suave)]">
              {idea.length}/{MAX_TEXTO_LIBRE}
            </span>
          </div>
          <input
            type="text"
            maxLength={MAX_TEXTO_LIBRE}
            value={idea}
            onChange={(e) => {
              setIdea(e.target.value)
              setError('')
              setMensajeListo('')
            }}
            placeholder="Ej. Anime, cumpleaños, nombre personalizado..."
            className={`min-h-11 w-full rounded-xl border bg-[var(--color-fondo)] px-3 py-2 text-base ${
              error ? 'border-red-500' : 'border-[var(--color-borde)]'
            }`}
          />
        </label>

        {error && <p className="text-xs font-medium text-red-700">{error}</p>}

        <button
          type="submit"
          className="min-h-11 w-full rounded-xl bg-[var(--color-primario)] px-4 py-2.5 text-sm font-semibold text-white"
        >
          Ver resumen para WhatsApp
        </button>
      </form>

      <ResumenWhatsApp telefono={telefono} mensaje={mensajeListo} />
    </div>
  )
}
