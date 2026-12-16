import { useState } from 'react'
import { Banner } from '../components/Banner'
import { EstadoConsulta } from '../components/EstadoConsulta'
import { ResumenWhatsApp } from '../components/ResumenWhatsApp'
import { obtenerAjustes } from '../data/ajustes'
import { listarModelos } from '../data/modelos'
import { useConsulta } from '../hooks/useConsulta'
import { useSeo } from '../hooks/useSeo'
import { MAX_TEXTO_LIBRE, mensajePorMayor } from '../lib/whatsapp'

/**
 * Cotización de pedidos al por mayor sin cálculo de precios en pantalla.
 */
export function PorMayor() {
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

  const [cantidad, setCantidad] = useState(20)
  const [modeloNombre, setModeloNombre] = useState('')
  const [motivo, setMotivo] = useState('')
  const [errores, setErrores] = useState({})
  const [mensajeListo, setMensajeListo] = useState('')

  useSeo({
    titulo: 'Por mayor',
    descripcion: ajustes?.texto_por_mayor || 'Cotiza pedidos al por mayor por WhatsApp.',
  })

  const listaModelos = modelos ?? []
  const modeloSeleccionado =
    listaModelos.find((m) => m.nombre === modeloNombre) || listaModelos[0]

  function manejarSubmit(evento) {
    evento.preventDefault()
    const faltantes = {}
    if (!cantidad || Number(cantidad) < 1) {
      faltantes.cantidad = 'Ingresa la cantidad aproximada de polos.'
    }
    if (!modeloSeleccionado?.nombre) {
      faltantes.modelo = 'Elige el modelo deseado.'
    }
    if (!motivo.trim()) {
      faltantes.motivo = 'Indícanos para qué es el pedido.'
    }

    if (Object.keys(faltantes).length > 0) {
      setErrores(faltantes)
      return
    }

    setErrores({})
    setMensajeListo(
      mensajePorMayor({
        cantidad,
        modelo: modeloSeleccionado.nombre,
        motivo,
      }),
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold">Pedidos al por mayor</h1>
        {ajustes?.texto_por_mayor && (
          <p className="whitespace-pre-line text-sm text-[var(--color-texto-suave)]">
            {ajustes.texto_por_mayor}
          </p>
        )}
      </div>

      {ajustes?.flyer_por_mayor && (
        <Banner
          imagenPath={ajustes.flyer_por_mayor}
          alt="Flyer de pedidos al por mayor"
        />
      )}

      <EstadoConsulta
        cargando={cargandoAjustes || cargandoModelos}
        error={errorAjustes || errorModelos}
        vacio={listaModelos.length === 0}
        mensajeVacio="Aún no hay modelos configurados para cotizar al por mayor."
        onReintentar={() => {
          recargarAjustes()
          recargarModelos()
        }}
      >
        <div className="space-y-4 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-superficie)] p-5">
          <form onSubmit={manejarSubmit} noValidate className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block space-y-1 text-sm">
                <span className="font-semibold">Cantidad</span>
                <input
                  type="number"
                  min={1}
                  value={cantidad}
                  onChange={(e) => {
                    setCantidad(Number(e.target.value) || 0)
                    setErrores((prev) => ({ ...prev, cantidad: '' }))
                    setMensajeListo('')
                  }}
                  className={`min-h-11 w-full rounded-xl border bg-[var(--color-fondo)] px-3 py-2 text-base ${
                    errores.cantidad ? 'border-red-500' : 'border-[var(--color-borde)]'
                  }`}
                />
                {errores.cantidad && (
                  <span className="block text-xs font-medium text-red-700">
                    {errores.cantidad}
                  </span>
                )}
              </label>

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
            </div>

            <label className="block space-y-1 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold">¿Para qué es el pedido?</span>
                <span className="text-xs text-[var(--color-texto-suave)]">
                  {motivo.length}/{MAX_TEXTO_LIBRE}
                </span>
              </div>
              <input
                type="text"
                maxLength={MAX_TEXTO_LIBRE}
                value={motivo}
                onChange={(e) => {
                  setMotivo(e.target.value)
                  setErrores((prev) => ({ ...prev, motivo: '' }))
                  setMensajeListo('')
                }}
                placeholder="Ej. Evento escolar, equipo deportivo, empresa..."
                className={`min-h-11 w-full rounded-xl border bg-[var(--color-fondo)] px-3 py-2 text-base ${
                  errores.motivo ? 'border-red-500' : 'border-[var(--color-borde)]'
                }`}
              />
              {errores.motivo && (
                <span className="block text-xs font-medium text-red-700">{errores.motivo}</span>
              )}
            </label>

            <button
              type="submit"
              className="min-h-12 w-full rounded-xl bg-[var(--color-primario)] py-3 text-sm font-semibold text-white"
            >
              Ver resumen para cotizar
            </button>
          </form>

          <ResumenWhatsApp telefono={ajustes?.whatsapp} mensaje={mensajeListo} />
        </div>
      </EstadoConsulta>
    </div>
  )
}
