create or replace function public.listar_categorias_con_portada()
returns table (
  id uuid,
  nombre text,
  slug text,
  prefijo text,
  portada_path text,
  temporada_id uuid,
  visible boolean,
  orden integer
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    c.id,
    c.nombre,
    c.slug,
    c.prefijo,
    coalesce(
      c.portada_path,
      (
        select coalesce(di.thumb_path, di.path)
        from public.disenos d
        join public.diseno_imagenes di on di.diseno_id = d.id
        where d.categoria_id = c.id
          and d.visible is distinct from false
        order by d.created_at desc nulls last, d.id, di.orden
        limit 1
      )
    ) as portada_path,
    c.temporada_id,
    c.visible,
    c.orden
  from public.categorias c
  order by c.orden;
$$;

grant execute on function public.listar_categorias_con_portada() to anon, authenticated;
