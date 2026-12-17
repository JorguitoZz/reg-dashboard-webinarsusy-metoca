# Registros en vivo

Next.js 14 + Tailwind + componentes estilo shadcn/ui + Supabase Realtime.
Solo el componente `RegistrosRealtime` se actualiza; la página no se recarga.

## 1. Base de datos (Supabase)
1. Crea un proyecto en https://supabase.com
2. SQL Editor > New query > pega `supabase/schema.sql` > Run

## 2. Keys
Supabase > Project Settings > API:
- `Project URL` -> `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` key -> `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Local: `cp .env.example .env.local`, pega los valores y ejecuta:
    npm install
    npm run dev

Usa SOLO la anon key. Nunca pongas la service_role key en el frontend.

## 3. GitHub
    git init
    git add .
    git commit -m "registros dashboard"
    git branch -M main
    git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
    git push -u origin main

## 4. Despliegue (Vercel)
1. vercel.com > Add New > Project > importa el repo
2. Environment Variables: agrega las 2 variables de `.env.example`
3. Deploy

## Conectar tus registros reales
Inserta filas en `public.registros` (nombre, email, fuente; `created_at` se llena solo).
Desde n8n: nodo Supabase > Insert. En cuanto entra una fila, el contador sube solo.
# reg-dashboard-webinarsusy-metoca
