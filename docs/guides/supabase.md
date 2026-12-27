# Supabase — Base de Datos, Migraciones y Seguridad

Supabase provee la base de datos **PostgreSQL** de MusicLearner (y en la próxima fase de autenticación, **Supabase Auth** con políticas RLS por usuario).

---

## 1. Tablas Actuales

### `songs` (`001_create_tables.sql`)
Repertorio personal de canciones, notas/acordes y referencia a Songsterr.

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `id` | `UUID` (PK) | Autogenerado (`gen_random_uuid()`) |
| `title` | `TEXT NOT NULL` | Título de la canción |
| `artist` | `TEXT NOT NULL` | Artista o banda |
| `content` | `TEXT DEFAULT ''` | Acordes, afinación o notas propias |
| `songsterr_id` | `INTEGER` | ID opcional en Songsterr |
| `created_at` | `TIMESTAMPTZ` | Fecha de creación |

### `routines` (`001_create_tables.sql`)
Rutinas de práctica cronometradas por fases.

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `id` | `UUID` (PK) | Autogenerado (`gen_random_uuid()`) |
| `name` | `TEXT NOT NULL` | Nombre de la rutina |
| `exercises` | `JSONB NOT NULL` | Lista de fases `[{ name, durationMinutes }]` |
| `type` | `TEXT DEFAULT 'custom'` | Tipo de rutina |
| `created_at` | `TIMESTAMPTZ` | Fecha de creación |

### `theory_progress` (`002_create_theory_progress.sql`)
Avance por lección y puntaje máximo en los desafíos de la Academia de Teoría Musical.

| Columna | Tipo | Descripción |
| --- | --- | --- |
| `lesson_id` | `TEXT` (PK) | Identificador del paso (ej. `b1-l1`, `b4-quiz`, `b-extra-l1`) |
| `completed` | `BOOLEAN NOT NULL` | Si el paso fue completado |
| `best_score` | `INTEGER NOT NULL` | Mejor puntaje (`0` a `100`) |
| `updated_at` | `TIMESTAMPTZ` | Última actualización |

---

## 2. Migraciones SQL

Todas las migraciones viven en `backend/src/migrations/` y son idempotentes (`IF NOT EXISTS`). Se ejecutan en orden desde el **SQL Editor** de Supabase:

1. `backend/src/migrations/001_create_tables.sql` — crea `songs`, `routines`, índices y habilita RLS.
2. `backend/src/migrations/002_create_theory_progress.sql` — crea `theory_progress` y habilita RLS.
3. *(Próxima — ver [003-sistema-login.md](../requirements/003-sistema-login.md))* `003_add_user_auth.sql` — agregará `user_id UUID NOT NULL`, PK compuesta `(user_id, lesson_id)` en `theory_progress`, cuarentena de datos legados y políticas RLS por `auth.uid()`.

---

## 3. Conexión y Gestión de Claves

En `backend/src/db.js`, el servidor lee las variables de entorno:

```env
SUPABASE_URL=https://<tu-project-ref>.supabase.co
SUPABASE_KEY=sb_secret_...
```

> **Dónde obtener `SUPABASE_URL`:** en Supabase Dashboard → *Project Settings → Data API* (**Project URL**), o tomando el `<project-ref>` de la URL del navegador para formar `https://<project-ref>.supabase.co`.

Si falta `SUPABASE_URL` o `SUPABASE_KEY`, el servidor se detiene al iniciar.

---

## 4. Seguridad y RLS

- **RLS habilitado en todas las tablas** (`ENABLE ROW LEVEL SECURITY`) sin políticas públicas, bloqueando accesos directos anónimos desde internet.
- **Secret key exclusiva de servidor:** `SUPABASE_KEY` (`sb_secret_...`) vive únicamente en `backend/.env` (local) y en variables privadas de Railway. **Nunca** se expone en `frontend/`, variables `VITE_*`, Git ni documentación.
- **Próxima fase de cuentas:** al habilitar Supabase Auth ([003-sistema-login.md](../requirements/003-sistema-login.md)), el frontend usará únicamente la **Publishable / Anon key** (`VITE_SUPABASE_ANON_KEY`) para login y el backend validará el JWT y consultará con cliente por usuario para ejecutar políticas RLS reales por `auth.uid()`.
