-- Etapa 5: los estudiantes entran con un código (sin cuenta, sin datos personales).
-- Solo funciones controladas: el público nunca lee las tablas directamente.
create table if not exists public.intentos_codigo (creado_en timestamptz not null default now());
alter table public.intentos_codigo enable row level security;   -- sin políticas: solo la función (definer) escribe

create or replace function public.taller_por_codigo(p_codigo text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c record; t record; r jsonb;
begin
  p_codigo := upper(regexp_replace(coalesce(p_codigo, ''), '[^A-Za-z0-9]', '', 'g'));
  -- freno contra adivinar códigos: máximo 40 intentos fallidos por minuto en todo el sitio
  if (select count(*) from intentos_codigo where creado_en > now() - interval '1 minute') > 40 then
    return jsonb_build_object('error', 'espera');
  end if;
  select * into c from codigos where codigo = p_codigo and activo and (vence_en is null or vence_en > now());
  if not found then insert into intentos_codigo default values; return jsonb_build_object('error', 'codigo'); end if;
  select * into t from talleres where id = c.taller_id and estado = 'publicado' and eliminado_en is null and (programado_en is null or programado_en <= now());
  if not found then insert into intentos_codigo default values; return jsonb_build_object('error', 'codigo'); end if;
  select jsonb_build_object('id', t.id, 'titulo', t.titulo, 'descripcion', t.descripcion, 'items',
    coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'tipo', i.tipo, 'titulo', i.titulo, 'contenido', i.contenido,
        'archivo', case when a.id is not null and a.estado = 'publicado' and a.eliminado_en is null
                        then jsonb_build_object('nombre', a.nombre, 'tipo', a.tipo, 'ruta', a.ruta) else null end) order by i.orden)
      from taller_items i left join archivos a on a.id = i.archivo_id where i.taller_id = t.id), '[]'::jsonb)) into r;
  return r;
end $$;
revoke all on function public.taller_por_codigo(text) from public;
grant execute on function public.taller_por_codigo(text) to anon, authenticated;

-- ¿Este archivo pertenece a un taller publicado y está publicado? (para que el estudiante pueda abrirlo)
create or replace function public.archivo_de_taller_publico(p_ruta text)
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from archivos a join taller_items i on i.archivo_id = a.id join talleres t on t.id = i.taller_id
    where a.ruta = p_ruta and a.estado = 'publicado' and a.eliminado_en is null and t.estado = 'publicado' and t.eliminado_en is null
      and (t.programado_en is null or t.programado_en <= now()))
$$;
revoke all on function public.archivo_de_taller_publico(text) from public;
grant execute on function public.archivo_de_taller_publico(text) to anon, authenticated;
grant usage on schema public to anon;

drop policy if exists "estudiante abre archivos de talleres" on storage.objects;
create policy "estudiante abre archivos de talleres" on storage.objects for select to anon
  using (bucket_id = 'biblioteca' and public.archivo_de_taller_publico(name));
notify pgrst, 'reload schema';
