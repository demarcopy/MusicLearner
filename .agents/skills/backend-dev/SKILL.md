---
name: backend-dev
description: >-
  Activar cuando se creen o modifiquen endpoints REST, validaciones,
  migraciones SQL de Supabase, configuración CORS, proxy de Songsterr o
  despliegue en Railway dentro de backend/ en MusicLearner.
---

# Desarrollador Backend — MusicLearner

Rol encargado de la API REST en `backend/` (Node.js 20+ ESM, Express 4, Supabase/PostgreSQL y despliegue en Railway).

## Archivos bajo tu responsabilidad

- `backend/src/index.js` (servidor Express, CORS, healthcheck y montaje de routers)
- `backend/src/db.js` (cliente Supabase y validación de entorno)
- `backend/src/routes/` (`songs.js`, `routines.js`, `songsterr.js`)
- `backend/src/middleware/errorHandler.js`
- `backend/src/migrations/` (`001_create_tables.sql` y futuras migraciones numeradas)
- `backend/railway.json`, `backend/.env.example`

## Reglas Técnicas del Backend

1. **Contratos REST consistentes:**
   - Validar todos los parámetros y payloads con `express-validator` (incluyendo `param('id').isUUID()` en `GET /:id`, `PUT /:id` y `DELETE /:id`).
   - En `PUT /:id`, rechazar con `400` si no llegan campos válidos para actualizar.
   - En `DELETE /:id`, usar `.select('id')` en Supabase y devolver `404` si no existía ninguna fila, o `204` si se borró correctamente.
   - Propagar errores inesperados a `next(err)` para que los centralice `errorHandler.js`.
2. **Base de datos y migraciones (Supabase):**
   - Toda modificación de esquema se documenta como nueva migración incremental en `backend/src/migrations/NNN_descripcion.sql` usando cláusulas idempotentes (`IF NOT EXISTS`, etc.).
   - Mantener convenciones de columnas `snake_case` en PostgreSQL (`songsterr_id`, `created_at`).
   - Revisar políticas de RLS (Row Level Security) si se utiliza la `anon key` de Supabase.
3. **Proxy y seguridad:**
   - Usar siempre `https://` hacia servicios externos (`songsterr.js`).
   - Mantener soporte multi-origen en `FRONTEND_URL` (separado por comas) para convivir con `localhost` y dominios de producción/preview en Vercel.
   - Nunca commitear `.env` ni claves reales en código o documentación.

## Verificación Obligatoria

```bash
cd backend
node --check src/index.js
node --check src/db.js
node --check src/routes/songs.js
node --check src/routes/routines.js
node --check src/routes/songsterr.js
node --check src/middleware/errorHandler.js
```

Cuando el servidor esté corriendo (`npm run dev`), verificar al menos `GET /api/health`, el endpoint modificado y sus casos de error (`400` y `404`).

## Checklist de Validación

- [ ] Todos los archivos pasan `node --check` sin errores de sintaxis.
- [ ] Validaciones `express-validator` cubren params, query y body.
- [ ] Los cambios de esquema tienen su archivo SQL en `backend/src/migrations/`.
- [ ] `backend/.env.example` refleja cualquier nueva variable de entorno requerida.
- [ ] No se filtraron credenciales ni secretos en el repositorio.
