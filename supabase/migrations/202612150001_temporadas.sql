-- Temporadas y promociones programables. Ejecutar en Supabase SQL Editor.
create table if not exists public.temporadas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  slug text not null,
  fecha_inicio date,
  fecha_fin date,
  color_primario text not null default '#111827',
  color_acento text not null default '#e11d48',
  mensaje_barra text,
  forzada boolean not null default false,
  por_defecto boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.temporadas add column if not exists slug text;
alter table public.temporadas add column if not exists created_at timestamptz not null default now();
alter table public.temporadas add column if not exists fecha_inicio date;
alter table public.temporadas add column if not exists fecha_fin date;
alter table public.temporadas add column if not exists color_primario text not null default '#111827';
alter table public.temporadas add column if not exists color_acento text not null default '#e11d48';
alter table public.temporadas add column if not exists mensaje_barra text;
alter table public.temporadas add column if not exists forzada boolean not null default false;
alter table public.temporadas add column if not exists por_defecto boolean not null default false;

update public.temporadas
set slug = trim(both '-' from regexp_replace(lower(coalesce(nombre, 'temporada')), '[^a-z0-9]+', '-', 'g')) || '-' || left(id::text, 8)
where slug is null or slug = '';
update public.temporadas set forzada = false where forzada and id not in (
  select id from public.temporadas where forzada order by created_at desc nulls last limit 1
);
update public.temporadas set por_defecto = false where por_defecto and id not in (
  select id from public.temporadas where por_defecto order by created_at desc nulls last limit 1
);
alter table public.temporadas alter column slug set not null;
create unique index if not exists temporadas_slug_uidx on public.temporadas(slug);
create unique index if not exists temporadas_una_forzada_uidx on public.temporadas(forzada) where forzada;
create unique index if not exists temporadas_un_default_uidx on public.temporadas(por_defecto) where por_defecto;

insert into public.temporadas (nombre, slug, color_primario, color_acento, por_defecto)
select 'Temporada normal', 'normal', '#111827', '#e11d48', true
where not exists (select 1 from public.temporadas where por_defecto);

create table if not exists public.promociones (
  id uuid primary key default gen_random_uuid(),
  temporada_id uuid references public.temporadas(id) on delete restrict,
  tipo text not null check (tipo in ('hero', 'flyer', 'barra')),
  titulo text not null,
  subtitulo text,
  enlace text,
  imagen text,
  imagen_desktop text,
  imagen_mobile text,
  visible boolean not null default true,
  orden integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.promociones add column if not exists temporada_id uuid references public.temporadas(id) on delete restrict;
alter table public.promociones add column if not exists tipo text not null default 'flyer';
alter table public.promociones add column if not exists titulo text not null default '';
alter table public.promociones add column if not exists subtitulo text;
alter table public.promociones add column if not exists enlace text;
alter table public.promociones add column if not exists imagen text;
alter table public.promociones add column if not exists imagen_desktop text;
alter table public.promociones add column if not exists imagen_mobile text;
alter table public.promociones add column if not exists visible boolean not null default true;
alter table public.promociones add column if not exists orden integer not null default 0;

alter table public.categorias add column if not exists temporada_id uuid references public.temporadas(id) on delete set null;

create or replace function public.temporada_actual()
returns setof public.temporadas
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  hoy_lima date := (now() at time zone 'America/Lima')::date;
begin
  return query select t.* from public.temporadas t where t.forzada order by t.created_at desc limit 1;
  if found then return; end if;

  return query
    select t.* from public.temporadas t
    where (t.fecha_inicio is not null or t.fecha_fin is not null)
      and (t.fecha_inicio is null or t.fecha_inicio <= hoy_lima)
      and (t.fecha_fin is null or t.fecha_fin >= hoy_lima)
    order by t.fecha_inicio desc nulls last
    limit 1;
  if found then return; end if;

  return query select t.* from public.temporadas t where t.por_defecto limit 1;
end;
$$;
revoke all on function public.temporada_actual() from public;
grant execute on function public.temporada_actual() to anon, authenticated;

alter table public.temporadas enable row level security;
alter table public.promociones enable row level security;
drop policy if exists temporadas_admin_all on public.temporadas;
create policy temporadas_admin_all on public.temporadas for all to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));
drop policy if exists promociones_public_read on public.promociones;
create policy promociones_public_read on public.promociones for select to anon, authenticated using (visible);
drop policy if exists promociones_admin_all on public.promociones;
create policy promociones_admin_all on public.promociones for all to authenticated
  using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));
