---
name: acestampados-whatsapp
description: Cómo la web arma y envía los pedidos y consultas a WhatsApp en ACestampados (formularios, mensajes, validaciones). Usar al construir botones, formularios o mensajes.
---

# ACestampados: pedidos por WhatsApp

## Idea
No hay carrito ni pagos. Cada acción del cliente termina en un chat de WhatsApp con un mensaje ya escrito, claro y completo. El cliente solo lo envía.

## Implementación
- Un solo archivo `src/lib/whatsapp.js` con las funciones que arman cada mensaje y la que abre el chat.
- Enlace: `https://wa.me/{numero}?text={mensaje codificado}` usando `encodeURIComponent`.
- El número sale de `ajustes.whatsapp` (solo dígitos, con código de país). Limpiar espacios, `+` y guiones antes de usarlo.
- Abrir en pestaña nueva con `target="_blank"` y `rel="noopener noreferrer"`.
- Si no hay número configurado, no mostrar el botón y avisar en el panel admin.
- Mantener el mensaje por debajo de unos 1500 caracteres; con muchos polos, resumirlos en líneas cortas.

## Mensajes
Cada uno empieza con "Hola ACestampados 👋" y termina con la pregunta que ustedes necesitan.

**Diseño del catálogo**
```
Hola ACestampados 👋 Quiero este pedido:
Diseño: PAR-004 (Nombre del diseño)
1) Clásico, algodón grueso, talla M, negro (x1)
2) Princesa, algodón delgado, talla S, blanco (x1)
¿Me confirman precio y disponibilidad?
```

**Cambio en un diseño**
```
Hola ACestampados 👋 Quiero el diseño PAR-004 con este cambio:
(detalle: nombre, fecha, color)
¿Se puede?
```

**Diseño no listado**
```
Hola ACestampados 👋 Busco un diseño de: (idea).
¿Pueden hacerlo?
```

**Diseño propio**
```
Hola ACestampados 👋 Quiero polos con mi diseño: (idea).
Modelo: Clásico. Cantidad: 2.
Les envío la imagen por aquí.
```

**Por mayor**
```
Hola ACestampados 👋 Quiero cotizar 20 polos Clásico
para: (motivo).
¿Cuál sería el precio?
```

## Formulario "Quiero este diseño"
1. Modelo: botones. El Clásico va marcado como "El más pedido". Los modelos con anticipación muestran "Se pide con anticipación, consulta el tiempo de entrega".
2. Algodón: solo los que tenga ese modelo, con una explicación corta de cada uno.
3. Talla: solo las del modelo, con enlace a la guía de tallas.
4. Color y, si el modelo lo permite, acabado (normal o acid wash).
5. Cantidad con botones − y +.
6. Resumen y botón "Enviar por WhatsApp".
7. "Agregar otro polo" suma otra línea al mismo mensaje.

Las opciones salen de la tabla `modelos`.

## Validaciones
- No se puede enviar sin los campos obligatorios; marcar el campo faltante.
- Cantidad entre 1 y 99. Si es 20 o más, sugerir "Por mayor".
- Textos libres limitados a unos 300 caracteres.
- Nunca incluir datos personales en el enlace más allá de lo que el cliente escribe.

## Precios
No se calculan ni se envían precios en el mensaje. Solo se muestra "desde S/ X" (de `ajustes.precio_desde`) con la nota de que puede variar según el tamaño del diseño. El precio lo confirman ustedes en el chat.

## Imágenes del cliente
La web no sube imágenes del cliente. El mensaje de "Diseño propio" le recuerda adjuntarla en el chat.

## Botón flotante
En las páginas públicas hay un botón de WhatsApp con el mensaje general "Hola ACestampados 👋 Tengo una consulta". No tapa los controles del feed de videos.

## Pruebas
Probar cada flujo en celular y en computadora (WhatsApp Web), con tildes, emojis y caracteres como `&` y `#` en los textos.
