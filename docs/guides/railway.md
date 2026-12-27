# Railway — Despliegue del Backend

Railway hostea la API REST de MusicLearner (`backend/`, Node.js 20+ ESM + Express 4) con despliegue automático en cada `git push` a la rama conectada.

---

## 1. Configuración (`backend/railway.json`)

```json
{
  "$schema": "https://railway.app/railway.schema.json",
  "build": {
    "builder": "NIXPACKS"
  },
  "deploy": {
    "startCommand": "node src/index.js",
    "restartPolicyType": "ON_FAILURE",
    "restartPolicyMaxRetries": 3
  }
}
```

- **Root Directory en Railway:** `backend` (para detectar `backend/package.json` y `backend/railway.json`).
- **Builder:** Nixpacks instala dependencias automáticamente (`npm install`).
- **Start command:** `node src/index.js`.
- **Restart:** reintenta hasta 3 veces ante fallos inesperados.

---

## 2. Variables de Entorno en Railway

Se configuran en el dashboard privado de Railway (nunca en el repositorio):

| Variable | Descripción | Ejemplo / Notas |
| --- | --- | --- |
| `PORT` | Puerto HTTP | Railway lo inyecta automáticamente (fallback local: `3001`) |
| `SUPABASE_URL` | Project URL de Supabase | `https://<project-ref>.supabase.co` |
| `SUPABASE_KEY` | **Secret key** de Supabase (`sb_secret_...`) | **Nunca usar la Anon key** mientras RLS no tenga políticas públicas; exclusiva de servidor |
| `FRONTEND_URL` | Orígenes permitidos por CORS | Orígenes exactos separados por coma (ej. `https://tu-app.vercel.app,http://localhost:5173`), nunca `*` |

> *(Próxima fase de Login — [003-sistema-login.md](../requirements/003-sistema-login.md)):* se sumará `SUPABASE_ANON_KEY` (publishable key) en Railway para instanciar clientes por usuario con RLS activo.

---

## 3. Flujo de Despliegue y Verificación

1. Ejecutar verificaciones locales antes de subir:
   - `node --check` en `backend/src/**/*.js`
   - `npm audit --omit=dev` en `backend/`
2. Hacer `git push` a GitHub.
3. Railway reconstruye y reinicia el servicio automáticamente.
4. Verificar en producción:
   - `GET https://<tu-backend>.up.railway.app/api/health` → `200 OK`
   - Confirmar que los headers de seguridad (`helmet`, sin `X-Powered-By`) y el CORS hacia Vercel respondan correctamente.

---

## 4. Diferencias Local vs Producción

| Aspecto | Local | Railway (Producción) |
| --- | --- | --- |
| URL | `http://localhost:3001` | `https://<tu-servicio>.up.railway.app` |
| Comando | `npm.cmd run dev` (`--watch-path=src`) | `node src/index.js` |
| Variables de entorno | `backend/.env` (ignorado por Git) | Dashboard de Railway |
| Proxy inverso | Directo | Detrás de proxy (`app.set('trust proxy', 1)` activo para rate-limiting real) |
