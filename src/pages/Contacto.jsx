import { BotonWhatsApp } from '../components/BotonWhatsApp'
import { EstadoConsulta } from '../components/EstadoConsulta'
import { obtenerAjustes } from '../data/ajustes'
import { useConsulta } from '../hooks/useConsulta'
import { useSeo } from '../hooks/useSeo'

const REDES_SOPORTADAS = [
  { clave: 'instagram', etiqueta: 'Instagram', base: 'https://instagram.com/' },
  { clave: 'tiktok', etiqueta: 'TikTok', base: 'https://tiktok.com/@' },
  { clave: 'facebook', etiqueta: 'Facebook', base: 'https://facebook.com/' },
]

function normalizarEnlaceRed(valor, base) {
  const texto = String(valor || '').trim()
  if (!texto) return ''
  if (texto.startsWith('http://') || texto.startsWith('https://')) return texto
  return `${base}${texto.replace(/^@/, '')}`
}

/**
 * Página de contacto: WhatsApp, redes sociales, guía de tallas, entregas y envíos.
 */
export function Contacto() {
  const { datos: ajustes, cargando, error, recargar } = useConsulta(obtenerAjustes, [])

  useSeo({
    titulo: 'Contacto',
    descripcion:
      ajustes?.texto_contacto || 'WhatsApp, redes, guía de tallas, entregas y envíos.',
  })

  const redes = REDES_SOPORTADAS.map((red) => ({
    ...red,
    href: normalizarEnlaceRed(ajustes?.[red.clave], red.base),
    valor: ajustes?.[red.clave],
  })).filter((red) => red.href)

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">Contacto</h1>

      <EstadoConsulta
        cargando={cargando}
        error={error}
        vacio={!ajustes}
        mensajeVacio="La información de contacto estará disponible pronto."
        onReintentar={recargar}
      >
        {ajustes && (
          <div className="space-y-5">
            <section className="space-y-4 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-superficie)] p-5">
              {ajustes.texto_contacto && (
                <p className="whitespace-pre-line text-sm">{ajustes.texto_contacto}</p>
              )}
              {ajustes.direccion && (
                <p className="text-sm text-[var(--color-texto-suave)]">
                  Dirección: {ajustes.direccion}
                </p>
              )}
              {ajustes.horario && (
                <p className="text-sm text-[var(--color-texto-suave)]">
                  Horario: {ajustes.horario}
                </p>
              )}

              <div className="flex flex-wrap gap-3">
                <BotonWhatsApp
                  telefono={ajustes.whatsapp}
                  mensaje="Hola ACestampados, tengo una consulta."
                  etiqueta="Escribir por WhatsApp"
                />
                {redes.map((red) => (
                  <a
                    key={red.clave}
                    href={red.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center rounded-lg border border-[var(--color-borde)] bg-[var(--color-fondo)] px-4 text-sm font-medium hover:border-[var(--color-acento)]"
                  >
                    {red.etiqueta}
                  </a>
                ))}
              </div>
            </section>

            {ajustes.guia_tallas && (
              <section
                id="guia-tallas"
                className="space-y-2 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-5"
              >
                <h2 className="text-lg font-bold">Guía de tallas</h2>
                <p className="whitespace-pre-line text-sm text-[var(--color-texto-suave)]">
                  {ajustes.guia_tallas}
                </p>
              </section>
            )}

            {ajustes.entregas_envios && (
              <section className="space-y-2 rounded-2xl border border-[var(--color-borde)] bg-[var(--color-fondo)] p-5">
                <h2 className="text-lg font-bold">Tiempos de entrega y envíos</h2>
                <p className="whitespace-pre-line text-sm text-[var(--color-texto-suave)]">
                  {ajustes.entregas_envios}
                </p>
              </section>
            )}
          </div>
        )}
      </EstadoConsulta>
    </div>
  )
}
