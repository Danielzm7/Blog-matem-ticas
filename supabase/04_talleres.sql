-- Etapa 4: talleres personalizados y códigos de acceso (solo la docente los gestiona).
create table if not exists public.talleres (
  id uuid primary key default gen_random_uuid(),
  titulo text not null check (char_length(titulo) between 1 and 120),
  descripcion text not null default '' check (char_length(descripcion) <= 1000),
  estado text not null default 'borrador' check (estado in ('borrador','publicado','privado','oculto')),
  programado_en timestamptz,
  creado_en timestamptz not null default now(),
  eliminado_en timestamptz
);
create table if not exists public.taller_items (
  id uuid primary key default gen_random_uuid(),
  taller_id uuid not null references public.talleres(id) on delete cascade,
  orden int not null default 0,
  tipo text not null check (tipo in ('texto','archivo','enlace')),
  titulo text not null default '' check (char_length(titulo) <= 160),
  contenido text not null default '' check (char_length(contenido) <= 4000),   -- texto o enlace (ruta del sitio)
  archivo_id uuid references public.archivos(id) on delete set null
);
create index if not exists taller_items_taller_idx on public.taller_items(taller_id, orden);
create table if not exists public.codigos (
  id uuid primary key default gen_random_uuid(),
  taller_id uuid not null references public.talleres(id) on delete cascade,
  codigo text not null unique check (codigo ~ '^[A-Z0-9]{8}$'),
  activo boolean not null default true,
  vence_en timestamptz,
  nota text not null default '' check (char_length(nota) <= 80),
  creado_en timestamptz not null default now()
);
alter table public.talleres enable row level security;
alter table public.taller_items enable row level security;
alter table public.codigos enable row level security;
drop policy if exists "docente gestiona talleres" on public.talleres;
create policy "docente gestiona talleres" on public.talleres for all to authenticated using (public.es_docente()) with check (public.es_docente());
drop policy if exists "docente gestiona items" on public.taller_items;
create policy "docente gestiona items" on public.taller_items for all to authenticated using (public.es_docente()) with check (public.es_docente());
drop policy if exists "docente gestiona codigos" on public.codigos;
create policy "docente gestiona codigos" on public.codigos for all to authenticated using (public.es_docente()) with check (public.es_docente());
grant select, insert, update, delete on public.talleres, public.taller_items, public.codigos to authenticated;
notify pgrst, 'reload schema';
