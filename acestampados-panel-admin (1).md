---
name: acestampados-panel-admin
description: Cómo debe funcionar el panel de administración de ACestampados (acceso, subida de imágenes y videos, códigos, ordenar, borrar). Usar al construir cualquier pantalla de /admin.
---

# ACestampados: panel admin

## Acceso
- Login con correo y contraseña de Supabase Auth.
- Solo entra quien esté en la tabla `admins`. Si inicia sesión alguien que no lo está, se cierra la sesión y se muestra "Sin permiso".
- La sesión se mantiene al recargar. Si expira, volver al login y regresar a la misma pantalla.
- Botón "Cerrar sesión" visible siempre.
- Sin registro público ni recuperación de contraseña abierta; se restablece desde Supabase.

## Principios
- Pensado para usar con el celular con una mano: botones grandes, formularios cortos.
- Toda acción muestra resultado: "Guardado", "Error: ..." (mensaje claro, sin códigos técnicos).
- Botones se desactivan mientras guardan, para no duplicar.
- Confirmación antes de eliminar, indicando qué se borrará.
- Nada se borra en silencio: si falla una parte, se avisa y se deshace lo hecho.

## Categorías
- Crear: nombre (el slug se genera solo, sin tildes ni espacios), prefijo de 3 a 4 letras mayúsculas único, **imagen de referencia** de la categoría, temporada opcional.
- **Imagen de referencia (se guarda en `categorias.portada_path`):**
  - Se sube en el mismo formulario donde se crea la categoría; es opcional, pero se recomienda.
  - Formatos jpeg, png o webp, hasta 10 MB de origen.
  - Marco de recorte fijo en proporción 4:5 (la de las tarjetas del inicio), con vista previa de cómo se verá la tarjeta antes de guardar.
  - Se comprime en el navegador a WebP de 800 px de ancho (menos de 100 KB) y se sube a `catalogo/categorias/{slug}/{uuid}.webp`.
  - Se puede cambiar después desde "Editar". Al reemplazarla se borra el archivo anterior; al eliminar la categoría también se borra su imagen.
  - Si falla el guardado de la categoría, se borra la imagen recién subida.
  - Recomendar un mockup o collage de polos de esa categoría, no fotos de artistas o personajes.
  - Sin imagen, la web pública muestra los mockups de los primeros diseños de la categoría y, si no hay diseños, un recuadro neutro con la inicial.
- Editar nombre, portada, visibilidad y temporada. El prefijo no se cambia si ya hay diseños.
- Ordenar con botones subir y bajar (guarda `orden`).
- Ocultar sin borrar.
- Eliminar solo si no tiene diseños; si los tiene, mostrar cuántos y ofrecer "Mover diseños a otra categoría".

## Diseños
- Subir **varias imágenes a la vez**, elegir categoría, poner nombre.
- **Código automático:** prefijo de la categoría + número siguiente con 3 dígitos (PAR-001). Se calcula con el mayor existente de ese prefijo. Si hay choque por duplicado, recalcular y reintentar una vez. Editable antes de guardar.
- Lista filtrable por categoría y buscador por nombre o código, con miniaturas y paginación.
- Marcar destacado u oculto con un toque desde la lista.
- Cambiar de categoría un diseño (el código no cambia salvo que lo pida el administrador).
- Reordenar las imágenes de un diseño y elegir cuál es la principal.
- Editar y eliminar. Al eliminar, borrar también los archivos del storage.

## Flujo de subida de imágenes
1. Validar tipo (jpeg, png, webp) y que pese menos de 10 MB de origen.
2. En el navegador generar dos WebP: normal de 1200 px de ancho máximo y miniatura de 400 px, calidad cercana a 0.8.
3. Subir ambas a `catalogo/disenos/{codigo}/` con nombre uuid y `cacheControl` de un año.
4. Guardar las filas en `diseno_imagenes`.
5. Si algo falla a mitad, borrar los archivos ya subidos y avisar cuál falló.
6. Mostrar barra de progreso y vista previa antes de confirmar.

## Videos
- Solo mp4, máximo 15 MB; avisar si el video parece largo (recomendado 15 a 30 segundos, vertical).
- Campos: título, diseño enlazado (opcional), póster opcional.
- Ordenar, ocultar y eliminar (borra también el archivo).
- Mostrar vista previa antes de publicar.

## Modelos
- Editar nombre, algodones, tallas, colores y acabados como listas editables (agregar y quitar etiquetas).
- Interruptor "Con anticipación" y "Activo".
- Ordenar.

## Temporadas
Ver skill `acestampados-temporadas`.

## Ajustes
- WhatsApp: solo dígitos con código de país, validado (ej. 519XXXXXXXX); botón "Probar" que abre el chat.
- Precio "desde", redes, guía de tallas, entregas y envíos.

## Resumen (inicio del panel)
Conteo de diseños, categorías y videos, temporada activa y accesos rápidos a "Subir diseño" y "Subir video".

## Prohibido
- Mostrar o pedir claves secretas.
- Habilitar permisos de escritura a quien no sea admin.
- Borrar de la base sin borrar su archivo del storage, o al revés.
