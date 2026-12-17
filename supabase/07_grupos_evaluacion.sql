-- Etapa 7: grupos, evaluación con retroalimentación e informes.
create table if not exists public.grupos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 1 and 60),
  creado_en timestamptz not null default now()
);
alter table public.codigos add column if not exists grupo_id uuid references public.grupos(id) on delete set null;
create table if not exists public.evaluaciones (
  id uuid primary key default gen_random_uuid(),
  codigo_id uuid not null references public.codigos(id) on delete cascade,
  apodo text not null default '' check (char_length(apodo) <= 20),
  nota text not null default '' check (char_length(nota) <= 10),
  comentario text not null default '' check (char_length(comentario) <= 500),
  actualizado_en timestamptz not null default now(),
  unique (codigo_id, apodo)
);
alter table public.grupos enable row level security;
alter table public.evaluaciones enable row level security;
drop policy if exists "docente gestiona grupos" on public.grupos;
create policy "docente gestiona grupos" on public.grupos for all to authenticated using (public.es_docente()) with check (public.es_docente());
drop policy if exists "docente gestiona evaluaciones" on public.evaluaciones;
create policy "docente gestiona evaluaciones" on public.evaluaciones for all to authenticated using (public.es_docente()) with check (public.es_docente());
grant select, insert, update, delete on public.grupos, public.evaluaciones to authenticated;

-- El estudiante ve SOLO su propia retroalimentación (con su código y su apodo).
create or replace function public.retro_de(p_codigo text, p_apodo text)
returns jsonb language plpgsql security definer stable set search_path = public as $$
declare cid uuid; ap text; r record;
begin
  p_codigo := upper(regexp_replace(coalesce(p_codigo, ''), '[^A-Za-z0-9]', '', 'g'));
  ap := left(btrim(regexp_replace(coalesce(p_apodo, ''), '[<>"&]', '', 'g')), 20);
  select id into cid from codigos where codigo = p_codigo and activo and (vence_en is null or vence_en > now());
  if cid is null then return null; end if;
  select nota, comentario into r from evaluaciones where codigo_id = cid and apodo = ap;
  if not found or (r.nota = '' and r.comentario = '') then return null; end if;
  return jsonb_build_object('nota', r.nota, 'comentario', r.comentario);
end $$;
revoke all on function public.retro_de(text, text) from public;
grant execute on function public.retro_de(text, text) to anon, authenticated;
notify pgrst, 'reload schema';
