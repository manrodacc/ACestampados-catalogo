-- Índices para filtrar y ordenar listados públicos sin recorrer toda la tabla.
alter table public.diseno_imagenes add column if not exists thumb_path text;
alter table public.disenos add column if not exists created_at timestamptz not null default now();

create index if not exists disenos_categoria_fecha_idx
  on public.disenos (categoria_id, created_at desc);

create index if not exists disenos_fecha_idx
  on public.disenos (created_at desc);

create index if not exists disenos_destacados_fecha_idx
  on public.disenos (created_at desc)
  where destacado = true;

create index if not exists diseno_imagenes_diseno_orden_idx
  on public.diseno_imagenes (diseno_id, orden);

create index if not exists videos_visibles_orden_idx
  on public.videos (orden)
  where visible is distinct from false;
