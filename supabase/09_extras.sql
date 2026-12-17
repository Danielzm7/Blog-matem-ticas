-- Etapa 9: anuncios para estudiantes y planeador de clases.
create table if not exists public.anuncios (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (char_length(titulo) between 1 and 100),
  texto text not null default '' check (char_length(texto) <= 600),
  estado text not null default 'borrador' check (estado in ('borrador','publicado','oculto')),
  programado_en timestamptz,          -- no se muestra antes de esta fecha
  vence_en timestamptz,               -- deja de mostrarse después de esta fecha
  creado_en timestamptz not null default now(),
  eliminado_en timestamptz
);
create table if not exists public.plan (
  id uuid primary key default gen_random_uuid(),
  fecha date not null,
  titulo text not null check (char_length(titulo) between 1 and 120),
  notas text not null default '' check (char_length(notas) <= 600),
  hecho boolean not null default false,
  creado_en timestamptz not null default now()
);
alter table public.anuncios enable row level security;
alter table public.plan enable row level security;
drop policy if exists "docente gestiona anuncios" on public.anuncios;
create policy "docente gestiona anuncios" on public.anuncios for all to authenticated using (public.es_docente()) with check (public.es_docente());
drop policy if exists "docente gestiona plan" on public.plan;
create policy "docente gestiona plan" on public.plan for all to authenticated using (public.es_docente()) with check (public.es_docente());
grant select, insert, update, delete on public.anuncios, public.plan to authenticated;

create or replace function public.anuncios_publicos()
returns jsonb language sql security definer stable set search_path = public as $$
  select coalesce(jsonb_agg(jsonb_build_object('titulo', titulo, 'texto', texto) order by creado_en desc), '[]'::jsonb)
  from anuncios where estado = 'publicado' and eliminado_en is null
    and (programado_en is null or programado_en <= now()) and (vence_en is null or vence_en > now())
$$;
revoke all on function public.anuncios_publicos() from public;
grant execute on function public.anuncios_publicos() to anon, authenticated;
notify pgrst, 'reload schema';
