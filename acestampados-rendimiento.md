---
name: acestampados-rendimiento
description: Reglas para que la web de ACestampados cargue rápido (imágenes, videos, paginación, código, caché, límites de Supabase). Usar al construir listados, galerías y el feed de videos.
---

# ACestampados: rendimiento

## Meta
La página principal debe verse útil en unos 2 segundos con datos móviles. Revisar con Lighthouse en modo móvil antes de publicar; apuntar a LCP menor de 2.5 s y sin saltos de diseño.

## Imágenes
- Formato WebP; dos tamaños por diseño: miniatura (400 px) para cuadrículas y normal (1200 px) para el detalle.
- Las cuadrículas usan siempre la miniatura.
- `width` y `height` en cada imagen para reservar espacio y evitar saltos.
- `loading="lazy"` y `decoding="async"`, excepto la imagen principal visible al abrir (hero o primera del detalle), que carga de inmediato.
- Subir con `cacheControl` de un año y nombres únicos (uuid).
- Mientras carga, mostrar un fondo de color neutro del mismo tamaño.
- Hero de temporada: versión de celular distinta de la de computadora, y elegir con `<picture>` o `srcset`.

## Listados
- Paginar: 12 a 20 diseños por tanda con botón "Ver más" (o scroll infinito con `IntersectionObserver`).
- Pedir solo columnas necesarias; nunca `select *`.
- Traer las miniaturas en la misma consulta del listado, no una consulta por diseño.
- Índices ya definidos en la base (por categoría y fecha, destacados).
- Buscador con espera de 300 ms antes de consultar.

## Videos
- Formato mp4 H.264, vertical, hasta 720p, 15 a 30 segundos y menos de 15 MB.
- Póster (primer cuadro) siempre, para que se vea algo antes de reproducir.
- `preload="none"` salvo el video visible y el siguiente (`metadata`).
- Un solo video se reproduce a la vez; los demás se pausan al salir de pantalla (`IntersectionObserver`).
- `muted`, `playsInline`, `loop`; el sonido se activa con un toque.
- Mantener montados solo 3 videos (anterior, actual, siguiente).
- Si el consumo crece, mover los archivos a Cloudflare R2 y dejar en la base solo el enlace.

## Código
- Las páginas de `/admin` se cargan con `React.lazy`.
- Dividir el código por ruta; sin librerías pesadas para cosas simples.
- Pocas tipografías y pocos pesos; precargar solo la principal.
- Compresión de imágenes en el navegador del admin, nunca en la web pública.

## Caché y datos
- Categorías, modelos, ajustes y temporada: cargarlos una vez y guardarlos en memoria durante la sesión.
- Evitar volver a pedir al cambiar de página.
- Reintentar una vez ante error de red y mostrar mensaje claro si persiste.

## Límites de Supabase (plan gratis)
- 1 GB de archivos y 5 GB de transferencia al mes, más 5 GB en caché; base de 500 MB.
- El proyecto se pausa tras una semana sin actividad. Programar una visita automática semanal o pasar al plan Pro cuando haya ventas por la web.
- Revisar el consumo en el panel de Supabase una vez al mes.
- Los precios y límites cambian: confirmarlos en la página de precios oficial.

## Lista de revisión antes de publicar
1. Ninguna imagen del listado pesa más de unos 60 KB.
2. El hero pesa menos de 300 KB.
3. Probar con conexión lenta simulada.
4. El feed de videos solo reproduce uno a la vez.
5. El código del admin no se descarga en las páginas públicas.
