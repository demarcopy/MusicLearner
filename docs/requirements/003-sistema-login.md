# Requerimiento: Sistema de Login y Cuentas de Usuario

- **Estado:** Completado
- **Prioridad:** Alta
- **Roles involucrados:** PM, UX/UI, Ciberseguridad, Backend, Frontend *(Experto Musical: N/A — sin impacto en contenido teórico ni motor musical)*
- **Fecha de especificación:** 2026-12-27

---

## 1. Problema y Objetivo

### Problema actual
MusicLearner ya cuenta con backend REST (Express + Supabase) para persistir **Biblioteca** (`songs`), **Rutinas** (`routines`) y **Progreso de Teoría** (`theory_progress`). Sin embargo, hoy las tablas no tienen propietario (`user_id`) y los endpoints CRUD son públicos:
1. **Sin privacidad ni aislamiento:** todas las personas que abren la app comparten las mismas canciones, notas/acordes, rutinas y avance de teoría.
2. **Sin uso multi-dispositivo personal:** un guitarrista no puede practicar en su PC y continuar desde el celular con su propio repertorio y progreso.
3. **Brecha de seguridad en producción:** aunque RLS está habilitado en las 3 tablas, no existen políticas por usuario y el backend usa la Secret key (que bypassea RLS), exponiendo los datos a modificaciones no autorizadas.
4. **Riesgo en navegadores compartidos:** `progressService.js` sobrescribe la clave global `miProgresoTeoria` en `localStorage`, pudiendo mezclar datos si dos personas usan la misma PC.

### Objetivo
Incorporar un **Sistema de Login multi-usuario liviano, seguro y sin fricción** basado en **Supabase Auth + verificación JWT y RLS en el backend Express**, manteniendo intacto el principio central de MusicLearner: **entrar con la guitarra encima y usar toda la app al instante en Modo Invitado sin obligación de registrarse**.

---

## 2. Alcance

### Incluido en este MVP (Fase 1)
- **Modo Invitado por defecto (sin login wall):** uso completo de Biblioteca, Teoría, Gimnasio y Rutinas persistiendo en `localStorage` (`misCanciones`, `misRutinasMusicales`, `miProgresoTeoria`), con buscador de canciones (`/api/search` o fallback iTunes) público.
- **Registro e inicio de sesión con email y contraseña** (Supabase Auth) + validación de entradas y mensajes claros en español.
- **Recuperación de contraseña** ("¿Olvidaste tu contraseña?") mediante correo de restablecimiento y vista para definir la nueva clave.
- **Aislamiento real por usuario (`user_id` + RLS):** migración SQL `003_add_user_auth.sql` con `user_id UUID NOT NULL`, PK compuesta `(user_id, lesson_id)` en `theory_progress`, cuarentena segura de datos legados y políticas RLS por `auth.uid()`.
- **Defensa en profundidad en Express:** middleware `requireAuth` verificando el Bearer JWT con `supabaseAdmin.auth.getUser(token)` y ejecutando queries con cliente por usuario (`createUserClient(token)`) + `.eq('user_id', req.user.id)`.
- **Upgrade sin fricción (Migración + Merge sin pérdida):** endpoint `POST /api/sync/import` idempotente y pantalla de confirmación cuando el usuario se autentica teniendo datos locales previos.
- **Cierre de sesión limpio (PC compartida)** con aislamiento de claves `localStorage` (`ml_u_<userId>_*` vs claves de invitado).
- **Manejo de sesión expirada y comportamiento offline autenticado** con degradación segura y 3 estados claros en `SyncStatusPill`.
- **UI estilo Wonder Blocks (Claro/Oscuro, CSS vanilla):** control de cuenta en `Navbar`, ruta dedicada `/acceso` (con alias `/login` y `/recuperar`) y banner discreto de sesión expirada.

### Fuera de alcance (para iteraciones futuras)
- Proveedores OAuth sociales (Google, GitHub, Apple).
- Inicio de sesión sin contraseña (*Magic Links* / OTP por SMS).
- Autenticación en dos pasos (2FA / MFA).
- Perfil avanzado (foto/avatar personalizado, nombre público, cambio de email o eliminación autoservicio de cuenta — Fase 2: *"Mi cuenta"*).
- Funciones sociales (compartir rutinas, repertorios públicos o modo profesor–alumno).
- Sincronización en tiempo real por WebSockets entre pestañas/dispositivos.

---

## 3. Regla Crítica de Producto: Modo Invitado, Migración y Cierre de Sesión

### 3.1 Modo Invitado (sin cuenta)
- Al abrir MusicLearner sin sesión activa, el usuario ingresa directamente a la app en **Modo Invitado** (nunca hay muro de registro obligatorio).
- `songsService`, `routinesService` y `progressService` leen y escriben únicamente en las claves de invitado en `localStorage` (`misCanciones`, `misRutinasMusicales`, `miProgresoTeoria`) **sin invocar** `/api/songs`, `/api/routines` ni `/api/progress`.
- `/api/health` y `/api/search` permanecen públicos para que el buscador de canciones funcione online también en Modo Invitado.

### 3.2 Migración y Merge sin pérdida al autenticarse
Al completar registro o inicio de sesión, el frontend inspecciona si hay datos locales en las claves de invitado:
- **Sin datos locales:** redirige directo a la vista de origen (`from` o `/`) cargando los datos de la cuenta desde la nube.
- **Con datos locales:** muestra una pantalla de confirmación dentro de `/acceso` detallando qué se encontró (*"Encontramos X canciones, Y rutinas y Z pasos de teoría en este dispositivo"*) con dos acciones explícitas:
  1. **Importar y sincronizar con mi cuenta** (botón primario → invoca `POST /api/sync/import`).
  2. **Descartar datos locales y usar solo mi cuenta** (`.btn-quiet` → limpia claves de invitado sin tocar la nube).
- **Política de merge sin pérdida (ejecutada en servidor, scoped a `req.user.id`):**
  - **Canciones (`songs`):** clave normalizada `${title.trim().toLowerCase()}::${artist.trim().toLowerCase()}`.
    - No existe en nube → se inserta.
    - Existe en nube con `content` vacío y local tiene notas → se actualiza con notas locales.
    - Existe con notas iguales o local vacío → se omite (sin duplicar).
    - Existe con notas distintas → se conservan ambas concatenando las locales con separador `\n\n--- Notas importadas del dispositivo ---\n`.
  - **Rutinas (`routines`):** clave normalizada `name.trim().toLowerCase()`.
    - No existe en nube → se inserta.
    - Existe con exactamente las mismas fases y duraciones → se omite (idempotente).
    - Existe con igual nombre pero fases distintas → se inserta agregando sufijo `" (local)"` al nombre.
  - **Progreso de Teoría (`theory_progress`):** unión por `(user_id, lesson_id)` con `completed = cloud.completed || local.completed` y `best_score = Math.max(cloud.best_score, local.best_score)`.
- Solo tras confirmación exitosa del servidor (`200 OK`) se limpian las claves de invitado. Si falla la red, los datos locales se conservan intactos para reintentar.

### 3.3 Aislamiento de `localStorage` y Cierre de Sesión (PC compartida)
- **Claves separadas:**
  - Invitado: `misCanciones`, `misRutinasMusicales`, `miProgresoTeoria`.
  - Caché offline autenticado: `ml_u_${userId}_songs`, `ml_u_${userId}_routines`, `ml_u_${userId}_progress` (y cola de cambios offline `ml_u_${userId}_pending`).
- **Al cerrar sesión (`Cerrar sesión` en `Navbar`):**
  1. Si existen cambios offline pendientes de subir, pedir confirmación explícita para evitar pérdida accidental.
  2. Ejecutar `supabase.auth.signOut()`.
  3. Eliminar todas las claves `ml_u_*` del usuario que sale y resetear el estado React en memoria.
  4. Preservar únicamente preferencias de dispositivo no sensibles (`musiclearnerTheme`).
  5. Retornar a **Modo Invitado** limpio sin exponer ningún dato de la cuenta anterior.

---

## 4. Historias de Usuario y Criterios de Aceptación

### Historia 1: Uso inmediato en Modo Invitado (sin cuenta)
> Como guitarrista que recién entra a MusicLearner, quiero usar Biblioteca, Teoría, Gimnasio y Rutinas al instante sin registrarme para poder practicar sin fricción.

**Criterios de aceptación:**
- [x] `/`, `/teoria`, `/practica` y `/rutinas` funcionan sin redirección forzada a `/acceso`.
- [x] Operaciones CRUD en Biblioteca, Rutinas y progreso de Teoría persisten en `localStorage` sin llamar a `/api/songs`, `/api/routines` ni `/api/progress`.
- [x] El buscador de canciones (`/api/search` o fallback iTunes) funciona normalmente sin sesión.
- [x] `SyncStatusPill` muestra **`Modo invitado (local)`** y `Navbar` muestra la acción discreta **`Iniciar sesión`**.

### Historia 2: Registro de nueva cuenta
> Como guitarrista, quiero crear una cuenta con email y contraseña para sincronizar mi repertorio, rutinas y progreso entre dispositivos.

**Criterios de aceptación:**
- [x] En `/acceso` (pestaña **Crear cuenta**) se solicita email, contraseña (mín. 8 caracteres) y confirmación, con control para mostrar/ocultar contraseña.
- [x] Errores de validación se muestran inline en español antes de enviar; durante el envío el botón se deshabilita (`Creando cuenta...`).
- [x] Si Supabase requiere verificación por correo, se muestra confirmación clara en español (incluyendo revisar spam).
- [x] Si autentica de inmediato sin datos locales, redirige a la vista de origen con estado **`Sincronizado en la nube`**.
- [x] Errores del proveedor o del servidor se muestran en español sin exponer detalles técnicos ni stack traces.

### Historia 3: Inicio de sesión y aislamiento multi-usuario
> Como guitarrista con cuenta, quiero iniciar sesión desde cualquier dispositivo y ver exclusivamente mis propios datos.

**Criterios de aceptación:**
- [x] En `/acceso` (pestaña **Iniciar sesión**) se autentica con email y contraseña mediante un único botón primario.
- [x] Al autenticarse, solo se cargan y modifican las canciones, rutinas y progreso de ese `user_id` (garantizado por middleware Express + políticas RLS de `003_add_user_auth.sql` aplicadas en Supabase).
- [x] Credenciales incorrectas devuelven mensaje genérico (*"Email o contraseña incorrectos."*) sin revelar si el email existe.
- [x] Al recargar la página (F5), la sesión válida se restaura automáticamente.
- [x] Navegar a `/acceso` ya autenticado redirige a `/` (o a la vista previa).

### Historia 4: Migración y merge de datos locales al autenticarse
> Como guitarrista que empezó en Modo Invitado, quiero importar mis canciones, rutinas y avances locales al crear cuenta o iniciar sesión sin perder nada.

**Criterios de aceptación:**
- [x] Si hay datos en claves de invitado al autenticarse, aparece la confirmación detallando cantidades detectadas por categoría.
- [x] Al confirmar **Importar y sincronizar**, `POST /api/sync/import` aplica la política de merge sin pérdida e idempotente (repetir la petición no genera duplicados).
- [x] Si falla la red durante la importación, los datos locales no se borran y se puede reintentar.
- [x] Al elegir **Descartar datos locales**, se eliminan los datos invitados y se cargan solo los de la nube.
- [x] Si no hay datos locales, el paso de importación se omite por completo.

### Historia 5: Recuperación de contraseña olvidada
> Como guitarrista que olvidó su clave, quiero restablecerla por email para recuperar el acceso a mi cuenta.

**Criterios de aceptación:**
- [x] En `/acceso` existe el enlace **`¿Olvidaste tu contraseña?`** que lleva al formulario de recuperación.
- [x] Al enviar un email válido se muestra siempre el mensaje neutral *"Si existe una cuenta con ese correo, te enviamos un enlace para restablecer tu contraseña."* (anti-enumeración).
- [x] El enlace del correo abre la vista de nueva contraseña (`/recuperar` / evento `PASSWORD_RECOVERY`), valida mínimo 8 caracteres + confirmación y guarda la nueva clave.
- [x] Enlaces vencidos o inválidos muestran error accionable para solicitar uno nuevo.

### Historia 6: Cierre de sesión seguro y sesión expirada
> Como guitarrista en una PC compartida, quiero cerrar sesión sin dejar rastro de mis datos y recibir un aviso claro si mi sesión vence.

**Criterios de aceptación:**
- [x] **Cerrar sesión** desde el menú de usuario en `Navbar` invalida la sesión, elimina `ml_u_*` de `localStorage`, limpia el estado en memoria y conserva `musiclearnerTheme`.
- [x] Si hay cambios offline pendientes de subir, solicita confirmación explícita antes de borrar la caché local.
- [x] Ante un `401` irrecuperable (tras 1 intento automático de `refreshSession`), se muestra el banner no bloqueante *"Tu sesión venció..."* con enlace directo a `/acceso`.

### Historia 7: Comportamiento offline con sesión iniciada
> Como guitarrista autenticado que ensaya sin internet, quiero seguir usando mi repertorio, rutinas y teoría con claridad sobre mi estado de conexión.

**Criterios de aceptación:**
- [x] Si el backend no responde con sesión activa, las pantallas cargan el snapshot cacheado de la cuenta (`ml_u_${userId}_*`).
- [x] `SyncStatusPill` cambia a **`Sin conexión (guardado local)`** (estilo `--warn-*`).
- [x] Las ediciones locales realizadas sin conexión se guardan en caché del usuario y se sincronizan al recuperar conexión (`syncPendingUserCache` vía `POST /api/sync/import`).

---

## 5. Arquitectura Técnica y Seguridad (Backend + Supabase)

### 5.1 Decisión de Arquitectura: Supabase Auth + Defensa en Profundidad en Express
Se elige **Supabase Auth** frente a autenticación custom en Express (bcrypt + JWT propio):
- **Seguridad:** GoTrue gestiona hashing, rotación de refresh tokens con detección de reuso, revocación y flujos de recuperación sin riesgo de errores criptográficos propios.
- **Costo $0:** incluido en Supabase Free Tier (hasta 50.000 MAU); mantiene el stack Vercel + Railway + Supabase sin servicios extra.
- **RLS nativo:** `auth.uid()` funciona directamente en PostgreSQL.
- **Defensa en profundidad en `backend/src/db.js`:**
  - `supabaseAdmin` (`SUPABASE_KEY` secret): usado **exclusivamente** para verificar tokens en `requireAuth` (`supabaseAdmin.auth.getUser(token)`).
  - `createUserClient(accessToken)` (`SUPABASE_ANON_KEY` publishable + header `Authorization: Bearer <token>` con `persistSession: false`): usado en **todas las queries CRUD** de `songs`, `routines`, `progress` y `sync`. Así PostgreSQL aplica RLS además del filtro explícito `.eq('user_id', req.user.id)` en cada ruta.

> **Nota operativa (Supabase Free SMTP):** el mailer integrado de Supabase Free tiene límite bajo (~2 emails/h). Antes de abrir registros públicos con confirmación obligatoria y reset de clave, configurar un SMTP gratuito (ej. Resend) en Supabase Auth y definir `Site URL` + `Redirect URLs` exactas (`https://<dominio-vercel>` y `http://localhost:5173`, sin wildcards abiertos).

### 5.2 Migración SQL Incremental (`backend/src/migrations/003_add_user_auth.sql`)
Cambios clave de esquema (script idempotente en transacción `BEGIN ... COMMIT`):
1. Agregar `user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE` a `songs`, `routines` y `theory_progress`.
2. **Cuarentena segura de datos legados (`user_id IS NULL`):** copiar filas preexistentes a `legacy_songs_backup`, `legacy_routines_backup` y `legacy_theory_progress_backup` (todas con `ENABLE ROW LEVEL SECURITY` y **sin políticas**, inaccesibles desde `anon`/`authenticated`), y luego eliminar las huérfanas de las tablas activas. *(El administrador podrá reclamarlas manualmente vía SQL Editor asignando su UUID y luego borrar las tablas `legacy_*_backup`.)*
3. Endurecer `ALTER COLUMN user_id SET NOT NULL` en las 3 tablas.
4. Migrar la Primary Key de `theory_progress` de `(lesson_id)` a **PK compuesta `(user_id, lesson_id)`**.
5. Crear índices compuestos `idx_songs_user_created (user_id, created_at DESC)` e `idx_routines_user_created (user_id, created_at DESC)` *(la PK `(user_id, lesson_id)` ya indexa `theory_progress`)*.
6. Crear políticas RLS explícitas (`SELECT`, `INSERT`, `UPDATE` con `USING` + `WITH CHECK`, y `DELETE`) para rol `authenticated` usando `(SELECT auth.uid()) = user_id` (InitPlan caching en PostgreSQL).

### 5.3 Middleware `requireAuth`, Matriz de Rutas y Contratos REST

**Middleware `backend/src/middleware/requireAuth.js`:**
- Exige `Authorization: Bearer <jwt>` (largo máx. `4096` bytes, formato 3 segmentos Base64URL).
- Valida vía `supabaseAdmin.auth.getUser(token)` (soporta rotación JWKS y revocación en tiempo real).
- Fallo → `401` + `WWW-Authenticate: Bearer` + `{ error: 'Sesión inválida o expirada' }` (sin filtrar causa interna ni loguear el token).
- Éxito → adjunta `req.user = { id, email }` y `req.supabase = createUserClient(token)`.

**Matriz de endpoints y límites (`backend/src/index.js`):**

| Ruta | Acceso | Middlewares | Rate Limit | Límite JSON |
| --- | --- | --- | --- | --- |
| `GET /api/health` | Público | `generalLimiter` | 120/min por IP | 50kb |
| `GET /api/search` | Público | `generalLimiter`, `searchLimiter` | 20/min por IP | 50kb |
| `/api/songs/*` | Protegido | `generalLimiter`, `requireAuth`, `writeLimiter` | 30 escrituras/min por `user.id` | 50kb |
| `/api/routines/*` | Protegido | `generalLimiter`, `requireAuth`, `writeLimiter` | 30 escrituras/min por `user.id` | 50kb |
| `/api/progress/*` | Protegido | `generalLimiter`, `requireAuth`, `writeLimiter` | 30 escrituras/min por `user.id` | 50kb |
| `POST /api/sync/import` | Protegido | `generalLimiter`, `requireAuth`, `syncLimiter` | 5 req / 15 min por `user.id` | 200kb (montado antes del parser global de 50kb) |

**Hardening adicional detectado en auditoría:**
- **CORS:** declarar explícitamente `methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']`, `allowedHeaders: ['Content-Type', 'Authorization']`, `credentials: false`, `maxAge: 600`.
- **Prevención IDOR y enumeración:** nunca leer `user_id` del body/query/params; en `GET/PUT/DELETE /:id` distinguir `error.code === 'PGRST116'` → `404` (nunca `403` para UUIDs ajenos) y propagar otros errores al `errorHandler` (`500` genérico).
- **Validación `routines.js` `PUT /:id`:** exigir `name` y `durationMinutes` válidos en cada item cuando se envíe `exercises`.
- **Validación `POST /api/sync/import`:** `songs` (máx. 50, `content` máx. 20.000 chars), `routines` (máx. 20, `exercises` 1..30), `progress` (máx. 100, `lessonId` regex `/^[a-z0-9_-]{1,60}$/i`, `bestScore` 0..100); devuelve `{ imported: { songs, routines, progress }, skipped: { songs, routines } }`.
- **Headers de seguridad frontend (`frontend/vercel.json`):** `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` y CSP acotada a `'self'`, API Railway, Supabase Auth e `https://itunes.apple.com` (mitigación XSS al usar sesión en `localStorage`).

### 5.4 Variables de Entorno
- **`backend/.env` / Railway:** `PORT`, `SUPABASE_URL`, `SUPABASE_KEY` *(secret, solo servidor)*, `SUPABASE_ANON_KEY` *(publishable, para `createUserClient`)*, `FRONTEND_URL`.
- **`frontend/.env` / Vercel:** `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` *(solo publishable, nunca secret key)*.

---

## 6. Diseño UX/UI (Wonder Blocks · Claro/Oscuro · CSS Vanilla)

Todas las pantallas y controles usan exclusivamente tokens de [index.css](../../frontend/src/index.css) sin frameworks CSS externos.

- **`Navbar.jsx`:**
  - *Modo Invitado:* botón neutro `.btn-quiet` compacto **`Iniciar sesión`** junto al toggle de tema (sin competir con el CTA primario verde de cada página).
  - *Autenticado:* chip compacto con avatar circular (inicial en `--primary-soft`/`--primary-color`) + prefijo de email truncado en desktop (solo avatar en `≤ 780px`) que despliega un menú accesible (`Escape` y click externo) con email completo, estado de sync y **`Cerrar sesión`** (hover `--danger-bg`/`--danger-text`).
- **Pantalla `/acceso` (alias `/login` y `/recuperar`):**
  - Tarjeta única centrada (`max-width: 420px`) con selector segmentado `Iniciar sesión | Crear cuenta`, `<label>` visibles, toggle `Mostrar/Ocultar` contraseña, enlace `¿Olvidaste tu contraseña?`, un único botón primario verde por vista, link `← Seguir en modo invitado` y alertas semánticas (`--danger-*`, `--primary-soft`, `--warn-*`).
  - Reutiliza la misma tarjeta para la vista de confirmación de migración de datos locales post-login.
- **`SyncStatusPill` estandarizado (3 estados) en `Library`, `Theory` y `Routines`:**
  1. **Invitado:** `Modo invitado (local)` — fondo `--card-bg`, borde `--border-subtle`, texto `--text-secondary`.
  2. **Online autenticado:** `Sincronizado en la nube` — fondo `--primary-soft`, borde `--primary-border`, texto `--primary-color`.
  3. **Offline autenticado:** `Sin conexión (guardado local)` — fondo `--warn-bg`, borde `--warn-border`, texto `--warn-text`.
- **Banner de sesión expirada:** franja discreta debajo del Navbar (`.session-banner`, tonos `--warn-*`) con acceso directo a `/acceso` y botón de cierre.

---

## 7. Notas por Rol y Secuencia de Implementación

1. **Backend + Ciberseguridad (`backend-dev` + `security-expert`):**
   - Actualizar `backend/.env.example`, `db.js`, `middleware/requireAuth.js`, `middleware/errorHandler.js` y CORS/limiters en `index.js`.
   - Ejecutar `003_add_user_auth.sql` en Supabase y verificar políticas RLS con petición directa `anon` sin JWT (debe devolver `[]`).
   - Actualizar `routes/songs.js`, `routes/routines.js`, `routes/progress.js` y crear `routes/sync.js`.
   - Validar los 8 casos de prueba de seguridad (401 sin token, 401 token inválido, anti-IDOR `user_id` en body, 404 entre Usuario A y B, PK compuesta en `theory_progress`, idempotencia de `/api/sync/import`, `node --check`, `npm audit`).
2. **Frontend + UX/UI (`frontend-dev` + `ux-ui-designer`):**
   - Instalar `@supabase/supabase-js` en `frontend/`, crear `supabaseClient.js` y `authService.js`.
   - Actualizar `api.js` (Bearer token + 1 retry con `refreshSession` ante `401`) y adaptar `songsService.js`, `routinesService.js`, `progressService.js` a los 3 modos + claves aisladas `ml_u_${userId}_*`.
   - Crear `SyncStatusPill.jsx`, `Auth.jsx` + `Auth.css`, actualizar `Navbar.jsx`, `App.jsx`, `Library.jsx`, `Theory.jsx`, `Routines.jsx` y agregar headers de seguridad en `frontend/vercel.json`.
   - Verificar `npm run lint`, `npm run build`, contraste Claro/Oscuro WCAG AA y responsive móvil (`360px`–`1400px`).
3. **Cierre y Auditoría (`security-expert` + PM):**
   - Comprobar cada criterio de aceptación end-to-end (invitado, registro, login, merge sin pérdida, reset de clave, PC compartida/logout y modo offline autenticado).
