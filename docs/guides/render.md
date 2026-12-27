# Render — Despliegue del Backend

Render hostea la API REST de MusicLearner (`backend/`, Node.js 20+ ESM + Express 4) en un **Web Service** con despliegue automático en cada `git push` a `main`.

---

## 1. Configuración del Web Service

| Campo | Valor |
| --- | --- |
| **Root Directory** | `backend` |
| **Runtime** | `Node` (`>= 20`) |
| **Branch** | `main` |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` (`node src/index.js`) |
| **Health Check Path** | `/api/health` |
| **Instance Type** | Free (\$0/mes) |

> **Nota sobre Free Tier (cold start):** tras 15 minutos sin tráfico, Render suspende la instancia y el primer request tarda ~20–40 segundos en despertar. MusicLearner absorbe ese lapso sin romper la UI gracias a la arquitectura híbrida con caché local.

---

## 2. Variables de Entorno en Render

Se configuran en el dashboard privado de Render (nunca en el repositorio; `PORT` lo inyecta Render automáticamente):

| Variable | Descripción | Ejemplo / Notas |
| --- | --- | --- |
| `NODE_ENV` | Entorno de ejecución | `production` (exige `SUPABASE_ANON_KEY` obligatoria al iniciar) |
| `SUPABASE_URL` | Project URL de Supabase | `https://<project-ref>.supabase.co` |
| `SUPABASE_KEY` | **Secret key** de Supabase (`sb_secret_...`) | Exclusiva de servidor (solo para `supabaseAdmin.auth.getUser(token)`) |
| `SUPABASE_ANON_KEY` | **Publishable key** de Supabase (`sb_publishable_...`) | Obligatoria en producción para instanciar `createUserClient(token)` bajo RLS |
| `FRONTEND_URL` | Orígenes permitidos por CORS | Orígenes exactos separados por coma sin barra final (ej. `https://music-learner-nu.vercel.app,http://localhost:5173`), nunca `*` |

---

## 3. Flujo de Despliegue y Verificación

1. Ejecutar verificaciones locales antes de subir:
   - `node --check` en `backend/src/**/*.js`
   - `npm audit --omit=dev` en `backend/`
2. Hacer `git push` a `main`.
3. Render reconstruye, valida `/api/health` y reemplaza la instancia automáticamente.
4. Verificar en producción:
   - `GET https://<tu-servicio>.onrender.com/api/health` → `200 OK`
   - `GET https://<tu-servicio>.onrender.com/api/songs` (sin token) → `401` (`Sesión inválida o expirada`)
   - `OPTIONS https://<tu-servicio>.onrender.com/api/songs` con `Origin` de Vercel → `Access-Control-Allow-Origin` exacto y `Content-Type,Authorization`.

---

## 4. Diferencias Local vs Producción

| Aspecto | Local | Render (Producción) |
| --- | --- | --- |
| URL | `http://localhost:3001` | `https://musiclearner.onrender.com` |
| Comando | `npm.cmd run dev` (`--watch-path=src`) | `npm start` (`node src/index.js`) |
| Variables de entorno | `backend/.env` (ignorado por Git) | Dashboard de Render |
| Proxy inverso | Directo | Detrás de proxy (`app.set('trust proxy', 1)` activo para rate-limiting real) |
