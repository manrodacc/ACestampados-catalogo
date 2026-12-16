import { enlaceWhatsApp } from '../lib/whatsapp'

/**
 * Botón de contacto directo por WhatsApp alimentado desde la base de datos.
 */
export function BotonWhatsApp({
  telefono,
  mensaje = '',
  etiqueta = 'Consultar por WhatsApp',
  className = '',
}) {
  const href = enlaceWhatsApp(telefono, mensaje)

  if (!href) {
    return null
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 ${className}`}
    >
      <span>{etiqueta}</span>
    </a>
  )
}
