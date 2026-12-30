-- Administración de autores: cualquiera con cuenta de Google puede PEDIR acceso; solo un administrador lo aprueba.
alter table public.docentes add column if not exists admin boolean not null default false;
alter table public.docentes add column if not exists email text;
create or replace function public.es_admin()
returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from public.docentes where user_id = auth.uid() and admin)
$$;
revoke all on function public.es_admin() from public;
grant execute on function public.es_admin() to authenticated;
create table if not exists public.solicitudes_docente (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  nombre text not null default '' check (char_length(nombre) <= 80),
  mensaje text not null default '' check (char_length(mensaje) <= 300),
  estado text not null default 'pendiente' check (estado in ('pendiente','aprobada','rechazada')),
  creado_en timestamptz not null default now()
);
alter table public.solicitudes_docente enable row level security;
drop policy if exists "pedir acceso" on public.solicitudes_docente;
create policy "pedir acceso" on public.solicitudes_docente for insert to authenticated with check (user_id = auth.uid() and estado = 'pendiente');
drop policy if exists "ver mi solicitud" on public.solicitudes_docente;
create policy "ver mi solicitud" on public.solicitudes_docente for select to authenticated using (user_id = auth.uid() or public.es_admin());
drop policy if exists "admin resuelve solicitudes" on public.solicitudes_docente;
create policy "admin resuelve solicitudes" on public.solicitudes_docente for update to authenticated using (public.es_admin()) with check (public.es_admin());
drop policy if exists "admin borra solicitudes" on public.solicitudes_docente;
create policy "admin borra solicitudes" on public.solicitudes_docente for delete to authenticated using (public.es_admin());
grant select, insert, update, delete on public.solicitudes_docente to authenticated;
drop policy if exists "admin gestiona docentes" on public.docentes;
create policy "admin gestiona docentes" on public.docentes for all to authenticated using (public.es_admin()) with check (public.es_admin());
grant select, insert, update, delete on public.docentes to authenticated;
notify pgrst, 'reload schema';
