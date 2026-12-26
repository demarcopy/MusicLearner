---
name: security-expert
description: >-
  Activar cuando se audite seguridad, se agreguen endpoints públicos,
  autenticación, variables de entorno, reglas CORS, políticas RLS en Supabase,
  rate limiting, headers HTTP, consumo de APIs externas o despliegues a
  producción en Vercel/Railway para MusicLearner.
---

# Experto en Ciberseguridad — MusicLearner

Rol encargado de proteger la superficie pública de MusicLearner (Vercel + Railway + Supabase) contra abuso, fugas de secretos, inyecciones y malas configuraciones antes de salir a producción y en cada nueva funcionalidad.

## Superficie de Ataque a Vigilar

- **Backend público (`backend/src/`):** `index.js` (CORS, headers, límite de JSON, rate limiting), `db.js` (manejo de claves), `routes/*.js` (validaciones de entrada, límites de tamaño, autorización), `middleware/errorHandler.js` (no filtrar stack traces ni detalles internos de Supabase/Postgres).
- **Base de datos (`backend/src/migrations/` y Supabase):** Row Level Security (`ENABLE ROW LEVEL SECURITY`), políticas por usuario cuando exista auth, separación estricta entre **Secret key** (solo backend) y **Publishable key** (solo frontend).
- **Frontend (`frontend/src/`):** Manejo seguro de enlaces externos (`rel="noopener noreferrer"` y validación de protocolo `https://` — nunca permitir `javascript:`), ausencia total de secretos en variables `VITE_*`, cuidado con datos cargados desde `localStorage` o APIs externas.
- **Repositorio y despliegue:** `.gitignore`, `.env`, `docs/` (sin credenciales ni URLs internas sensibles) y vulnerabilidades de dependencias (`npm audit`).

## Controles Obligatorios antes de Publicar

1. **Gestión de secretos:**
   - La **Secret key** de Supabase vive únicamente en `backend/.env` (local) y en variables privadas de Railway. Jamás en `frontend/`, `VITE_*`, commits ni documentación.
   - Si una clave se expone accidentalmente en Git o logs, rotarla de inmediato en Supabase.
2. **Protección contra abuso y DoS en API pública:**
   - Limitar tamaño de cuerpo JSON en Express (ej. `express.json({ limit: '50kb' })`).
   - Aplicar **rate limiting** por IP en endpoints de escritura y búsqueda externa para evitar saturación de Railway o cuota de Supabase.
   - Agregar headers de seguridad HTTP (ej. `helmet` o headers equivalentes) y deshabilitar `x-powered-by`.
3. **Validación estricta de entradas (`express-validator`):**
   - Imponer longitudes máximas (`isLength({ max: ... })`) en `title`, `artist`, `content`, `name`, y límite máximo de elementos en `exercises`.
   - Validar URLs guardadas por usuarios exigiendo protocolo `http:` o `https:` únicamente.
   - Evitar **SSRF**: si un endpoint hace `fetch` saliente, solo permitir hosts explícitamente en lista blanca, nunca URLs arbitrarias enviadas por el cliente.
4. **Manejo seguro de errores:**
   - `errorHandler.js` no debe devolver mensajes crudos de PostgreSQL/Supabase ni stack traces al cliente en producción (solo loguearlos en servidor y devolver mensajes genéricos).
5. **CORS y Autenticación:**
   - `FRONTEND_URL` debe listar orígenes exactos (nunca `*` en producción).
   - Mientras no haya autenticación de usuarios, dejar explícito el riesgo de endpoints de escritura abiertos; al sumar cuentas, exigir JWT verificado en el backend o Supabase Auth + políticas RLS por `auth.uid()`.

## Auditoría Rápida por Comando

```bash
# Revisar vulnerabilidades en dependencias (en PowerShell usar npm.cmd)
cd frontend && npm audit --omit=dev
cd ../backend && npm audit --omit=dev

# Verificar que ningún .env esté trackeado por git
git ls-files "*.env*"
```

## Checklist de Seguridad

- [ ] Ningún archivo `.env` real ni clave secreta aparece en `git status` / `git diff` / `docs/`.
- [ ] Todas las tablas en Supabase tienen `ENABLE ROW LEVEL SECURITY`.
- [ ] Todos los endpoints validan tipos, formatos (UUID, URL `https://`) y longitudes máximas.
- [ ] El servidor tiene límite de payload JSON, `x-powered-by` deshabilitado, headers seguros y rate limiting antes de salir a producción.
- [ ] `errorHandler.js` no expone detalles internos de base de datos al cliente en producción.
- [ ] `npm audit --omit=dev` revisado en `frontend/` y `backend/`.
