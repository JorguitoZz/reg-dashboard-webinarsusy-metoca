-- Ejecuta esto en Supabase > SQL Editor > New query

create extension if not exists "pgcrypto";

create table if not exists public.registros (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nombre     text,
  email      text,
  fuente     text
);

create index if not exists registros_created_at_idx on public.registros (created_at desc);

-- Seguridad: la app (clave anon) solo puede LEER
alter table public.registros enable row level security;

drop policy if exists "lectura publica" on public.registros;
create policy "lectura publica" on public.registros
  for select to anon using (true);

-- Tiempo real: publicar los cambios de la tabla
alter publication supabase_realtime add table public.registros;

-- (Opcional) datos de prueba
-- insert into public.registros (nombre, email, fuente)
-- values ('Prueba', 'prueba@correo.com', 'test');
