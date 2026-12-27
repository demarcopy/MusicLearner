# Arquitectura del Sistema — MusicLearner

MusicLearner es una aplicación web **full-stack híbrida (online-first con fallback automático offline)** orientada a guitarristas. Combina un frontend ligero en **React 19 + Vite 8** con una API REST en **Node.js/Express 4** conectada a **Supabase (PostgreSQL)**.

---

## 1. Vista General

```text
┌──────────────────────────────────────────────────────────────────────┐
│                      Navegador (Vercel / Local)                      │
│  React 19 + React Router v7 + @supabase/supabase-js + Web Audio/SVG  │
│  ├── Invitado             ──► localStorage (claves de invitado)      │
│  ├── Autenticado Online   ──► API REST con Bearer JWT                │
│  └── Autenticado Offline  ──► Caché aislada ml_u_<userId>_*          │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ HTTPS / CORS / Bearer JWT
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│                   Backend API (Render / Express 4)                   │
│  helmet · rate-limit · requireAuth (JWT) · express-validator         │
│  ├── /api/health      → Público (Healthcheck)                        │
│  ├── /api/search      → Público (Proxy iTunes Search API)            │
│  ├── /api/songs       → Protegido (CRUD Biblioteca por user_id)      │
│  ├── /api/routines    → Protegido (CRUD Rutinas por user_id)         │
│  ├── /api/progress    → Protegido (Progreso Teoría por user_id)      │
│  └── /api/sync/import → Protegido (Merge sin pérdida desde invitado) │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ supabaseAdmin (auth) + createUserClient (RLS)
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│                  Supabase (PostgreSQL + Auth + RLS)                  │
│  Políticas RLS por (SELECT auth.uid()) = user_id                     │
│  ├── songs           (001 + 003_add_user_auth.sql)                   │
│  ├── routines        (001 + 003_add_user_auth.sql)                   │
│  └── theory_progress (002 + 003_add_user_auth.sql)                   │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 2. Stack Tecnológico

| Capa | Tecnología | Propósito |
| --- | --- | --- |
| **Frontend UI** | React 19 + React Router DOM v7 | SPA con estado local por página (sin Redux ni Context global) |
| **Build & Lint** | Vite 8 + ESLint 9 (flat config) | Desarrollo rápido, bundling y verificación estricta de hooks |
| **Teoría Musical** | `@tonaljs/tonal` v4 | Cómputo de notas, intervalos, escalas, acordes y quizzes dinámicos |
| **Audio** | Web Audio API (`audioEngine.js`) | Síntesis en vivo de notas, acordes, intervalos, compases, ritmos y rasgueos |
| **Gráficos** | SVG paramétrico inline | `Fretboard` horizontal escalable, `ChordDiagram` vertical y 13 íconos `UnitIllustration` |
| **Estilos** | CSS Vanilla + Tokens Semánticos | Modo Claro por defecto + Modo Oscuro (*Wonder Blocks*), layout `1400px` |
| **Backend** | Node.js 20+ (ESM) + Express 4 | API REST, validaciones, proxy musical y control de acceso |
| **Autenticación** | Supabase Auth (`@supabase/supabase-js`) | Registro/login/recuperación + validación Bearer JWT en Express + RLS |
| **Base de Datos** | Supabase (PostgreSQL) | Persistencia relacional multi-usuario con RLS por `auth.uid()` |
| **Despliegue** | Vercel (frontend) + Render (backend) | Hosting automatizado desde GitHub (\$0/mes) |

---

## 3. Estructura del Repositorio

```text
MusicLearner/
├── AGENTS.md                        # Reglas e instrucciones para agentes IA
├── README.md                        # Guía rápida de instalación y uso
├── .agents/skills/                  # 7 skills especializados (PM, Música, UX/UI, Dev, Seguridad, Docs)
├── docs/                            # Documentación del proyecto (ver docs/README.md)
├── frontend/
│   ├── vercel.json                  # Rewrites SPA + headers de seguridad HTTP
│   └── src/
│       ├── main.jsx                 # Entry point + carga inicial de tema Claro/Oscuro
│       ├── index.css                # Tokens Claro/Oscuro + tokens de layout (1400px / 740px)
│       ├── App.jsx / App.css        # Router, banner de sesión, Navbar y estilos globales
│       ├── data/
│       │   ├── theoryCurriculum.js  # 4 Cursos, 13 Módulos y generadores de quiz
│       │   └── practicePatterns.js  # Patrones de arañas y 5 cajas pentatónicas
│       ├── utils/
│       │   ├── musicNotes.js        # Cuerdas estándar, traducciones ES y cálculo de trastes
│       │   ├── audioEngine.js       # Motor de síntesis Web Audio API
│       │   └── wakeLock.js          # Screen Wake Lock para Modo Atril
│       ├── services/
│       │   ├── supabaseClient.js    # Cliente Supabase Auth (publishable key)
│       │   ├── authService.js       # Estado de sesión, login/registro/logout/reset
│       │   ├── syncService.js       # Aislamiento ml_u_<userId>_* y merge POST /api/sync/import
│       │   ├── api.js               # Cliente HTTP con Bearer JWT + retry 401
│       │   ├── songsService.js      # CRUD canciones (3 modos) + búsqueda iTunes
│       │   ├── routinesService.js   # CRUD rutinas (3 modos)
│       │   └── progressService.js   # Progreso de teoría (3 modos)
│       ├── components/
│       │   ├── Navbar.jsx           # Navegación superior + menú de cuenta + toggle 🌙/☀️
│       │   ├── SyncStatusPill.jsx   # Indicador de 3 estados (invitado / nube / offline)
│       │   ├── Fretboard.jsx/.css   # Diapasón SVG horizontal interactivo y escalable
│       │   ├── ChordDiagram.jsx/.css# Diagrama SVG vertical de acordes (50 shapes + cejillas)
│       │   ├── UnitIllustration.jsx # 13 ilustraciones SVG minimalistas
│       │   ├── TheoryWidgets.jsx    # Despachador de widgets interactivos por lección
│       │   ├── widgets/             # ChordsWidgets, ScalesHarmonyWidgets, ReadingWidgets
│       │   └── TheoryQuiz.jsx       # Motor de desafíos (opción múltiple, audio y diapasón)
│       └── pages/
│           ├── Library.jsx          # `/` — Biblioteca en 2 columnas (buscador + repertorio)
│           ├── Theory.jsx/.css      # `/teoria` — Academia (Cursos → Módulos → Modo Foco + Labs)
│           ├── Practice.jsx         # `/practica` — Gimnasio con metrónomo BPM y visor óptico
│           ├── Routines.jsx         # `/rutinas` — Dashboard, Constructor y Reproductor
│           └── Auth.jsx/.css        # `/acceso`, `/login`, `/recuperar` — Acceso y migración
└── backend/
    └── src/
        ├── index.js                 # Express + helmet + CORS + rate-limit + requireAuth + routers
        ├── db.js                    # supabaseAdmin (auth) + createUserClient (RLS por JWT)
        ├── middleware/
        │   ├── requireAuth.js       # Validación Bearer JWT vía Supabase Auth
        │   └── errorHandler.js      # Manejo centralizado de errores (400/401/403/413/500)
        ├── migrations/
        │   ├── 001_create_tables.sql
        │   ├── 002_create_theory_progress.sql
        │   └── 003_add_user_auth.sql
        └── routes/
            ├── songs.js             # CRUD /api/songs (scoped por req.user.id)
            ├── routines.js          # CRUD /api/routines (scoped por req.user.id)
            ├── progress.js          # GET/PUT /api/progress (scoped por req.user.id)
            ├── sync.js              # POST /api/sync/import (merge idempotente)
            └── search.js            # Proxy público GET /api/search (iTunes Search API)
```

---

## 4. Flujo de Datos y Estrategia Online-First

1. **Arquitectura de 3 modos (Invitado / Autenticado Online / Autenticado Offline):**
   - **Modo Invitado (sin sesión):** `songsService`, `routinesService` y `progressService` operan sobre `localStorage` (`misCanciones`, `misRutinasMusicales`, `miProgresoTeoria`) sin invocar endpoints privados.
   - **Autenticado Online:** `api.js` adjunta `Authorization: Bearer <jwt>` (con 1 reintento vía `refreshSession` ante `401`) y actualiza snapshots aislados en `ml_u_${userId}_*`. Al autenticarse con datos invitados previos, `/acceso` ofrece migración sin pérdida vía `POST /api/sync/import`.
   - **Autenticado Offline:** ante fallo de red/timeout (`8s`), los servicios degradan al caché `ml_u_${userId}_*`, marcan cambios pendientes y los sincronizan al recuperar conexión (`syncPendingUserCache`). Al cerrar sesión se limpian todas las claves `ml_u_${userId}_*` conservando `musiclearnerTheme`.
2. **Búsqueda musical (`/api/search`):**
   - Endpoint público con lista blanca fija a `https://itunes.apple.com/search`, timeout de 8s y rate limit de 20 req/min.
   - Si el backend está offline, `songsService.js` consulta directamente la API pública de iTunes desde el navegador.
3. **Referencia del sistema de cuentas:**
   - Especificación y criterios de aceptación completos en [003-sistema-login.md](./requirements/003-sistema-login.md).

---

## 5. Controles de Seguridad Vigentes

- **Headers y superficie HTTP:** `helmet()`, `app.disable('x-powered-by')`, `trust proxy = 1`, `query parser = 'simple'`, `express.json({ limit: '50kb' })` (y `200kb` acotado únicamente a `POST /api/sync/import`), más headers de seguridad en `frontend/vercel.json`.
- **Autenticación y defensa en profundidad:** middleware `requireAuth` verifica Bearer JWT contra `supabaseAdmin.auth.getUser(token)` y construye `req.supabase = createUserClient(token)` para ejecutar todas las queries bajo RLS por `auth.uid()` + `.eq('user_id', req.user.id)`.
- **Rate limiting:** 120 req/min general por IP, 20 req/min por IP en `/api/search`, 30 escrituras/min por `user.id` en CRUD protegidos y 5 req/15 min por `user.id` en `/api/sync/import`.
- **CORS explícito:** solo permite orígenes listados en `FRONTEND_URL`, con `methods`, `allowedHeaders: ['Content-Type', 'Authorization']`, `credentials: false` y `maxAge: 600`.
- **Validación de entrada y anti-IDOR:** `express-validator` en parámetros/body; `user_id` siempre deriva de `req.user.id` y UUIDs inexistentes o ajenos devuelven `404` (sin enumeración).
- **Errores sin fuga interna:** `errorHandler.js` oculta stack traces y detalles de PostgreSQL devolviendo mensajes genéricos en errores 401/403/5xx.
- **Base de datos y secretos:** `ENABLE ROW LEVEL SECURITY` con políticas por `auth.uid()` en todas las tablas; `SUPABASE_KEY` (Secret key) vive únicamente en `backend/.env` / Render; `frontend/` solo usa `VITE_SUPABASE_ANON_KEY` (publishable) y `frontend/vercel.json` declara `Content-Security-Policy` acotada a producción.

---

## 6. Referencias Relacionadas

- [Guía de Supabase y Migraciones](./guides/supabase.md)
- [Guía de Despliegue en Render](./guides/render.md)
- [Sistema de Diseño (Wonder Blocks)](./guides/design-system.md)
- [Tablero de Requerimientos](./README.md#tablero-de-requerimientos-docsrequirements)
