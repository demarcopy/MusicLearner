# Arquitectura del Sistema — MusicLearner

MusicLearner es una aplicación web **full-stack híbrida (online-first con fallback automático offline)** orientada a guitarristas. Combina un frontend ligero en **React 19 + Vite 8** con una API REST en **Node.js/Express 4** conectada a **Supabase (PostgreSQL)**.

---

## 1. Vista General

```text
┌──────────────────────────────────────────────────────────────────────┐
│                      Navegador (Vercel / Local)                      │
│  React 19 + React Router v7 + @tonaljs/tonal + Web Audio + SVG       │
│  ├── Online  ──► API REST (Railway / localhost:3001)                 │
│  └── Offline ──► Fallback automático a localStorage                  │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ HTTPS / CORS
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│                   Backend API (Railway / Express 4)                  │
│  helmet · rate-limit · express.json(50kb) · express-validator        │
│  ├── /api/health    → Healthcheck                                    │
│  ├── /api/songs     → CRUD Biblioteca                                │
│  ├── /api/routines  → CRUD Rutinas                                   │
│  ├── /api/progress  → Progreso Academia de Teoría                    │
│  └── /api/search    → Proxy acotado a iTunes Search API              │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │ @supabase/supabase-js (Secret key)
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│                       Supabase (PostgreSQL)                          │
│  RLS habilitado en todas las tablas                                  │
│  ├── songs           (001_create_tables.sql)                         │
│  ├── routines        (001_create_tables.sql)                         │
│  └── theory_progress (002_create_theory_progress.sql)                │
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
| **Base de Datos** | Supabase (PostgreSQL) | Persistencia relacional con RLS habilitado |
| **Despliegue** | Vercel (frontend) + Railway (backend) | Hosting automatizado desde GitHub |

---

## 3. Estructura del Repositorio

```text
MusicLearner/
├── AGENTS.md                        # Reglas e instrucciones para agentes IA
├── README.md                        # Guía rápida de instalación y uso
├── .agents/skills/                  # 6 skills especializados (PM, Música, UX/UI, Dev, Seguridad)
├── docs/                            # Documentación del proyecto (ver docs/README.md)
├── frontend/
│   ├── vercel.json                  # Rewrites SPA para React Router
│   └── src/
│       ├── main.jsx                 # Entry point + carga inicial de tema Claro/Oscuro
│       ├── index.css                # Tokens Claro/Oscuro + tokens de layout (1400px / 740px)
│       ├── App.jsx / App.css        # Router, Navbar y estilos globales de páginas
│       ├── data/
│       │   └── theoryCurriculum.js  # 4 Cursos, 13 Módulos y generadores de quiz
│       ├── utils/
│       │   ├── musicNotes.js        # Cuerdas estándar, traducciones ES y cálculo de trastes
│       │   └── audioEngine.js       # Motor de síntesis Web Audio API
│       ├── services/
│       │   ├── api.js               # Cliente HTTP + detección online/offline
│       │   ├── songsService.js      # CRUD canciones + búsqueda iTunes con fallback
│       │   ├── routinesService.js   # CRUD rutinas con fallback
│       │   └── progressService.js   # Progreso de teoría con fallback
│       ├── components/
│       │   ├── Navbar.jsx           # Navegación superior + toggle 🌙/☀️
│       │   ├── Fretboard.jsx/.css   # Diapasón SVG horizontal interactivo y escalable
│       │   ├── ChordDiagram.jsx/.css# Diagrama SVG vertical de acordes
│       │   ├── UnitIllustration.jsx # 13 ilustraciones SVG minimalistas
│       │   ├── TheoryWidgets.jsx    # Widgets interactivos por lección
│       │   └── TheoryQuiz.jsx       # Motor de desafíos (opción múltiple, audio y diapasón)
│       └── pages/
│           ├── Library.jsx          # `/` — Biblioteca en 2 columnas (buscador + repertorio)
│           ├── Theory.jsx/.css      # `/teoria` — Academia (Cursos → Módulos → Modo Foco + Labs)
│           ├── Practice.jsx         # `/practica` — Gimnasio con metrónomo BPM y visor óptico
│           └── Routines.jsx         # `/rutinas` — Dashboard, Constructor y Reproductor
└── backend/
    ├── railway.json                 # Configuración Nixpacks para Railway
    └── src/
        ├── index.js                 # Express + helmet + CORS + rate-limit + routers
        ├── db.js                    # Cliente Supabase (validación estricta de env)
        ├── middleware/
        │   └── errorHandler.js      # Manejo centralizado de errores (400 / 413 / 500)
        ├── migrations/
        │   ├── 001_create_tables.sql
        │   └── 002_create_theory_progress.sql
        └── routes/
            ├── songs.js             # CRUD /api/songs
            ├── routines.js          # CRUD /api/routines
            ├── progress.js          # GET/PUT /api/progress
            └── search.js            # Proxy GET /api/search (iTunes Search API)
```

---

## 4. Flujo de Datos y Estrategia Online-First

1. **Online-first con degradación transparente:**
   - `frontend/src/services/api.js` intenta conectarse al backend (`VITE_API_URL` o `http://localhost:3001`) con timeout de 8 segundos.
   - Si responde, las operaciones se persisten en Supabase y se actualiza `isBackendOnline() = true`.
   - Si el backend no responde o no hay red, `api()` devuelve `null` y los servicios degradan automáticamente a `localStorage` (`misCanciones`, `misRutinasMusicales`, `miProgresoTeoria`).
2. **Búsqueda musical (`/api/search`):**
   - El backend consulta `https://itunes.apple.com/search` (lista blanca fija, `AbortSignal.timeout(8000)`, rate limit 20 req/min).
   - Si el backend está offline, `songsService.js` consulta directamente la API pública de iTunes desde el navegador.
3. **Evolución multi-usuario planificada:**
   - Actualmente las tablas son compartidas; la incorporación de **Supabase Auth + RLS por `auth.uid()` + Modo Invitado con migración** está especificada en [003-sistema-login.md](./requirements/003-sistema-login.md).

---

## 5. Controles de Seguridad Vigentes

- **Headers y superficie HTTP:** `helmet()`, `app.disable('x-powered-by')`, `trust proxy = 1`, `query parser = 'simple'`, `express.json({ limit: '50kb' })`.
- **Rate limiting por IP:** 120 req/min general en `/api`, 30 req/min en escrituras (`POST`/`PUT`/`DELETE`), 20 req/min en `/api/search`.
- **CORS explícito:** solo permite orígenes listados en `FRONTEND_URL` (soporta múltiples orígenes separados por comas).
- **Validación de entrada:** `express-validator` en parámetros (UUID, regex de `lessonId`), query y body con límites de longitud y cantidad de elementos.
- **Errores sin fuga interna:** `errorHandler.js` oculta stack traces y detalles de PostgreSQL devolviendo mensajes genéricos en errores 5xx.
- **Base de datos y secretos:** `ENABLE ROW LEVEL SECURITY` en todas las tablas; `SUPABASE_KEY` (Secret key) vive únicamente en `backend/.env` / Railway y jamás en `frontend/` ni en Git.

---

## 6. Referencias Relacionadas

- [Guía de Supabase y Migraciones](./guides/supabase.md)
- [Guía de Despliegue en Railway](./guides/railway.md)
- [Sistema de Diseño (Wonder Blocks)](./guides/design-system.md)
- [Tablero de Requerimientos](./README.md#tablero-de-requerimientos-docsrequirements)
