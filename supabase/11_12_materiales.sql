-- Materiales públicos y «dónde se ve» cada archivo (ya aplicado en el proyecto).
alter table public.archivos add column if not exists publico boolean not null default false;
create or replace function public.materiales_publicos()
returns jsonb language sql security definer stable set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('nombre', a.nombre, 'tipo', a.tipo, 'tamano', a.tamano, 'ruta', a.ruta,
      'carpeta', coalesce(c.nombre, ''), 'fecha', a.creado_en) order by c.nombre nulls last, a.nombre), '[]'::jsonb)
  from archivos a left join carpetas c on c.id = a.carpeta_id
  where a.estado = 'publicado' and a.publico and a.eliminado_en is null
$$;
revoke all on function public.materiales_publicos() from public;
grant execute on function public.materiales_publicos() to anon, authenticated;
create or replace function public.archivo_publicado(p_ruta text)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from archivos where ruta = p_ruta and estado = 'publicado' and publico and eliminado_en is null)
$$;
revoke all on function public.archivo_publicado(text) from public;
grant execute on function public.archivo_publicado(text) to anon, authenticated;
drop policy if exists "publico abre archivos publicados" on storage.objects;
create policy "publico abre archivos publicados" on storage.objects for select to anon
  using (bucket_id = 'biblioteca' and public.archivo_publicado(name));
notify pgrst, 'reload schema';
