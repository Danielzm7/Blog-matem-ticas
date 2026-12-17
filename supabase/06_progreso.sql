-- Etapa 6: progreso de los estudiantes en los talleres (guardado en la base de datos).
-- Solo un apodo opcional de hasta 20 caracteres; nada de nombres completos, correos ni documentos.
create table if not exists public.avances (
  id uuid primary key default gen_random_uuid(),
  codigo_id uuid not null references public.codigos(id) on delete cascade,
  taller_id uuid not null references public.talleres(id) on delete cascade,
  item_id uuid not null references public.taller_items(id) on delete cascade,
  apodo text not null default '' check (char_length(apodo) <= 20),
  hecho_en timestamptz not null default now(),
  unique (codigo_id, apodo, item_id)
);
create index if not exists avances_taller_idx on public.avances(taller_id);
alter table public.avances enable row level security;
drop policy if exists "docente gestiona avances" on public.avances;
create policy "docente gestiona avances" on public.avances for all to authenticated using (public.es_docente()) with check (public.es_docente());
grant select, insert, update, delete on public.avances to authenticated;

-- Marca o desmarca una actividad como hecha. El estudiante solo envía su código, su apodo y la actividad.
create or replace function public.marcar_avance(p_codigo text, p_apodo text, p_item uuid, p_hecho boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c record; ap text;
begin
  p_codigo := upper(regexp_replace(coalesce(p_codigo, ''), '[^A-Za-z0-9]', '', 'g'));
  ap := left(btrim(regexp_replace(coalesce(p_apodo, ''), '[<>"&]', '', 'g')), 20);
  select cd.id as codigo_id, cd.taller_id into c from codigos cd join talleres t on t.id = cd.taller_id
    where cd.codigo = p_codigo and cd.activo and (cd.vence_en is null or cd.vence_en > now())
      and t.estado = 'publicado' and t.eliminado_en is null;
  if not found then return jsonb_build_object('error', 'codigo'); end if;
  if not exists (select 1 from taller_items where id = p_item and taller_id = c.taller_id) then return jsonb_build_object('error', 'item'); end if;
  if p_hecho then
    if (select count(distinct apodo) from avances where codigo_id = c.codigo_id) >= 300
       and not exists (select 1 from avances where codigo_id = c.codigo_id and apodo = ap) then return jsonb_build_object('error', 'limite'); end if;
    insert into avances (codigo_id, taller_id, item_id, apodo) values (c.codigo_id, c.taller_id, p_item, ap) on conflict do nothing;
  else
    delete from avances where codigo_id = c.codigo_id and apodo = ap and item_id = p_item;
  end if;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.marcar_avance(text, text, uuid, boolean) from public;
grant execute on function public.marcar_avance(text, text, uuid, boolean) to anon, authenticated;

-- Actividades que ya hizo este apodo con este código (así no se pierde si cambia de dispositivo).
create or replace function public.avances_de(p_codigo text, p_apodo text)
returns jsonb language plpgsql security definer stable set search_path = public as $$
declare cid uuid; ap text;
begin
  p_codigo := upper(regexp_replace(coalesce(p_codigo, ''), '[^A-Za-z0-9]', '', 'g'));
  ap := left(btrim(regexp_replace(coalesce(p_apodo, ''), '[<>"&]', '', 'g')), 20);
  select id into cid from codigos where codigo = p_codigo and activo and (vence_en is null or vence_en > now());
  if cid is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(item_id) from avances where codigo_id = cid and apodo = ap), '[]'::jsonb);
end $$;
revoke all on function public.avances_de(text, text) from public;
grant execute on function public.avances_de(text, text) to anon, authenticated;
notify pgrst, 'reload schema';
