import { useState } from 'react'

/**
 * Editor de listas de etiquetas (agregar y quitar elementos con un toque).
 */
export function ListaEtiquetas({ etiqueta, valores = [], placeholder, onChange }) {
  const [entrada, setEntrada] = useState('')

  function agregar() {
    const limpio = entrada.trim()
    if (!limpio) return
    if (!valores.includes(limpio)) {
      onChange([...valores, limpio])
    }
    setEntrada('')
  }

  function quitar(indice) {
    onChange(valores.filter((_, idx) => idx !== indice))
  }

  function manejarTecla(evento) {
    if (evento.key === 'Enter') {
      evento.preventDefault()
      agregar()
    }
  }

  return (
    <div className="space-y-2">
      <span className="block text-sm font-medium">{etiqueta}</span>

      <div className="flex gap-2">
        <input
          type="text"
          value={entrada}
          placeholder={placeholder}
          onChange={(e) => setEntrada(e.target.value)}
          onKeyDown={manejarTecla}
          className="min-h-11 flex-1 rounded-xl border border-[var(--color-borde)] px-3 py-2 text-base"
        />
        <button
          type="button"
          onClick={agregar}
          className="min-h-11 shrink-0 rounded-xl bg-[var(--color-primario)] px-4 py-2 text-sm font-semibold text-white"
        >
          Agregar
        </button>
      </div>

      {valores.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {valores.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-borde)] bg-[var(--color-superficie)] px-3 py-1.5 text-xs font-medium"
            >
              <span>{item}</span>
              <button
                type="button"
                aria-label={`Quitar ${item}`}
                onClick={() => quitar(idx)}
                className="rounded-full px-1 text-red-600 hover:bg-red-50"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
