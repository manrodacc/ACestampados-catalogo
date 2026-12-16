---
name: acestampados-temporadas
description: Sistema de temporadas, banners y flyers de ACestampados, para cambiar la web por campañas (Navidad, Día de la Madre, etc.) sin tocar código.
---

# ACestampados: temporadas, banners y flyers

## Objetivo
Que ustedes cambien desde el admin lo que se ve según la campaña, con fechas programadas, sin programar ni volver a publicar la web.

## Qué cambia con una temporada
| Elemento | Dónde se guarda |
|---|---|
| Colores de marca de la temporada | `temporadas.color_primario`, `color_acento` |
| Banner principal (hero) con imagen para computadora y celular, título, subtítulo y enlace | `promociones` tipo `hero` |
| Flyers (galería de promos en el inicio) | `promociones` tipo `flyer` |
| Barra superior con mensaje (ej. "Envíos gratis por Navidad") | `temporadas.mensaje_barra` o `promociones` tipo `barra` |
| Categorías de temporada destacadas | `categorias.temporada_id` |

Lo que no cambia con la temporada: el catálogo, los modelos, los precios y el menú.

## Cómo se decide la temporada activa
La función `temporada_actual()` de la base de datos, en este orden:
1. La marcada como **forzada** (interruptor manual "activar ahora").
2. La que cubre **la fecha de hoy** (hora de Lima), con inicio y fin.
3. La marcada **por defecto** (diseño normal, fuera de campañas).

Siempre debe existir una temporada por defecto, para que la web nunca quede sin banner.

## En la web
1. Al iniciar, `TemporadaContext` pide la temporada y sus promociones visibles, ordenadas.
2. Aplica los colores como variables CSS (`--marca`, `--acento`) en `document.documentElement`.
3. Tailwind usa esas variables, así que cambiar de temporada no toca ninguna clase. Ejemplo: `@theme { --color-marca: var(--marca); --color-acento: var(--acento); }`.
4. Si falla la carga, usa los colores y el banner de respaldo del código.
5. Inicio: barra superior, banner, categorías de temporada destacadas, flyers y diseños nuevos.
6. Categorías con `temporada_id` solo aparecen destacadas cuando su temporada está activa; fuera de ella no se listan en el inicio, pero siguen en el catálogo mientras estén visibles.
7. Los colores de la temporada solo cambian botones, barra y acentos. El fondo neutro y los textos se mantienen para que los estampados resalten y se lea bien.

## Panel admin: Temporadas
- Lista con estado: Activa, Programada, Terminada, Por defecto.
- Crear o editar: nombre, fechas de inicio y fin, dos colores, mensaje de barra.
- Interruptor **"Activar ahora"** (desactiva la forzada anterior).
- Marcar una como **por defecto**.
- Dentro de cada temporada: subir, ordenar, ocultar y borrar banners y flyers.
- Cada imagen exige versión **computadora** y **celular** (el hero). Recomendar proporciones: hero de computadora 16:6, hero de celular 4:5, flyers 4:5.
- Vista previa: `?preview=slug-de-temporada` funciona solo si quien mira tiene sesión de administrador.
- Validaciones: fin no menor que inicio; colores en formato `#RRGGBB`; contraste mínimo del texto sobre el color primario (avisar si es bajo).

## Flujo ejemplo
1. En noviembre: crear "Navidad 2026", fechas 1 dic al 26 dic, colores navideños.
2. Subir hero, 3 flyers y mensaje de barra.
3. Asignar la categoría "Navidad" a esa temporada.
4. El 1 de diciembre la web cambia sola; el 27 vuelve a la temporada por defecto.

## Reglas
- Imágenes de promoción en WebP, con un máximo recomendado de 300 KB el hero y 200 KB cada flyer.
- Enlaces de promoción: interno (`/catalogo/navidad`) o a un diseño. No enlaces externos sin avisar.
- Las promociones de `temporada_id` nulo se muestran siempre.
- Las temporadas terminadas no se borran: se pueden reutilizar el año siguiente duplicándolas.
- El diseño visual detallado de cada temporada va en la skill de diseño, no aquí.
