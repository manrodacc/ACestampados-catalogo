---
name: acestampados-arquitectura
description: Estructura del proyecto React + Vite + Tailwind + Supabase de ACestampados (carpetas, rutas, capa de datos, despliegue). Usar al crear o reorganizar código.
---

# ACestampados: arquitectura del proyecto

## Tecnologías
React (JavaScript) con Vite, Tailwind CSS v4 (plugin `@tailwindcss/vite`), `react-router-dom`, `@supabase/supabase-js` y `browser-image-compression`. Publicación en Cloudflare Pages.

## Carpetas
```
src/
├── lib/            supabase.js, whatsapp.js, imagenes.js (comprimir y URL pública)
├── data/           una función por consulta (categorias.js, disenos.js, videos.js,
│                   modelos.js, ajustes.js, temporadas.js, promociones.js)
├── context/        SesionContext (admin), TemporadaContext (tema activo)
├── components/     piezas reutilizables (TarjetaDiseno, BotonWhatsApp, Banner, Cargando)
├── pages/          Inicio, Catalogo, Categoria, Diseno, Videos, MiDiseno, PorMayor, Contacto
└── admin/          Login, Resumen, Categorias, Disenos, Videos, Modelos,
                    Temporadas, Ajustes, componentes propios del panel
public/
└── _redirects      /*  /index.html  200
```

## Reglas
1. **Los componentes no llaman a Supabase directamente.** Siempre pasan por `src/data/`. Si cambia una tabla, se corrige en un solo lugar.
2. **Nada escrito a mano que cambie con el tiempo:** textos de contacto, WhatsApp, precio "desde", banners, flyers, colores de temporada y lista de modelos salen de la base de datos.
3. **Una sola función para URLs de imágenes** (`urlPublica(path)`), para poder cambiar de almacenamiento sin tocar los componentes.
4. **Variables de entorno** en `.env` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`), fuera de git.
5. Cada pantalla maneja tres estados: cargando, error y vacío.
6. Un componente, un archivo. Archivos de página cortos: la lógica va en `data/` o en hooks.

## Rutas
Públicas: `/`, `/catalogo`, `/catalogo/:slug`, `/diseno/:codigo`, `/videos`, `/mi-diseno`, `/por-mayor`, `/contacto`.
Admin: `/admin/login`, `/admin`, `/admin/categorias`, `/admin/disenos`, `/admin/videos`, `/admin/modelos`, `/admin/temporadas`, `/admin/ajustes`.

- Las páginas del admin se cargan con `React.lazy`, para que los visitantes no descarguen ese código.
- `RutaProtegida` redirige a `/admin/login` si no hay sesión o el usuario no está en `admins`. Es solo comodidad: la seguridad real es RLS.
- Ruta no encontrada: página 404 con enlace al catálogo.

## Sesión y temporada
- `SesionContext` guarda el usuario y si es admin (consulta a `admins` o a una función RPC).
- `TemporadaContext` se carga una vez al iniciar (`rpc('temporada_actual')`), aplica los colores como variables CSS en `document.documentElement` y expone la temporada y sus promociones. Ver skill `acestampados-temporadas`.

## Datos
- Funciones con nombres claros: `listarCategorias()`, `listarDisenos({ categoriaId, pagina })`, `obtenerDiseno(codigo)`, `listarVideos()`, `obtenerAjustes()`.
- Cada una devuelve datos o lanza el error; los componentes lo muestran.
- Opcional: TanStack Query para caché y reintentos; si no, un caché simple en memoria para categorías, modelos y ajustes, que casi no cambian.

## SEO básico
- Título y descripción por página (ej. "Polos de parejas | ACestampados").
- Imágenes con texto alternativo (nombre del diseño).
- Etiquetas Open Graph para que, al compartir un diseño por WhatsApp o Instagram, salga con imagen.

## Despliegue
- Repositorio en GitHub, conectado a Cloudflare Pages.
- Comando de build `npm run build`, carpeta de salida `dist`.
- Variables de entorno cargadas en el panel de Cloudflare.
- `public/_redirects` para que las rutas funcionen al recargar.

## Calidad
- `npm run lint` sin errores antes de cada despliegue.
- Probar en celular real o en el modo móvil del navegador.
