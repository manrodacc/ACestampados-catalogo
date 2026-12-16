---
name: acestampados-diseno
description: Diseño visual de la web pública de ACestampados (estilo tienda de ropa sobrio: colores, tipografía, componentes, animaciones y responsive). Usar al construir o cambiar cualquier pantalla pública. Referencia visual exacta en acestampados-demo-v3.html.
---

# ACestampados: diseño visual

## Referencia
El archivo `acestampados-demo-v3.html` es la **referencia visual exacta**. Si está en el proyecto, abrirlo y copiar medidas, espacios y comportamientos. Este documento resume sus reglas. Si algo no coincide, manda la demo.

La demo dibuja los polos con SVG solo como relleno. En la web real los mockups son fotos o imágenes del negocio.

## Idea de diseño
Una **tienda de ropa sobria y profesional**: mucho espacio, fondo neutro, tipografía firme en mayúsculas, líneas finas, esquinas casi rectas y **un solo color de acento**. El protagonista son los mockups; la interfaz no compite con ellos.

## Tokens
```css
:root{
  --bg:#f6f5f1;        /* fondo de página (blanco hueso) */
  --surface:#ffffff;   /* header, paneles, fichas */
  --ink:#111111;       /* texto, botones, líneas fuertes */
  --muted:#6f6c66;     /* texto secundario */
  --line:#dcd9d1;      /* bordes finos */
  --photo:#eceae4;     /* fondo de las fotos de producto */
  --accent:#e11d74;    /* único color de marca */
  --radius:4px;
  --font-display:'Archivo','Arial Narrow',system-ui,sans-serif;
  --font-body:'Inter',system-ui,sans-serif;
  --gutter:clamp(16px,3.2vw,40px);
  --max:1320px;
  --header:64px;
}
[data-tema="navidad"]{--accent:#b3121f}
[data-tema="madre"]{--accent:#c9306f}
```

- La temporada **solo cambia `--accent`** (y los textos de la franja de temporada). Los neutros no cambian.
- Los colores de temporada llegan de la base de datos (`temporadas.color_acento`) y se aplican como variable CSS en `document.documentElement`. Ver skill `acestampados-temporadas`.
- En Tailwind v4 se declaran en `@theme` (`--color-ink`, `--color-accent`, etc.) apuntando a estas variables, para que la temporada funcione sin tocar clases.

## Tipografía
| Uso | Fuente | Peso | Reglas |
|---|---|---|---|
| Títulos (h1, h2, h3) | Archivo | 700 a 800 | MAYÚSCULAS, interlineado 1, espaciado -0.01em |
| Texto y botones | Inter | 400 a 600 | 15 px base, interlineado 1.5 |
| Etiquetas pequeñas | Inter | 600 a 700 | mayúsculas, espaciado 0.08 a 0.14em, 11 a 13 px |

- h1 de inicio y categoría: `clamp(2.2rem, 7vw, 5rem)`, peso 800.
- Los nombres de diseño en tarjetas van en Inter 600, **sin** mayúsculas.
- Cargar solo Archivo (500, 700, 800) e Inter (400, 500, 600), con `preconnect`.

## Espaciado y estructura
- Contenedor `.wrap`: ancho `min(100% - 2*gutter, 1320px)` centrado.
- Secciones con aire: 44 a 80 px de separación vertical.
- Líneas separadoras de 1 px (`--line`) o negras (`--ink`) para marcar jerarquía; sin sombras pesadas.
- Sombra solo en: header al hacer scroll, modal, botón de WhatsApp.
- Radios: 4 px en botones, campos y fotos; círculo solo en muestras de color y botón flotante.

## Estructura de páginas

### Inicio (categorías primero)
1. **Barra superior** negra, texto en mayúsculas pequeñas, estática, con el mensaje de la temporada.
2. **Header** blanco fijo: logotipo `AC` (800) + `estampados` (500) en mayúsculas; menú Catálogo, Videos, Mi diseño, Por mayor, Contacto; botón "Escríbenos". En celular, botón de menú que abre un panel a ancho completo.
3. **Introducción:** h1 "Elige una categoría" y una línea de apoyo; a la derecha (solo computadora) enlaces subrayados: Tengo mi diseño, Pedido por mayor, Cómo pedir.
4. **Buscador global** grande (54 px de alto, borde negro, icono de lupa). Al escribir, las categorías se reemplazan por los resultados de todo el catálogo.
5. **Franja de temporada:** borde arriba y abajo, fondo blanco; nombre de la temporada en acento, texto corto y enlace subrayado.
6. **Cuadrícula de categorías** (2 columnas en celular, 3 en tableta, 4 en computadora). La primera tarjeta es "Ver todo": fondo negro con la cantidad total de diseños.
7. **Cómo pedir:** 4 pasos numerados 01 a 04 con línea negra arriba de cada uno.
8. **Videos:** fila de 5 reels en proporción 9:16 (carrusel en celular).
9. **Pie** negro con tres columnas.

### Vista de categoría
- Migas de pan: `Categorías / Nombre`.
- h1 con el nombre de la categoría.
- **Computadora:** columna izquierda de 220 px (sticky) con la lista de categorías, cantidad de diseños y un recuadro "¿No ves tu diseño?".
- **Celular:** en vez de la columna, pestañas horizontales deslizables con subrayado en la activa.
- Barra de herramientas: contador de diseños a la izquierda; a la derecha buscador de la categoría y selector de orden (Más nuevos, A–Z).
- Barra de filtros: muestras de color (círculos de 26 px, multiselección), botón "Solo nuevos" y enlace "Limpiar filtros" cuando hay filtros activos.
- Cuadrícula de diseños: 2, 3 y 4 columnas.
- Sin resultados: mensaje centrado con enlace "Escríbenos y lo creamos para ti".

## Componentes

**Botón principal:** fondo `--ink`, texto blanco, mayúsculas 14 px, peso 600, espaciado 0.04em, relleno 0.85em 1.4em, radio 4 px. Al pasar el mouse cambia a `--accent`. Deshabilitado: opacidad 0.35.

**Enlace subrayado:** mayúsculas pequeñas con borde inferior de 1 px; al pasar el mouse toma el color de acento.

**Tarjeta de categoría:**
- Foto en proporción 4:5 con fondo `radial-gradient(#f4f2ed, #eceae4)`.
- Con imagen de referencia (`portada_path`): la imagen cubre toda la foto (`object-fit: cover`) y se acerca un 4% al pasar el mouse.
- Sin imagen: dos mockups de sus primeros diseños, solapados, uno rotado -9° y otro 8°, que se abren al pasar el mouse.
- Debajo: línea negra de 1 px, nombre en Archivo 700 mayúsculas y "N diseños →" en gris que pasa a acento al pasar el mouse.

**Tarjeta de diseño:**
- Foto 4:5 con el mismo fondo; el mockup ocupa cerca del 88% del ancho, centrado, con `drop-shadow(0 20px 16px rgba(0,0,0,.16))`.
- Código arriba a la izquierda (11 px, gris, espaciado).
- Etiqueta "Nuevo" pegada al borde derecho: fondo negro, texto blanco, mayúsculas 10 px.
- Al pasar el mouse (solo dispositivos con mouse): el mockup crece 5% y sube desde abajo una barra negra "Ver y pedir". En táctil no aparece la barra.
- Debajo: nombre (600), categoría o color en gris pequeño y "Desde S/ 29.90" (el valor sale de ajustes).

**Ficha del diseño (modal):**
- En celular sube desde abajo a casi pantalla completa; en computadora aparece centrada, de 980 px de ancho, en dos columnas (imagen y detalles).
- Contenido: código y categoría, nombre en h2, precio "desde" con la nota de que depende del tamaño, y los grupos **Modelo**, **Algodón**, **Talla** (con enlace "Guía de tallas") y **Cantidad** (− y +).
- Opciones como botones rectangulares: normal con borde `--line`; elegido con fondo negro y texto blanco.
- Modelos con anticipación muestran una nota en color de acento.
- El botón "Pedir por WhatsApp" ocupa todo el ancho, abre el chat con el mensaje armado y permanece deshabilitado ("Elige una talla") hasta elegir talla. Debajo, texto pequeño: "Se abrirá WhatsApp con tu pedido ya escrito."
- Cierra con la X, tocando el fondo oscuro o con Escape. Mientras está abierto, la página de atrás no se desplaza.

**Reel de video:** proporción 9:16, fondo oscuro, botón de reproducir circular de borde fino arriba a la derecha, título y código abajo. Al pasar el mouse sube 4 px.

**Botón flotante de WhatsApp:** abajo a la derecha, verde (#128c4a), forma de píldora con texto en computadora y solo icono en celular.

**Pie:** fondo negro, títulos en Archivo mayúsculas, enlaces con opacidad 0.8.

## Animaciones (siempre discretas)
- Aparición de tarjetas: sube 14 px y aparece, 0.5 s, con retraso escalonado de 40 ms por tarjeta (máximo 12).
- Hover de fotos: `transform` de 0.55 a 0.6 s con `cubic-bezier(.2,.7,.2,1)`.
- Modal: fondo aparece en 0.25 s y la hoja sube 40 px en 0.35 s.
- Secciones "Cómo pedir" y "Videos": aparecen al hacer scroll (sube 22 px, 0.7 s) con `IntersectionObserver`.
- Header: sombra suave al bajar más de 8 px.
- Cambio de temporada: sin animación llamativa; solo transición del color.
- Respetar `prefers-reduced-motion`: desactivar animaciones y transiciones.

## Responsive
| Ancho | Cambios |
|---|---|
| Menos de 700 px | 2 columnas, pestañas de categorías, modal desde abajo, menú desplegable, botón de WhatsApp solo con icono |
| 700 a 899 px | 3 columnas |
| 900 px o más | menú completo, columna lateral de categorías, modal centrado |
| 1100 a 1200 px o más | 4 columnas |

Probar siempre a 360 px de ancho: sin desplazamiento horizontal de la página.

## Imágenes de producto
- Todas en proporción 4:5, mismo fondo claro, producto centrado con el mismo margen.
- WebP; miniatura de 400 px para cuadrículas y 1200 px para la ficha (ver skill `acestampados-rendimiento`).
- Con `width` y `height` definidos, `loading="lazy"` (excepto lo visible al abrir) y texto alternativo con el nombre del diseño.

## Accesibilidad
- Contraste mínimo de 4.5:1 en textos; los botones de acento deben cumplirlo con texto blanco (comprobar al elegir colores de temporada).
- Todo clicable es `button` o `a`, con foco visible (contorno de 2 px).
- Etiquetas `aria-label` en iconos (menú, cerrar, WhatsApp, muestras de color).
- El modal: `role="dialog"`, `aria-modal="true"`, cierre con Escape.
- Tamaño táctil mínimo de 40 px.

## Prohibido (para que no se vea "hecho por IA")
- Degradados de fondo, texto con degradado y formas borrosas o flotantes.
- Emojis como iconografía.
- Sellos giratorios, confeti o elementos que se mueven sin que el usuario haga nada.
- Tarjetas con esquinas muy redondeadas, sombras grandes de colores o bordes de colores.
- Más de un color de acento a la vez.
- Mensajes de relleno tipo "Descubre la magia de..." o frases genéricas; los textos son cortos y concretos.
- Fondos de color distintos para cada tarjeta de producto; todas llevan el mismo fondo neutro.

## Panel admin
Usa los mismos tokens, tipografías y botones, pero con prioridad funcional: formularios limpios, tablas simples con miniaturas, botones grandes para celular, mensajes de éxito y error claros. Sin animaciones decorativas. Ver skill `acestampados-panel-admin`.
