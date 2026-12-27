# Supabase — Base de Datos, Migraciones y Seguridad

Supabase provee la base de datos **PostgreSQL** y el sistema de autenticación (**Supabase Auth**) de MusicLearner, con políticas RLS por usuario (`auth.uid()`).

---

## 1. Tablas Actuales

### `songs` (`001_create_tables.sql`)
Repertorio personal de canciones, notas/acordes y referencia a Songsterr.

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `id` | `UUID` (PK) | Autogenerado (`gen_random_uuid()`) |
| `user_id` | `UUID NOT NULL` | FK a `auth.users(id) ON DELETE CASCADE` (`003_add_user_auth.sql`) |
| `title` | `TEXT NOT NULL` | Título de la canción |
| `artist` | `TEXT NOT NULL` | Artista o banda |
| `content` | `TEXT DEFAULT ''` | Acordes, afinación o notas propias |
| `songsterr_id` | `INTEGER` | ID opcional en Songsterr |
| `created_at` | `TIMESTAMPTZ` | Fecha de creación |

### `routines` (`001_create_tables.sql` + `003_add_user_auth.sql`)
Rutinas de práctica cronometradas por fases.

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `id` | `UUID` (PK) | Autogenerado (`gen_random_uuid()`) |
| `user_id` | `UUID NOT NULL` | FK a `auth.users(id) ON DELETE CASCADE` (`003_add_user_auth.sql`) |
| `name` | `TEXT NOT NULL` | Nombre de la rutina |
| `exercises` | `JSONB NOT NULL` | Lista de fases `[{ name, durationMinutes }]` |
| `type` | `TEXT DEFAULT 'custom'` | Tipo de rutina |
| `created_at` | `TIMESTAMPTZ` | Fecha de creación |

### `theory_progress` (`002_create_theory_progress.sql` + `003_add_user_auth.sql`)
Avance por lección y puntaje máximo en los desafíos de la Academia de Teoría Musical.

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `user_id` | `UUID NOT NULL` (PK compuesta) | FK a `auth.users(id) ON DELETE CASCADE` |
| `lesson_id` | `TEXT NOT NULL` (PK compuesta) | Identificador del paso (ej. `b1-l1`, `b4-quiz`, `b-extra-l1`) |
| `completed` | `BOOLEAN NOT NULL` | Si el paso fue completado |
| `best_score` | `INTEGER NOT NULL` | Mejor puntaje (`0` a `100`) |
| `updated_at` | `TIMESTAMPTZ` | Última actualización |

---

## 2. Migraciones SQL

Todas las migraciones viven en `backend/src/migrations/` y son idempotentes (`IF NOT EXISTS`). Se ejecutan en orden desde el **SQL Editor** de Supabase:

1. `backend/src/migrations/001_create_tables.sql` — crea `songs`, `routines`, índices y habilita RLS.
2. `backend/src/migrations/002_create_theory_progress.sql` — crea `theory_progress` y habilita RLS.
3. `backend/src/migrations/003_add_user_auth.sql` — agrega `user_id UUID NOT NULL`, cuarentena segura de datos legados (`legacy_*_backup` con RLS cerrado), PK compuesta `(user_id, lesson_id)` en `theory_progress`, índices compuestos y políticas RLS explícitas por `(SELECT auth.uid()) = user_id` (ver [003-sistema-login.md](../requirements/003-sistema-login.md)).

---

## 3. Conexión y Gestión de Claves

En `backend/src/db.js`, el servidor lee las variables de entorno:

```env
SUPABASE_URL=https://<tu-project-ref>.supabase.co
SUPABASE_KEY=sb_secret_...
SUPABASE_ANON_KEY=sb_publishable_...
```

> **Dónde obtener las claves:** en Supabase Dashboard → *Project Settings → API Keys* (**Publishable key** para `SUPABASE_ANON_KEY` / `VITE_SUPABASE_ANON_KEY` y **Secret key** exclusiva de servidor para `SUPABASE_KEY`).

Si falta `SUPABASE_URL` o `SUPABASE_KEY`, el servidor se detiene al iniciar. En producción (`NODE_ENV=production`), también es obligatoria `SUPABASE_ANON_KEY`.

---

## 4. Seguridad y RLS

- **RLS habilitado en todas las tablas** (`ENABLE ROW LEVEL SECURITY`) con políticas explícitas (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) para rol `authenticated` evaluando `(SELECT auth.uid()) = user_id`.
- **Separación de clientes en `backend/src/db.js`:**
  - `supabaseAdmin` (`SUPABASE_KEY` secret): usado únicamente para verificar tokens en `requireAuth` (`auth.getUser(token)`). Vive solo en `backend/.env` (local) y Render; **nunca** se expone en `frontend/`, variables `VITE_*`, Git ni documentación.
  - `createUserClient(accessToken)` (`SUPABASE_ANON_KEY` publishable + Bearer JWT): usado en todas las queries CRUD para que PostgreSQL aplique RLS como defensa en profundidad.
- **Configuración en Supabase Auth Dashboard:** definir `Site URL` y `Redirect URLs` exactas (`http://localhost:5173/acceso`, `http://localhost:5173/recuperar` y sus equivalentes de Vercel) para confirmación de email y recuperación de contraseña.
