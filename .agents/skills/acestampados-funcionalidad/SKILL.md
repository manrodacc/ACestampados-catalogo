---
name: acestampados-funcionalidad
description: Funciones y reglas de la web de ACestampados (catálogo, videos, pedidos por WhatsApp y panel admin). Usar al construir o modificar la web; no cubre diseño visual.
---

# ACestampados: funcionamiento de la web

## Objetivo
Catálogo online de polos personalizados. El cliente ve los estampados en mockups y pide o consulta por WhatsApp. No hay carrito, pagos en línea, registro de clientes ni calculadora de precios.

Esta skill define solo el funcionamiento. Colores, tipografías y estilo van en otra skill.

## Reglas generales
- Pensada primero para celular; también funciona en computadora.
- Idioma español, moneda soles (S/).
- Botón flotante de WhatsApp en las páginas públicas (en Videos no debe tapar los controles).
- Todo el contenido cambiante se administra desde el panel, sin tocar código.
- Lo oculto en el panel no se muestra en la web.

## Menú
Inicio, Catálogo, Videos, Mi diseño, Por mayor, Contacto.

## Páginas públicas

### Inicio
- Banner y flyers de la temporada activa (ver skill acestampados-temporadas).
- Categorías visibles, en el orden definido en el panel.
- Diseños nuevos y destacados.
- Tres accesos: Quiero un diseño (lleva al catálogo), Tengo mi propio diseño, Pedido al por mayor.

### Catálogo
- Lista de categorías con portada. Ejemplos: BTS, Avengers Doomsday, Parejas, Familia, Navidad, Stray Kids, Futbolistas.
- Dentro de cada categoría: cuadrícula de mockups (2 por fila en celular).
- Buscador por nombre o código.

### Detalle del diseño
- Una o varias imágenes con opción de ampliar.
- Nombre, código (ej. PAR-004) y categoría.
- Precio referencial y botón "Quiero este diseño".
- Opciones: "Quiero cambiar algo de este" (nombre, fecha, color) y "Quiero un diseño que no veo".

### Videos
- Videos verticales a pantalla completa; se desliza arriba o abajo, estilo TikTok.
- Se reproduce solo el video visible; los demás se pausan.
- Empieza sin sonido y se activa con un toque.
- Cada video tiene título, botón compartir y, si está enlazado a un diseño, botón "Quiero este".

### Mi diseño
- El cliente describe su idea y elige modelo y cantidad.
- La imagen no se sube a la web: la adjunta en el chat de WhatsApp.

### Por mayor
- El cliente indica cantidad, modelo y para qué es el pedido.
- No se muestra precio calculado; se cotiza por WhatsApp.

### Contacto
WhatsApp, redes sociales, guía de tallas, tiempos de entrega y envíos.

## Modelos
| Modelo | Algodón | Tallas | Disponibilidad |
|---|---|---|---|
| Clásico (el más vendido, opción destacada) | Delgado o grueso | Desde talla 2 hasta adulto | Normal |
| Princesa | Delgado o grueso | Configurable | Normal |
| Body de bebé | Configurable | Configurable | Normal |
| Oversize | Configurable | S a L | Con anticipación |
| Boxy fit | Configurable | S a L | Con anticipación |

- Acid wash es un acabado que se activa solo en los modelos que lo permitan.
- El formulario muestra solo las tallas, algodones y acabados del modelo elegido.
- Los modelos con anticipación muestran el aviso: "Se pide con anticipación, consulta el tiempo de entrega".

## Precios
- Mostrar solo "Polo clásico desde S/ 29.90" (editable), con las notas "Puede variar según el tamaño del diseño" y "¿Pides 3 o más? Consulta nuestro precio especial".
- Referencia interna, clásico S-L por unidad (no calcular ni publicar):

| Cantidad | Delgado | Grueso |
|---|---|---|
| 1 a 2 | S/ 29.90 | S/ 37.90 |
| 3 a 5 | S/ 24.90 | S/ 34.90 |
| 6 o más | S/ 19.90 | S/ 27.90 |

## Pedidos por WhatsApp
Cada formulario valida los campos obligatorios, muestra un resumen y abre WhatsApp (enlace wa.me) con el mensaje ya escrito. El cliente lo envía.

- **Diseño del catálogo:** "Hola ACestampados, quiero el diseño [código]: [modelo], [algodón], talla [talla], color [color], cantidad [n]. ¿Precio?" Permite agregar otro polo al mismo mensaje (parejas, familias).
- **Cambio en un diseño:** "Hola, quiero el diseño [código] con este cambio: [detalle]."
- **Diseño no listado:** "Hola, busco un diseño de: [idea]."
- **Diseño propio:** "Hola, quiero polos con mi diseño: [idea]. Modelo [modelo], cantidad [n]. Les envío la imagen."
- **Por mayor:** "Hola, quiero cotizar [n] polos [modelo] para [motivo]."

## Panel admin
Acceso con usuario y contraseña. Solo administradores pueden crear, editar o borrar. Usable desde el celular.

- **Categorías:** crear, editar, ordenar, ocultar, poner portada y eliminar. No se elimina una categoría con diseños sin moverlos antes.
- **Diseños:** subir varias imágenes a la vez, asignar categoría, nombre y código único (sugerido automáticamente), marcar destacado u oculto, editar y eliminar.
- **Videos:** subir, poner título, enlazar a un diseño, ordenar, ocultar y eliminar. Recomendar videos de 15 a 30 segundos.
- **Modelos:** tallas, algodones, colores, acabados, disponibilidad y activar o desactivar.
- **Temporadas y promociones:** crear temporadas (Navidad, Día de la Madre, etc.), subir sus banners y flyers, programar fechas y activarlas (ver skill acestampados-temporadas).
- **Ajustes:** precio "desde", número de WhatsApp, redes, guía de tallas, entregas y envíos.
- Pedir confirmación antes de eliminar.

## Rendimiento
Comprimir imágenes al subirlas, cargarlas a medida que se ven y limitar el peso de los videos.

## Pendiente de definir (no inventar)
Colores disponibles, tallas de princesa y body, algodones de body, oversize y boxy, modelos con acid wash, número de WhatsApp, redes, tiempos de entrega y zonas de envío.
