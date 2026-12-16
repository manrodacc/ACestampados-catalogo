import { useState } from 'react'
import { EstadoConsulta } from '../components/EstadoConsulta'
import { guardarAjustes, obtenerAjustes } from '../data/ajustes'
import { useConsulta } from '../hooks/useConsulta'
import { useSeo } from '../hooks/useSeo'
import { mensajeErrorClaro } from '../lib/errores'
import { enlaceWhatsApp } from '../lib/whatsapp'
import { AvisoAccion } from './AvisoAccion'

const CAMPOS_INICIALES = {
  nombre_marca: '',
  whatsapp: '',
  precio_desde: '',
  instagram: '',
  tiktok: '',
  facebook: '',
  guia_tallas: '',
  entregas_envios: '',
  direccion: '',
  horario: '',
  texto_contacto: '',
  texto_pie: '',
  texto_mi_diseno: '',
  texto_por_mayor: '',
}

function FormularioAjustes({ iniciales, onGuardado }) {
  const [form, setForm] = useState({
    ...CAMPOS_INICIALES,
    ...Object.fromEntries(
      Object.keys(CAMPOS_INICIALES).map((k) => [k, iniciales?.[k] ?? '']),
    ),
  })
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState(null)

  const whatsappLimpio = form.whatsapp.replace(/\D/g, '')
  const whatsappValido = !whatsappLimpio || /^[1-9]\d{7,14}$/.test(whatsappLimpio)
  const enlacePrueba = whatsappValido
    ? enlaceWhatsApp(whatsappLimpio, 'Prueba de WhatsApp desde ACestampados')
    : ''

  function actualizar(clave, valor) {
    setForm((prev) => ({ ...prev, [clave]: valor }))
  }

  async function manejarSubmit(evento) {
    evento.preventDefault()
    setGuardando(true)
    setAviso(null)
    try {
      await guardarAjustes(
        {
          ...form,
          whatsapp: whatsappLimpio,
        },
        iniciales?.id || null,
      )
      setAviso({ tipo: 'ok', mensaje: 'Guardado' })
      onGuardado()
    } catch (err) {
      setAviso({ tipo: 'error', mensaje: mensajeErrorClaro(err) })
    } finally {
      setGuardando(false)
    }
  }

  return (
    <form
      onSubmit={manejarSubmit}
      className="space-y-4 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-5"
    >
      <AvisoAccion aviso={aviso} onCerrar={() => setAviso(null)} />

      <div className="space-y-1">
        <label className="block text-sm font-medium" htmlFor="whatsapp-input">
          WhatsApp (solo dígitos con código de país, ej. 519XXXXXXXX)
        </label>
        <div className="flex gap-2">
          <input
            id="whatsapp-input"
            type="tel"
            inputMode="numeric"
            value={form.whatsapp}
            onChange={(e) => actualizar('whatsapp', e.target.value.replace(/\D/g, ''))}
            placeholder="51987654321"
            className="min-h-11 flex-1 rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
          />
          {enlacePrueba && (
            <a
              href={enlacePrueba}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-11 items-center rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white"
            >
              Probar
            </a>
          )}
        </div>
        {!whatsappValido && (
          <p className="text-xs text-red-700">
            Ingresa entre 8 y 15 dígitos iniciando con el código de país.
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Precio &quot;desde&quot;</span>
          <input
            type="text"
            value={form.precio_desde}
            onChange={(e) => actualizar('precio_desde', e.target.value)}
            placeholder="Ej. S/ 35"
            className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
          />
        </label>

        <label className="block space-y-1 text-sm">
          <span className="font-medium">Nombre de marca</span>
          <input
            type="text"
            value={form.nombre_marca}
            onChange={(e) => actualizar('nombre_marca', e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Instagram</span>
          <input
            type="text"
            value={form.instagram}
            onChange={(e) => actualizar('instagram', e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium">TikTok</span>
          <input
            type="text"
            value={form.tiktok}
            onChange={(e) => actualizar('tiktok', e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Facebook</span>
          <input
            type="text"
            value={form.facebook}
            onChange={(e) => actualizar('facebook', e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
          />
        </label>
      </div>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Guía de tallas</span>
        <textarea
          rows={3}
          value={form.guia_tallas}
          onChange={(e) => actualizar('guia_tallas', e.target.value)}
          className="w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
        />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Entregas y envíos</span>
        <textarea
          rows={3}
          value={form.entregas_envios}
          onChange={(e) => actualizar('entregas_envios', e.target.value)}
          className="w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Dirección</span>
          <input
            type="text"
            value={form.direccion}
            onChange={(e) => actualizar('direccion', e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Horario</span>
          <input
            type="text"
            value={form.horario}
            onChange={(e) => actualizar('horario', e.target.value)}
            className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
          />
        </label>
      </div>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Texto de contacto</span>
        <textarea
          rows={2}
          value={form.texto_contacto}
          onChange={(e) => actualizar('texto_contacto', e.target.value)}
          className="w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
        />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Texto &quot;Mi diseño&quot;</span>
        <textarea
          rows={2}
          value={form.texto_mi_diseno}
          onChange={(e) => actualizar('texto_mi_diseno', e.target.value)}
          className="w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
        />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Texto &quot;Por mayor&quot;</span>
        <textarea
          rows={2}
          value={form.texto_por_mayor}
          onChange={(e) => actualizar('texto_por_mayor', e.target.value)}
          className="w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
        />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Texto de pie de página</span>
        <input
          type="text"
          value={form.texto_pie}
          onChange={(e) => actualizar('texto_pie', e.target.value)}
          className="min-h-11 w-full rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
        />
      </label>

      <button
        type="submit"
        disabled={guardando || !whatsappValido}
        className="min-h-12 w-full rounded-xl bg-[var(--color-primario)] py-3 text-base font-semibold text-white disabled:opacity-50"
      >
        {guardando ? 'Guardando...' : 'Guardar ajustes'}
      </button>
    </form>
  )
}

/**
 * Pantalla de ajustes generales en /admin/ajustes.
 */
export default function Ajustes() {
  const { datos: ajustes, cargando, error, recargar } = useConsulta(obtenerAjustes, [])
  useSeo({ titulo: 'Admin - Ajustes' })

  return (
    <section className="space-y-4">
      <h1 className="text-xl font-bold">Ajustes</h1>

      <EstadoConsulta
        cargando={cargando}
        error={error}
        vacio={false}
        onReintentar={recargar}
      >
        <FormularioAjustes
          key={ajustes?.id ?? 'nuevo'}
          iniciales={ajustes}
          onGuardado={recargar}
        />
      </EstadoConsulta>
    </section>
  )
}
