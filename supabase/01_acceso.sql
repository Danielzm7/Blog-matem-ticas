-- ETAPA 1 · Acceso privado del profesor
-- Pega todo este archivo en Supabase → SQL Editor → New query → Run.
-- Es seguro ejecutarlo más de una vez.

-- 1. Tabla con los usuarios que son docentes (solo ellos podrán administrar).
create table if not exists public.docentes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  creado_en timestamptz not null default now()
);
alter table public.docentes enable row level security;

-- 2. Función que dice si quien consulta es docente. Se usa en TODAS las reglas de seguridad.
create or replace function public.es_docente()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.docentes d where d.user_id = auth.uid());
$$;
revoke all on function public.es_docente() from public;
grant execute on function public.es_docente() to authenticated;

-- 3. Reglas: cada persona solo puede ver su propia fila; nadie puede escribir desde el sitio.
drop policy if exists "docente ve su fila" on public.docentes;
create policy "docente ve su fila" on public.docentes
  for select to authenticated using (user_id = auth.uid());
-- (No hay políticas de insert/update/delete: solo se administra desde este SQL Editor.)

-- 4. Registrar tu usuario como docente. CAMBIA el correo por el tuyo (el de Authentication → Users) y ejecuta SOLO esta línea:
-- insert into public.docentes (user_id) select id from auth.users where email = 'TU_CORREO@ejemplo.com' on conflict do nothing;
