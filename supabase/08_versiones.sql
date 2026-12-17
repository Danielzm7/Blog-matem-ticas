-- Etapa 8: historial de versiones, recuperación y ajustes de la papelera.
create table if not exists public.versiones (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('contenido','taller')),
  ref text not null,                      -- clave del texto o id del taller
  datos jsonb not null,
  nota text not null default '' check (char_length(nota) <= 80),
  creado_en timestamptz not null default now()
);
create index if not exists versiones_ref_idx on public.versiones(tipo, ref, creado_en desc);
create table if not exists public.ajustes (
  clave text primary key,
  valor text not null
);
insert into public.ajustes (clave, valor) values ('dias_papelera', '30') on conflict do nothing;
alter table public.versiones enable row level security;
alter table public.ajustes enable row level security;
drop policy if exists "docente gestiona versiones" on public.versiones;
create policy "docente gestiona versiones" on public.versiones for all to authenticated using (public.es_docente()) with check (public.es_docente());
drop policy if exists "docente gestiona ajustes" on public.ajustes;
create policy "docente gestiona ajustes" on public.ajustes for all to authenticated using (public.es_docente()) with check (public.es_docente());
grant select, insert, update, delete on public.versiones, public.ajustes to authenticated;
notify pgrst, 'reload schema';
