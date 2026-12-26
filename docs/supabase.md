# Supabase — Base de Datos y Backend como Servicio

## ¿Qué es Supabase?

Supabase es un **BaaS** (Backend as a Service) de código abierto. Ofrece base de datos PostgreSQL, autenticación, almacenamiento de archivos y API REST automática. En MusicLearner lo usamos **solo como base de datos**.

## Rol en MusicLearner

Supabase reemplaza el `localStorage` del frontend como capa de persistencia **cuando el backend Express está corriendo**. Almacena dos cosas:

### Tabla `songs`
Canciones/tablaturas guardadas por el usuario.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | UUID (PK) | Autogenerado |
| `title` | TEXT | Título de la canción |
| `artist` | TEXT | Artista o banda |
| `content` | TEXT | Contenido de la tablatura |
| `songsterr_id` | INTEGER | ID en Songsterr (nullable) |
| `created_at` | TIMESTAMPTZ | Fecha de creación |

### Tabla `routines`
Rutinas de práctica creadas por el usuario.

| Columna | Tipo | Descripción |
|---------|------|-------------|
| `id` | UUID (PK) | Autogenerado |
| `name` | TEXT | Nombre de la rutina |
| `exercises` | JSONB | Array de ejercicios (nombre + duración) |
| `type` | TEXT | Tipo de rutina (default `'custom'`) |
| `created_at` | TIMESTAMPTZ | Fecha de creación |

## Conexión desde el backend

El archivo `src/db.js` inicializa el cliente de Supabase usando dos variables de entorno:

```env
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_KEY=sb_secret_...
```

Si alguna de las dos falta, el servidor **se niega a iniciar**.

## Migraciones

El archivo `src/migrations/001_create_tables.sql` contiene las sentencias SQL para crear ambas tablas y habilitar Row Level Security (RLS). Se ejecutan desde el **SQL Editor** de Supabase.

## Seguridad

- Ambas tablas (`songs` y `routines`) tienen **RLS habilitado** (`ENABLE ROW LEVEL SECURITY`) sin políticas públicas, bloqueando accesos directos desde internet con la *Publishable key*.
- El backend Express usa la **Secret key (`sb_secret_...`)** exclusivamente del lado del servidor (`backend/.env` local o variables privadas de Railway) — **nunca** se expone en `frontend/` ni en Git.
- Al incorporar cuentas de usuario en el futuro, se agregará autenticación (JWT / Supabase Auth) y políticas RLS por usuario.
