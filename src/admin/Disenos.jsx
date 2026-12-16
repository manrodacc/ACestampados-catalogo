import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EstadoConsulta } from '../components/EstadoConsulta'
import { listarCategorias } from '../data/categorias'
import {
  actualizarDiseno,
  eliminarDiseno,
  listarDisenos,
  obtenerImagenPrincipalDiseno,
} from '../data/disenos'
import { useConsulta } from '../hooks/useConsulta'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useSeo } from '../hooks/useSeo'
import { mensajeErrorClaro } from '../lib/errores'
import { urlPublica } from '../lib/imagenes'
import { AvisoAccion } from './AvisoAccion'
import { ConfirmarEliminacion } from './ConfirmarEliminacion'
import { EditorDiseno } from './EditorDiseno'
import { SubidorDiseno } from './SubidorDiseno'

/**
 * Listado, filtros, toggles rápidos, subida múltiple y edición de diseños.
 */
export default function Disenos() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [categoriaId, setCategoriaId] = useState('')
  const [busqueda, setBusqueda] = useState('')
  const busquedaDebounced = useDebouncedValue(busqueda, 300)
  const [pagina, setPagina] = useState(1)
  const [mostrarSubidor, setMostrarSubidor] = useState(
    () => searchParams.get('nuevo') === '1',
  )
  const [editando, setEditando] = useState(null)
  const [borrarObjetivo, setBorrarObjetivo] = useState(null)
  const [ocupado, setOcupado] = useState(false)
  const [aviso, setAviso] = useState(null)

  const { datos: categorias } = useConsulta(
    () => listarCategorias({ incluirOcultas: true }),
    [],
  )
  const { datos, cargando, error, recargar } = useConsulta(
    () =>
      listarDisenos({
        categoriaId: categoriaId || null,
        busqueda: busquedaDebounced,
        pagina,
        porPagina: 20,
        incluirOcultos: true,
      }),
    [categoriaId, busquedaDebounced, pagina],
  )

  useSeo({ titulo: 'Admin - Diseños' })

  const items = datos?.items ?? []
  const totalPaginas = datos ? Math.max(1, Math.ceil(datos.total / datos.porPagina)) : 1

  function cerrarSubidor() {
    setMostrarSubidor(false)
    if (searchParams.has('nuevo')) {
      setSearchParams({}, { replace: true })
    }
  }

  async function alternarCampo(diseno, campo) {
    setOcupado(true)
    setAviso(null)
    try {
      const valorActual = campo === 'visible' ? diseno.visible !== false : Boolean(diseno[campo])
      await actualizarDiseno(diseno.id, { [campo]: !valorActual })
      setAviso({ tipo: 'ok', mensaje: 'Guardado' })
      recargar()
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setOcupado(false)
    }
  }

  async function confirmarEliminacion() {
    if (!borrarObjetivo) return
    setOcupado(true)
    setAviso(null)
    try {
      await eliminarDiseno(borrarObjetivo)
      setBorrarObjetivo(null)
      setAviso({ tipo: 'ok', mensaje: 'Diseño e imágenes eliminados' })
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
        <h1 className="text-xl font-bold">Diseños</h1>
        <button
          type="button"
          onClick={() => {
            setEditando(null)
            setMostrarSubidor((v) => !v)
          }}
          className="min-h-11 rounded-xl bg-[var(--color-acento)] px-4 py-2.5 text-sm font-semibold text-white"
        >
          {mostrarSubidor ? 'Cerrar subida' : '+ Subir diseño'}
        </button>
      </div>

      <AvisoAccion aviso={aviso} onCerrar={() => setAviso(null)} />

      {mostrarSubidor && (
        <SubidorDiseno
          categorias={categorias ?? []}
          onCancelar={cerrarSubidor}
          onCreado={() => {
            cerrarSubidor()
            setAviso({ tipo: 'ok', mensaje: 'Guardado' })
            recargar()
          }}
          onError={(mensaje) => setAviso({ tipo: 'error', mensaje })}
        />
      )}

      {editando && (
        <EditorDiseno
          key={editando.id}
          disenoInicial={editando}
          categorias={categorias ?? []}
          onCerrar={() => setEditando(null)}
          onGuardado={(mensaje) => {
            setAviso({ tipo: 'ok', mensaje })
            recargar()
          }}
          onError={(mensaje) => setAviso({ tipo: 'error', mensaje })}
        />
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <input
          type="search"
          value={busqueda}
          onChange={(e) => {
            setBusqueda(e.target.value)
            setPagina(1)
          }}
          placeholder="Buscar por nombre o código..."
          className="min-h-11 rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] px-3 py-2 text-base"
        />

        <select
          value={categoriaId}
          onChange={(e) => {
            setCategoriaId(e.target.value)
            setPagina(1)
          }}
          className="min-h-11 rounded-xl border border-[var(--color-borde)] bg-[var(--color-fondo)] px-3 py-2 text-base"
        >
          <option value="">Todas las categorías</option>
          {(categorias ?? []).map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.nombre} ({cat.prefijo})
            </option>
          ))}
        </select>
      </div>

      <EstadoConsulta
        cargando={cargando}
        error={error}
        vacio={items.length === 0}
        mensajeVacio="No hay diseños que coincidan con el filtro."
        onReintentar={recargar}
      >
        <div className="space-y-3">
          {items.map((diseno) => {
            const miniatura = urlPublica(
              obtenerImagenPrincipalDiseno(diseno, { miniatura: true }),
            )
            const oculto = diseno.visible === false

            return (
              <article
                key={diseno.id}
                className="flex flex-col gap-3 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex flex-1 items-center gap-3">
                  {miniatura ? (
                    <img
                      src={miniatura}
                      alt={diseno.nombre || diseno.codigo}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-[var(--color-superficie)] text-xs">
                      Sin foto
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="font-mono text-xs text-[var(--color-texto-suave)]">
                      {diseno.codigo}
                      {diseno.categorias?.nombre ? ` · ${diseno.categorias.nombre}` : ''}
                    </p>
                    <h2 className="truncate font-semibold">{diseno.nombre}</h2>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => alternarCampo(diseno, 'destacado')}
                    className={`min-h-10 rounded-xl px-3 text-xs font-semibold ${
                      diseno.destacado
                        ? 'bg-amber-500 text-white'
                        : 'border border-[var(--color-borde)]'
                    }`}
                  >
                    {diseno.destacado ? 'Destacado' : 'Destacar'}
                  </button>
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => alternarCampo(diseno, 'visible')}
                    className={`min-h-10 rounded-xl px-3 text-xs font-semibold ${
                      oculto
                        ? 'bg-slate-700 text-white'
                        : 'border border-[var(--color-borde)]'
                    }`}
                  >
                    {oculto ? 'Oculto' : 'Visible'}
                  </button>
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => {
                      setMostrarSubidor(false)
                      setEditando(diseno)
                    }}
                    className="min-h-10 rounded-xl border border-[var(--color-borde)] px-3 text-xs font-medium"
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => setBorrarObjetivo(diseno)}
                    className="min-h-10 rounded-xl border border-red-200 px-3 text-xs font-medium text-red-700"
                  >
                    Eliminar
                  </button>
                </div>
              </article>
            )
          })}
        </div>

        {totalPaginas > 1 && (
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              disabled={pagina <= 1}
              onClick={() => setPagina((p) => p - 1)}
              className="min-h-10 rounded-xl border border-[var(--color-borde)] px-4 text-sm disabled:opacity-40"
            >
              Anterior
            </button>
            <span className="text-sm text-[var(--color-texto-suave)]">
              {pagina} / {totalPaginas}
            </span>
            <button
              type="button"
              disabled={pagina >= totalPaginas}
              onClick={() => setPagina((p) => p + 1)}
              className="min-h-10 rounded-xl border border-[var(--color-borde)] px-4 text-sm disabled:opacity-40"
            >
              Siguiente
            </button>
          </div>
        )}
      </EstadoConsulta>

      <ConfirmarEliminacion
        abierto={Boolean(borrarObjetivo)}
        ocupado={ocupado}
        descripcion={`Se eliminará el diseño "${borrarObjetivo?.nombre}" (${borrarObjetivo?.codigo}) junto con todas sus imágenes en el almacenamiento.`}
        onCancelar={() => setBorrarObjetivo(null)}
        onConfirmar={confirmarEliminacion}
      />
    </section>
  )
}
