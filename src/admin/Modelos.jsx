import { useState } from 'react'
import { EstadoConsulta } from '../components/EstadoConsulta'
import {
  actualizarModelo,
  crearModelo,
  eliminarModelo,
  intercambiarOrdenModelo,
  listarModelos,
} from '../data/modelos'
import { useConsulta } from '../hooks/useConsulta'
import { useSeo } from '../hooks/useSeo'
import { mensajeErrorClaro } from '../lib/errores'
import { AvisoAccion } from './AvisoAccion'
import { BotonesOrden } from './BotonesOrden'
import { ConfirmarEliminacion } from './ConfirmarEliminacion'
import { ListaEtiquetas } from './ListaEtiquetas'

const FORM_INICIAL = {
  nombre: '',
  algodones: [],
  tallas: [],
  colores: [],
  acabados: [],
  con_anticipacion: false,
  activo: true,
}

/**
 * Gestión de modelos de prendas: listas editables, interruptores y orden.
 */
export default function Modelos() {
  const { datos: modelos, cargando, error, recargar } = useConsulta(
    () => listarModelos({ incluirInactivos: true }),
    [],
  )

  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState(null)
  const [form, setForm] = useState(FORM_INICIAL)
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState(null)
  const [borrarObjetivo, setBorrarObjetivo] = useState(null)

  useSeo({ titulo: 'Admin - Modelos' })

  const lista = modelos ?? []

  function abrirNuevo() {
    setEditando(null)
    setForm(FORM_INICIAL)
    setMostrarForm(true)
  }

  function abrirEdicion(modelo) {
    setEditando(modelo)
    setForm({
      nombre: modelo.nombre || '',
      algodones: modelo.algodones ?? [],
      tallas: modelo.tallas ?? [],
      colores: modelo.colores ?? [],
      acabados: modelo.acabados ?? [],
      con_anticipacion: Boolean(modelo.con_anticipacion),
      activo: modelo.activo !== false,
    })
    setMostrarForm(true)
  }

  async function manejarSubmit(evento) {
    evento.preventDefault()
    setOcupado(true)
    setAviso(null)
    try {
      if (editando) {
        await actualizarModelo(editando.id, form)
      } else {
        await crearModelo(form)
      }
      setMostrarForm(false)
      setEditando(null)
      setAviso({ tipo: 'ok', mensaje: 'Guardado' })
      recargar()
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setOcupado(false)
    }
  }

  async function alternarCampo(modelo, campo) {
    setOcupado(true)
    setAviso(null)
    try {
      const actual = campo === 'activo' ? modelo.activo !== false : Boolean(modelo[campo])
      await actualizarModelo(modelo.id, { [campo]: !actual })
      setAviso({ tipo: 'ok', mensaje: 'Guardado' })
      recargar()
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setOcupado(false)
    }
  }

  async function moverOrden(indice, direccion) {
    const destino = indice + direccion
    if (destino < 0 || destino >= lista.length) return
    setOcupado(true)
    try {
      await intercambiarOrdenModelo(lista[indice], lista[destino])
      setAviso({ tipo: 'ok', mensaje: 'Guardado' })
      recargar()
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setOcupado(false)
    }
  }

  async function confirmarBorrado() {
    if (!borrarObjetivo) return
    setOcupado(true)
    try {
      await eliminarModelo(borrarObjetivo.id)
      setBorrarObjetivo(null)
      setAviso({ tipo: 'ok', mensaje: 'Modelo eliminado' })
      recargar()
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setOcupado(false)
    }
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold">Modelos</h1>
        <button
          type="button"
          onClick={abrirNuevo}
          className="min-h-11 rounded-xl bg-[var(--color-acento)] px-4 py-2.5 text-sm font-semibold text-white"
        >
          + Nuevo modelo
        </button>
      </div>

      <AvisoAccion aviso={aviso} onCerrar={() => setAviso(null)} />

      {mostrarForm && (
        <form
          onSubmit={manejarSubmit}
          className="space-y-4 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-5"
        >
          <h2 className="text-base font-bold">
            {editando ? 'Editar modelo' : 'Nuevo modelo'}
          </h2>

          <label className="block space-y-1 text-sm">
            <span className="font-medium">Nombre del modelo</span>
            <input
              type="text"
              required
              disabled={ocupado}
              value={form.nombre}
              onChange={(e) => setForm((f) => ({ ...f, nombre: e.target.value }))}
              placeholder="Ej. Polo clásico unisex"
              className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
            />
          </label>

          <ListaEtiquetas
            etiqueta="Algodones"
            valores={form.algodones}
            placeholder="Ej. Jersey 20/1"
            onChange={(algodones) => setForm((f) => ({ ...f, algodones }))}
          />

          <ListaEtiquetas
            etiqueta="Tallas"
            valores={form.tallas}
            placeholder="Ej. S, M, L, XL"
            onChange={(tallas) => setForm((f) => ({ ...f, tallas }))}
          />

          <ListaEtiquetas
            etiqueta="Colores"
            valores={form.colores}
            placeholder="Ej. Negro, Blanco"
            onChange={(colores) => setForm((f) => ({ ...f, colores }))}
          />

          <ListaEtiquetas
            etiqueta="Acabados"
            valores={form.acabados}
            placeholder="Ej. DTF, Vinil textil"
            onChange={(acabados) => setForm((f) => ({ ...f, acabados }))}
          />

          <div className="flex flex-wrap gap-5 text-sm font-medium">
            <label className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={form.con_anticipacion}
                onChange={(e) =>
                  setForm((f) => ({ ...f, con_anticipacion: e.target.checked }))
                }
                className="h-5 w-5"
              />
              Con anticipación
            </label>
            <label className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={form.activo}
                onChange={(e) => setForm((f) => ({ ...f, activo: e.target.checked }))}
                className="h-5 w-5"
              />
              Activo
            </label>
          </div>

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={ocupado}
              onClick={() => setMostrarForm(false)}
              className="min-h-11 rounded-xl border border-[var(--color-borde)] px-4 py-2 text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={ocupado}
              className="min-h-12 rounded-xl bg-[var(--color-primario)] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {ocupado ? 'Guardando...' : 'Guardar modelo'}
            </button>
          </div>
        </form>
      )}

      <EstadoConsulta
        cargando={cargando}
        error={error}
        vacio={lista.length === 0}
        mensajeVacio="No hay modelos registrados."
        onReintentar={recargar}
      >
        <div className="space-y-3">
          {lista.map((modelo, idx) => {
            const activo = modelo.activo !== false
            return (
              <article
                key={modelo.id}
                className="flex flex-col gap-3 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-semibold">{modelo.nombre}</h2>
                    {!activo && (
                      <span className="rounded bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                        Inactivo
                      </span>
                    )}
                    {modelo.con_anticipacion && (
                      <span className="rounded bg-sky-100 px-2 py-0.5 text-xs text-sky-800">
                        Con anticipación
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--color-texto-suave)]">
                    Tallas: {(modelo.tallas ?? []).join(', ') || '—'} · Colores:{' '}
                    {(modelo.colores ?? []).join(', ') || '—'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <BotonesOrden
                    esPrimero={idx === 0}
                    esUltimo={idx === lista.length - 1}
                    deshabilitado={ocupado}
                    onSubir={() => moverOrden(idx, -1)}
                    onBajar={() => moverOrden(idx, 1)}
                  />
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => alternarCampo(modelo, 'con_anticipacion')}
                    className="min-h-10 rounded-xl border border-[var(--color-borde)] px-3 text-xs font-medium"
                  >
                    Anticipación
                  </button>
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => alternarCampo(modelo, 'activo')}
                    className="min-h-10 rounded-xl border border-[var(--color-borde)] px-3 text-xs font-medium"
                  >
                    {activo ? 'Desactivar' : 'Activar'}
                  </button>
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => abrirEdicion(modelo)}
                    className="min-h-10 rounded-xl border border-[var(--color-borde)] px-3 text-xs font-medium"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => setBorrarObjetivo(modelo)}
                    className="min-h-10 rounded-xl border border-red-200 px-3 text-xs font-medium text-red-700"
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </EstadoConsulta>

      <ConfirmarEliminacion
        abierto={Boolean(borrarObjetivo)}
        ocupado={ocupado}
        descripcion={`Se eliminará el modelo "${borrarObjetivo?.nombre}".`}
        onCancelar={() => setBorrarObjetivo(null)}
        onConfirmar={confirmarBorrado}
      />
    </section>
  )
}
