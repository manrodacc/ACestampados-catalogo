import { useState } from 'react'
import { Link } from 'react-router-dom'
import { MAX_CANTIDAD_MINORISTA, mensajePedidoDiseno } from '../lib/whatsapp'
import { ResumenWhatsApp } from './ResumenWhatsApp'

const EXPLICACIONES_ALGODON = {
  delgado: 'Ligero y fresco, ideal para el día a día.',
  grueso: 'Más cuerpo, suave al tacto y mayor duración.',
}

function explicarAlgodon(nombre, modelo) {
  const personalizado = modelo?.descripciones_algodon?.[nombre]
  if (personalizado) return personalizado
  const clave = String(nombre || '').toLowerCase()
  for (const [patron, texto] of Object.entries(EXPLICACIONES_ALGODON)) {
    if (clave.includes(patron)) return texto
  }
  return ''
}

function esModeloClasico(modelo) {
  return Boolean(modelo?.destacado) || /cl[aá]sico/i.test(String(modelo?.nombre || ''))
}

function crearPoloParaModelo(modelo) {
  const algodones = modelo?.algodones ?? []
  const tallas = modelo?.tallas ?? []
  const colores = modelo?.colores ?? []

  return {
    modelo: modelo?.nombre || '',
    algodon: algodones.length === 1 ? algodones[0] : '',
    talla: tallas.length === 1 ? tallas[0] : '',
    color: colores.length === 1 ? colores[0] : '',
    acabado: 'Normal',
    cantidad: 1,
  }
}

function SelectorPedido({ titulo, valor, abierto, error, alAlternar, children }) {
  return (
    <section className={`overflow-hidden border bg-white ${error ? 'border-red-500' : 'border-[var(--line)]'}`}>
      <button type="button" aria-expanded={abierto} onClick={alAlternar} className="flex min-h-12 w-full items-center justify-between gap-3 px-3.5 py-3 text-left">
        <span className="min-w-0"><span className="block text-xs font-semibold text-[var(--muted)]">{titulo}</span><span className="mt-0.5 block truncate text-sm font-semibold text-[var(--ink)]">{valor || 'Seleccionar'}</span></span>
        <svg aria-hidden="true" viewBox="0 0 20 20" className={`h-5 w-5 shrink-0 transition-transform ${abierto ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="1.8"><path d="m4 7 6 6 6-6" /></svg>
      </button>
      {abierto && <div className="border-t border-[var(--line)] p-3">{children}</div>}
      {error && !abierto && <p className="px-3.5 pb-3 text-xs font-medium text-red-700">{error}</p>}
    </section>
  )
}

/**
 * Formulario "Quiero este diseño" con botones por opción, −/+ de cantidad y multi-polo.
 */
export function FormularioPedidoDiseno({ codigo, nombreDiseno, modelos = [], telefono }) {
  const modeloInicial = modelos.find(esModeloClasico) || modelos[0]
  const [modeloId, setModeloId] = useState(modeloInicial?.id || '')
  const modeloActivo = modelos.find((m) => m.id === modeloId) || modeloInicial

  const [actual, setActual] = useState(() => crearPoloParaModelo(modeloInicial))
  const [polosAgregados, setPolosAgregados] = useState([])
  const [erroresCampo, setErroresCampo] = useState({})
  const [mensajeListo, setMensajeListo] = useState('')
  const [selectorAbierto, setSelectorAbierto] = useState(null)

  if (modelos.length === 0) {
    return (
      <p className="rounded-xl border border-[var(--color-borde)] bg-[var(--color-superficie)] p-4 text-sm text-[var(--color-texto-suave)]">
        Aún no hay modelos configurados para pedir este diseño.
      </p>
    )
  }

  function cambiarModelo(modelo) {
    setModeloId(modelo.id)
    setActual(crearPoloParaModelo(modelo))
    setErroresCampo({})
    setMensajeListo('')
    setSelectorAbierto(null)
  }

  function actualizarCampo(campo, valor) {
    setActual((prev) => ({ ...prev, [campo]: valor }))
    setErroresCampo((prev) => ({ ...prev, [campo]: '' }))
    setMensajeListo('')
    setSelectorAbierto(null)
  }

  function ajustarCantidad(delta) {
    const siguiente = Math.min(
      MAX_CANTIDAD_MINORISTA,
      Math.max(1, Number(actual.cantidad || 1) + delta),
    )
    actualizarCampo('cantidad', siguiente)
  }

  function validarPolo(polo, modelo) {
    const faltantes = {}
    if (!polo.modelo) faltantes.modelo = 'Elige un modelo.'
    if (modelo?.algodones?.length > 0 && !polo.algodon) {
      faltantes.algodon = 'Elige el tipo de algodón.'
    }
    if (modelo?.tallas?.length > 0 && !polo.talla) {
      faltantes.talla = 'Elige una talla.'
    }
    if (modelo?.colores?.length > 0 && !polo.color) {
      faltantes.color = 'Elige un color.'
    }
    const cant = Number(polo.cantidad)
    if (!cant || cant < 1 || cant > MAX_CANTIDAD_MINORISTA) {
      faltantes.cantidad = `La cantidad debe estar entre 1 y ${MAX_CANTIDAD_MINORISTA}.`
    }
    return faltantes
  }

  function agregarOtroPolo() {
    const faltantes = validarPolo(actual, modeloActivo)
    if (Object.keys(faltantes).length > 0) {
      setErroresCampo(faltantes)
      setSelectorAbierto(Object.keys(faltantes)[0])
      return
    }
    setErroresCampo({})
    setMensajeListo('')
    setPolosAgregados((prev) => [...prev, { ...actual }])
  }

  function quitarPolo(indice) {
    setPolosAgregados((prev) => prev.filter((_, idx) => idx !== indice))
    setMensajeListo('')
  }

  function generarResumen(evento) {
    evento.preventDefault()
    let listaFinal = [...polosAgregados]

    if (listaFinal.length === 0) {
      const faltantes = validarPolo(actual, modeloActivo)
      if (Object.keys(faltantes).length > 0) {
        setErroresCampo(faltantes)
        setSelectorAbierto(Object.keys(faltantes)[0])
        return
      }
      listaFinal = [{ ...actual }]
    }

    setErroresCampo({})
    setMensajeListo(
      mensajePedidoDiseno({ codigo, nombre: nombreDiseno }, listaFinal),
    )
  }

  const algodones = modeloActivo?.algodones ?? []
  const tallas = modeloActivo?.tallas ?? []
  const colores = modeloActivo?.colores ?? []
  const acabados = modeloActivo?.acabados ?? []
  const cantidadTotal =
    polosAgregados.reduce((acc, p) => acc + Number(p.cantidad || 0), 0) +
    (polosAgregados.length === 0 ? Number(actual.cantidad || 0) : 0)

  return (
    <div className="space-y-4 border border-[var(--line)] bg-[var(--photo)] p-3 sm:p-4">
      <form onSubmit={generarResumen} className="space-y-5" noValidate>
        <div className="space-y-2">
          <SelectorPedido titulo="1. Modelo" valor={modeloActivo?.nombre} abierto={selectorAbierto === 'modelo'} error={erroresCampo.modelo} alAlternar={() => setSelectorAbierto((actualSelector) => actualSelector === 'modelo' ? null : 'modelo')}>
            <div className="grid gap-2 sm:grid-cols-2">
            {modelos.map((modelo) => {
              const activo = modelo.id === modeloActivo?.id
              const clasico = esModeloClasico(modelo)
              return (
                <button
                  key={modelo.id}
                  type="button"
                  onClick={() => cambiarModelo(modelo)}
                  className={`flex min-h-12 items-center justify-between gap-2 border px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                    activo
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-white'
                      : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)]'
                  }`}
                >
                  <span>{modelo.nombre}</span>
                  {clasico && (
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold ${
                        activo
                          ? 'bg-white/20 text-white'
                          : 'bg-[var(--photo)] text-[var(--muted)]'
                      }`}
                    >
                      El más pedido
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          </SelectorPedido>
          {modeloActivo?.con_anticipacion && (
            <p className="border-l-2 border-[var(--accent)] bg-white p-3 text-xs font-medium text-[var(--ink)]">
              Se pide con anticipación, consulta el tiempo de entrega.
            </p>
          )}
        </div>

        {algodones.length > 0 && (
          <SelectorPedido titulo="2. Tipo de algodón" valor={actual.algodon} abierto={selectorAbierto === 'algodon'} error={erroresCampo.algodon} alAlternar={() => setSelectorAbierto((actualSelector) => actualSelector === 'algodon' ? null : 'algodon')}>
            <div className="grid gap-2 sm:grid-cols-2">
              {algodones.map((item) => {
                const seleccionado = actual.algodon === item
                const explicacion = explicarAlgodon(item, modeloActivo)
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => actualizarCampo('algodon', item)}
                    className={`min-h-12 border p-3 text-left transition ${
                      seleccionado
                        ? 'border-[var(--ink)] bg-[var(--ink)] text-white'
                        : 'border-[var(--line)] bg-[var(--bg)]'
                    }`}
                  >
                    <p className="text-sm font-semibold">{item}</p>
                    {explicacion && (
                      <p
                        className={`mt-0.5 text-xs ${
                          seleccionado ? 'text-white/85' : 'text-[var(--muted)]'
                        }`}
                      >
                        {explicacion}
                      </p>
                    )}
                  </button>
                )
              })}
            </div>
          </SelectorPedido>
        )}

        {tallas.length > 0 && (
          <SelectorPedido titulo="3. Talla" valor={actual.talla ? `Talla ${actual.talla}` : ''} abierto={selectorAbierto === 'talla'} error={erroresCampo.talla} alAlternar={() => setSelectorAbierto((actualSelector) => actualSelector === 'talla' ? null : 'talla')}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">Elige tu talla</span>
              <Link
                to="/contacto#guia-tallas"
                className="text-xs font-medium text-[var(--accent)] underline"
              >
                Ver guía de tallas
              </Link>
            </div>
            <div className="flex flex-wrap gap-2">
              {tallas.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => actualizarCampo('talla', item)}
                  className={`min-h-11 min-w-12 border px-3.5 text-sm font-semibold ${
                    actual.talla === item
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-white'
                      : 'border-[var(--line)] bg-[var(--bg)]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </SelectorPedido>
        )}

        {colores.length > 0 && (
          <SelectorPedido titulo="4. Color" valor={actual.color} abierto={selectorAbierto === 'color'} error={erroresCampo.color} alAlternar={() => setSelectorAbierto((actualSelector) => actualSelector === 'color' ? null : 'color')}>
            <div className="flex flex-wrap gap-2">
              {colores.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => actualizarCampo('color', item)}
                  className={`min-h-11 border px-3.5 text-sm font-medium ${
                    actual.color === item
                      ? 'border-[var(--ink)] bg-[var(--ink)] text-white'
                      : 'border-[var(--line)] bg-[var(--bg)]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </SelectorPedido>
        )}

        {acabados.length > 0 && (
          <SelectorPedido titulo="Acabado" valor={actual.acabado} abierto={selectorAbierto === 'acabado'} alAlternar={() => setSelectorAbierto((actualSelector) => actualSelector === 'acabado' ? null : 'acabado')}>
            <div className="flex flex-wrap gap-2">
              {['Normal', ...acabados.filter((a) => a.toLowerCase() !== 'normal')].map(
                (item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => actualizarCampo('acabado', item)}
                    className={`min-h-11 border px-3.5 text-sm font-medium ${
                      actual.acabado === item
                        ? 'border-[var(--ink)] bg-[var(--ink)] text-white'
                        : 'border-[var(--line)] bg-[var(--bg)]'
                    }`}
                  >
                    {item}
                  </button>
                ),
              )}
            </div>
          </SelectorPedido>
        )}

        <div className="space-y-2">
          <span className="block text-sm font-semibold">5. Cantidad</span>
          <div className="inline-flex items-center gap-2 rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-1">
            <button
              type="button"
              aria-label="Restar cantidad"
              disabled={actual.cantidad <= 1}
              onClick={() => ajustarCantidad(-1)}
              className="min-h-10 min-w-10 rounded-lg bg-[var(--color-superficie)] text-lg font-bold disabled:opacity-40"
            >
              −
            </button>
            <input
              type="number"
              min={1}
              max={MAX_CANTIDAD_MINORISTA}
              value={actual.cantidad}
              onChange={(e) => {
                const n = Number(e.target.value)
                actualizarCampo(
                  'cantidad',
                  Number.isFinite(n)
                    ? Math.min(MAX_CANTIDAD_MINORISTA, Math.max(1, n))
                    : 1,
                )
              }}
              className="w-14 text-center text-base font-bold"
            />
            <button
              type="button"
              aria-label="Sumar cantidad"
              disabled={actual.cantidad >= MAX_CANTIDAD_MINORISTA}
              onClick={() => ajustarCantidad(1)}
              className="min-h-10 min-w-10 rounded-lg bg-[var(--color-superficie)] text-lg font-bold disabled:opacity-40"
            >
              +
            </button>
          </div>

          {erroresCampo.cantidad && (
            <p className="text-xs font-medium text-red-700">{erroresCampo.cantidad}</p>
          )}

          {cantidadTotal >= 20 && (
            <p className="rounded-xl bg-sky-50 p-3 text-xs text-sky-900">
              ¿Pides 20 o más polos?{' '}
              <Link to="/por-mayor" className="font-semibold underline">
                Cotiza en Por mayor
              </Link>
              .
            </p>
          )}
        </div>

        {polosAgregados.length > 0 && (
          <div className="space-y-2 rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-3">
            <p className="text-xs font-semibold text-[var(--color-texto-suave)]">
              Polos en este pedido ({polosAgregados.length})
            </p>
            <ul className="space-y-1.5 text-xs">
              {polosAgregados.map((item, idx) => (
                <li key={idx} className="flex items-center justify-between gap-2">
                  <span>
                    {idx + 1}) {item.modelo}
                    {item.algodon ? `, ${item.algodon}` : ''}
                    {item.talla ? `, talla ${item.talla}` : ''}
                    {item.color ? `, ${item.color}` : ''} (x{item.cantidad})
                  </span>
                  <button
                    type="button"
                    onClick={() => quitarPolo(idx)}
                    className="text-red-600"
                  >
                    Quitar
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <button
            type="button"
            onClick={agregarOtroPolo}
            className="min-h-11 flex-1 rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] px-4 py-2 text-sm font-semibold"
          >
            + Agregar otro polo
          </button>
          <button
            type="submit"
            className="min-h-12 flex-1 rounded-xl bg-[var(--color-primario)] px-4 py-2.5 text-sm font-semibold text-white"
          >
            Ver resumen del pedido
          </button>
        </div>
      </form>

      <ResumenWhatsApp telefono={telefono} mensaje={mensajeListo} />
    </div>
  )
}
