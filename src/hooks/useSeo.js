import { useEffect } from 'react'

function definirMeta(atributo, clave, contenido) {
  if (!contenido) return
  let etiqueta = document.querySelector(`meta[${atributo}="${clave}"]`)
  if (!etiqueta) {
    etiqueta = document.createElement('meta')
    etiqueta.setAttribute(atributo, clave)
    document.head.appendChild(etiqueta)
  }
  etiqueta.setAttribute('content', contenido)
}

/**
 * Actualiza título, descripción y etiquetas Open Graph de la página actual.
 */
export function useSeo({ titulo, descripcion, imagen, url } = {}) {
  useEffect(() => {
    const tituloCompleto = titulo ? `${titulo} | ACestampados` : 'ACestampados'
    document.title = tituloCompleto

    definirMeta('name', 'description', descripcion)
    definirMeta('property', 'og:title', tituloCompleto)
    definirMeta('property', 'og:description', descripcion)
    definirMeta('property', 'og:image', imagen)
    definirMeta('property', 'og:url', url || window.location.href)
  }, [titulo, descripcion, imagen, url])
}
