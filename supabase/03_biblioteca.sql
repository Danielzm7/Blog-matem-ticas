-- Etapa 3: biblioteca de archivos (privada: solo la docente).
-- Carpetas y archivos con papelera (eliminado_en) y estado de publicación.
create table if not exists public.carpetas (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 1 and 80),
  creado_en timestamptz not null default now()
);
create table if not exists public.archivos (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 1 and 160),
  ruta text not null unique,                 -- ruta dentro del bucket «biblioteca»
  tipo text not null default 'otro',         -- pdf, imagen, video, documento, presentacion, otro
  mime text,
  tamano bigint not null default 0,
  carpeta_id uuid references public.carpetas(id) on delete set null,
  estado text not null default 'borrador' check (estado in ('borrador','publicado','privado','oculto')),
  creado_en timestamptz not null default now(),
  eliminado_en timestamptz
);
create index if not exists archivos_carpeta_idx on public.archivos(carpeta_id);
alter table public.carpetas enable row level security;
alter table public.archivos enable row level security;

drop policy if exists "docente gestiona carpetas" on public.carpetas;
create policy "docente gestiona carpetas" on public.carpetas for all to authenticated using (public.es_docente()) with check (public.es_docente());
drop policy if exists "docente gestiona archivos" on public.archivos;
create policy "docente gestiona archivos" on public.archivos for all to authenticated using (public.es_docente()) with check (public.es_docente());

grant select, insert, update, delete on public.carpetas to authenticated;
grant select, insert, update, delete on public.archivos to authenticated;

-- Almacenamiento privado (50 MB por archivo).
insert into storage.buckets (id, name, public, file_size_limit)
values ('biblioteca', 'biblioteca', false, 52428800)
on conflict (id) do update set public = false, file_size_limit = 52428800;

drop policy if exists "docente ve biblioteca" on storage.objects;
create policy "docente ve biblioteca" on storage.objects for select to authenticated using (bucket_id = 'biblioteca' and public.es_docente());
drop policy if exists "docente sube a biblioteca" on storage.objects;
create policy "docente sube a biblioteca" on storage.objects for insert to authenticated with check (bucket_id = 'biblioteca' and public.es_docente());
drop policy if exists "docente cambia biblioteca" on storage.objects;
create policy "docente cambia biblioteca" on storage.objects for update to authenticated using (bucket_id = 'biblioteca' and public.es_docente());
drop policy if exists "docente borra de biblioteca" on storage.objects;
create policy "docente borra de biblioteca" on storage.objects for delete to authenticated using (bucket_id = 'biblioteca' and public.es_docente());

notify pgrst, 'reload schema';
