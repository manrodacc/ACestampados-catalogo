import { useState } from 'react'
import { Link } from 'react-router-dom'
import { EstadoConsulta } from '../components/EstadoConsulta'
import { ResumenWhatsApp } from '../components/ResumenWhatsApp'
import { obtenerAjustes } from '../data/ajustes'
import { listarModelos } from '../data/modelos'
import { useConsulta } from '../hooks/useConsulta'
import { useSeo } from '../hooks/useSeo'
import {
  MAX_CANTIDAD_MINORISTA,
  MAX_TEXTO_LIBRE,
  mensajeDisenoPropio,
} from '../lib/whatsapp'

/**
 * Formulario para pedir polos con diseño propio (la imagen se adjunta por WhatsApp).
 */
export function MiDiseno() {
  const {
    datos: ajustes,
    cargando: cargandoAjustes,
    error: errorAjustes,
    recargar: recargarAjustes,
  } = useConsulta(obtenerAjustes, [])
  const {
    datos: modelos,
    cargando: cargandoModelos,
    error: errorModelos,
    recargar: recargarModelos,
  } = useConsulta(listarModelos, [])

  const [idea, setIdea] = useState('')
  const [modeloNombre, setModeloNombre] = useState('')
  const [cantidad, setCantidad] = useState(1)
  const [errores, setErrores] = useState({})
  const [mensajeListo, setMensajeListo] = useState('')

  useSeo({
    titulo: 'Mi diseño',
    descripcion: ajustes?.texto_mi_diseno || 'Envíanos tu idea o imagen por WhatsApp.',
  })

  const listaModelos = modelos ?? []
  const modeloSeleccionado =
    listaModelos.find((m) => m.nombre === modeloNombre) || listaModelos[0]

  function ajustarCantidad(delta) {
    const siguiente = Math.min(
      MAX_CANTIDAD_MINORISTA,
      Math.max(1, Number(cantidad || 1) + delta),
    )
    setCantidad(siguiente)
    setErrores((prev) => ({ ...prev, cantidad: '' }))
    setMensajeListo('')
  }

  function manejarSubmit(evento) {
    evento.preventDefault()
    const faltantes = {}
    if (!idea.trim()) faltantes.idea = 'Describe la idea o diseño que quieres estampar.'
    if (!modeloSeleccionado?.nombre) faltantes.modelo = 'Elige un modelo de polo.'
    if (!cantidad || cantidad < 1 || cantidad > MAX_CANTIDAD_MINORISTA) {
      faltantes.cantidad = `Ingresa una cantidad entre 1 y ${MAX_CANTIDAD_MINORISTA}.`
    }

    if (Object.keys(faltantes).length > 0) {
      setErrores(faltantes)
      return
    }

    setErrores({})
    setMensajeListo(
      mensajeDisenoPropio({
        idea,
        modelo: modeloSeleccionado.nombre,
        cantidad,
      }),
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Tengo mi propio diseño</h1>
        {ajustes?.texto_mi_diseno && (
          <p className="whitespace-pre-line text-sm text-[var(--color-texto-suave)]">
            {ajustes.texto_mi_diseno}
          </p>
        )}
        <p className="rounded-xl border border-[var(--color-borde)] bg-[var(--color-superficie)] p-3 text-xs text-[var(--color-texto-suave)]">
          La imagen no se sube a la web: la adjuntas directamente en el chat de WhatsApp.
        </p>
      </div>

      <EstadoConsulta
        cargando={cargandoAjustes || cargandoModelos}
        error={errorAjustes || errorModelos}
        vacio={listaModelos.length === 0}
        mensajeVacio="Aún no hay modelos configurados para recibir pedidos."
        onReintentar={() => {
          recargarAjustes()
          recargarModelos()
        }}
      >
        <div className="space-y-4 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-superficie)] p-5">
          <form onSubmit={manejarSubmit} noValidate className="space-y-4">
            <label className="block space-y-1 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold">Describe tu idea</span>
                <span className="text-xs text-[var(--color-texto-suave)]">
                  {idea.length}/{MAX_TEXTO_LIBRE}
                </span>
              </div>
              <textarea
                rows={3}
                maxLength={MAX_TEXTO_LIBRE}
                value={idea}
                onChange={(e) => {
                  setIdea(e.target.value)
                  setErrores((prev) => ({ ...prev, idea: '' }))
                  setMensajeListo('')
                }}
                placeholder="Ej. Foto familiar, logo de mi negocio, frase en la espalda..."
                className={`w-full rounded-xl border bg-[var(--color-fondo)] px-3 py-2 text-base ${
                  errores.idea ? 'border-red-500' : 'border-[var(--color-borde)]'
                }`}
              />
              {errores.idea && (
                <span className="block text-xs font-medium text-red-700">{errores.idea}</span>
              )}
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-sm">
                <span className="font-semibold">Modelo</span>
                <select
                  value={modeloSeleccionado?.nombre || ''}
                  onChange={(e) => {
                    setModeloNombre(e.target.value)
                    setErrores((prev) => ({ ...prev, modelo: '' }))
                    setMensajeListo('')
                  }}
                  className={`min-h-11 w-full rounded-xl border bg-[var(--color-fondo)] px-3 py-2 text-base ${
                    errores.modelo ? 'border-red-500' : 'border-[var(--color-borde)]'
                  }`}
                >
                  {listaModelos.map((m) => (
                    <option key={m.id} value={m.nombre}>
                      {m.nombre}
                    </option>
                  ))}
                </select>
                {errores.modelo && (
                  <span className="block text-xs font-medium text-red-700">
                    {errores.modelo}
                  </span>
                )}
              </label>

              <div className="space-y-1 text-sm">
                <span className="block font-semibold">Cantidad</span>
                <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-1">
                  <button
                    type="button"
                    aria-label="Restar cantidad"
                    disabled={cantidad <= 1}
                    onClick={() => ajustarCantidad(-1)}
                    className="min-h-10 min-w-10 rounded-lg bg-[var(--color-superficie)] text-lg font-bold disabled:opacity-40"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={MAX_CANTIDAD_MINORISTA}
                    value={cantidad}
                    onChange={(e) => {
                      const n = Number(e.target.value)
                      setCantidad(
                        Number.isFinite(n)
                          ? Math.min(MAX_CANTIDAD_MINORISTA, Math.max(1, n))
                          : 1,
                      )
                      setErrores((prev) => ({ ...prev, cantidad: '' }))
                      setMensajeListo('')
                    }}
                    className="w-14 text-center text-base font-bold"
                  />
                  <button
                    type="button"
                    aria-label="Sumar cantidad"
                    disabled={cantidad >= MAX_CANTIDAD_MINORISTA}
                    onClick={() => ajustarCantidad(1)}
                    className="min-h-10 min-w-10 rounded-lg bg-[var(--color-superficie)] text-lg font-bold disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
                {errores.cantidad && (
                  <span className="block text-xs font-medium text-red-700">
                    {errores.cantidad}
                  </span>
                )}
              </div>
            </div>

            {cantidad >= 20 && (
              <p className="rounded-xl bg-sky-50 p-3 text-xs text-sky-900">
                ¿Pides 20 o más polos?{' '}
                <Link to="/por-mayor" className="font-semibold underline">
                  Cotiza en Por mayor
                </Link>
                .
              </p>
            )}

            {modeloSeleccionado?.con_anticipacion && (
              <p className="rounded-xl bg-amber-50 p-3 text-xs font-medium text-amber-800">
                Se pide con anticipación, consulta el tiempo de entrega.
              </p>
            )}

            <button
              type="submit"
              className="min-h-12 w-full rounded-xl bg-[var(--color-primario)] py-3 text-sm font-semibold text-white"
            >
              Ver resumen para WhatsApp
            </button>
          </form>

          <ResumenWhatsApp telefono={ajustes?.whatsapp} mensaje={mensajeListo} />
        </div>
      </EstadoConsulta>
    </div>
  )
}
