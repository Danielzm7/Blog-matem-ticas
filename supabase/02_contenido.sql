-- Etapa 2: contenido editable del sitio público.
-- contenido_pub: lo PUBLICADO (cualquiera puede leerlo, solo la docente escribe).
-- contenido_bor: BORRADORES (solo la docente puede leer y escribir; nunca se ven en el sitio).
create table if not exists public.contenido_pub (
  clave text primary key,
  valor text,
  visible boolean not null default true,
  actualizado_en timestamptz not null default now()
);
create table if not exists public.contenido_bor (
  clave text primary key,
  valor text,
  visible boolean not null default true,
  actualizado_en timestamptz not null default now()
);
alter table public.contenido_pub enable row level security;
alter table public.contenido_bor enable row level security;

drop policy if exists "todos leen lo publicado" on public.contenido_pub;
create policy "todos leen lo publicado" on public.contenido_pub for select to anon, authenticated using (true);
drop policy if exists "docente escribe lo publicado" on public.contenido_pub;
create policy "docente escribe lo publicado" on public.contenido_pub for all to authenticated using (public.es_docente()) with check (public.es_docente());

drop policy if exists "docente gestiona borradores" on public.contenido_bor;
create policy "docente gestiona borradores" on public.contenido_bor for all to authenticated using (public.es_docente()) with check (public.es_docente());
