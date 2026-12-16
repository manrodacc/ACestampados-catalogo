import { BotonWhatsApp } from './BotonWhatsApp'

/**
 * Muestra la vista previa del mensaje multi-línea y el botón para abrir WhatsApp.
 */
export function ResumenWhatsApp({ telefono, mensaje, etiqueta = 'Enviar por WhatsApp' }) {
  if (!mensaje) return null

  return (
    <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900">
        Resumen para WhatsApp
      </p>
      <p className="whitespace-pre-line rounded-xl bg-white p-3 text-sm text-[var(--color-texto)]">
        {mensaje}
      </p>
      <BotonWhatsApp
        telefono={telefono}
        mensaje={mensaje}
        etiqueta={etiqueta}
        className="w-full py-3.5 text-base"
      />
      {!telefono && (
        <p className="text-xs text-amber-800">
          El número de WhatsApp aún no está configurado en Ajustes.
        </p>
      )}
    </div>
  )
}
