# AGENTS.md — Instrucciones para Asistentes IA

## Identidad del Proyecto

MusicLearner es una aplicación full-stack (arquitectura híbrida online-first con fallback offline) para guitarristas: frontend en React/Vite y backend REST en Node.js/Express conectado a Supabase (PostgreSQL).

## Stack

### Frontend (`frontend/`)
- **React 19** con hooks funcionales
- **React Router DOM v7** (rutas: `/`, `/teoria`, `/practica`, `/rutinas`, `/acceso`, `/login`, `/recuperar`)
- **@supabase/supabase-js** (autenticación opcional con Supabase Auth; Modo Invitado por defecto)
- **Vite 8** (build tool)
- **@tonaljs/tonal v4** (cómputo musical y ejercicios dinámicos)
- **Web Audio API** (síntesis de notas/intervalos/acordes/ritmos/rasgueos y metrónomo BPM)
- **SVG inline paramétrico** (diapasón interactivo `Fretboard`, `ChordDiagram` y 13 íconos temáticos `UnitIllustration`)
- **CSS vanilla** con tokens semánticos inspirados en *Wonder Blocks* (Khan Academy): **Modo Claro por defecto** (`#f7f8fa` / `#ffffff` / acento verde `#15803d`) + **Modo Oscuro** (`#111317` / `#1DB954`) con toggle en `Navbar` (`localStorage: musiclearnerTheme`)
- **localStorage** (Modo Invitado en `misCanciones`, `misRutinasMusicales`, `miProgresoTeoria`; caché offline autenticado aislado en `ml_u_<userId>_*`)
- **ESLint 9** (flat config)

### Backend (`backend/`)
- **Node.js 20+ (ESM)** + **Express 4**
- **Supabase (PostgreSQL + Auth)** vía `@supabase/supabase-js` con **RLS por `auth.uid()`**, `supabaseAdmin` solo para validar Bearer JWT en `requireAuth` y `createUserClient(token)` para todas las queries CRUD
- **Seguridad:** `helmet`, `requireAuth` (Bearer JWT), `express-rate-limit` (120/min general, 30/min escrituras por usuario, 20/min búsquedas, 5/15m en `/api/sync/import`), `express.json({ limit: '50kb' })` (`200kb` en `/api/sync`), `trust proxy = 1`, `query parser = 'simple'`, `express-validator` y errores 401/403/5xx sin fuga interna
- Proxy propio `/api/search` sobre **iTunes Search API** (catálogo musical abierto, con fallback directo desde el navegador si el backend está offline)
- Despliegue en **Railway** (`backend/railway.json`)

## Convenciones de Código

- **Idioma:** Todo el código y UI en español (variables, comentarios, strings visibles al usuario).
- **Componentes:** Funcionales con `export default`.
- **Estados locales:** `useState` por página, sin estado global (no Redux, no Context API).
- **Persistencia:** API REST (`/api/songs`, `/api/routines`, `/api/progress`) con fallback automático a `localStorage`.
- **Nombres de archivos:** PascalCase para componentes (`ChordDiagram.jsx`), camelCase para el resto.
- **Estilos:** CSS vanilla en `index.css` (tokens Claro/Oscuro), `App.css` (global) o `.css` específico por componente/página (`Theory.css`, `Fretboard.css`, `ChordDiagram.css`). Usar siempre variables semánticas (`--bg-color`, `--card-bg`, `--text-color`, `--primary-color`, etc.) para mantener paridad Claro/Oscuro.
- **No usar TypeScript** (el proyecto es JSX/JS puro).
- **No añadir comentarios** a menos que sean necesarios para claridad.
- **Mantener el tono didáctico y claro** en el contenido educativo.

## Comandos Importantes

> En Windows PowerShell, si `npm.ps1` está bloqueado por política de ejecución, usar `npm.cmd`.

```bash
# Frontend
cd frontend
npm install        # Instalar dependencias
npm run dev        # Servidor de desarrollo (localhost:5173)
npm run build      # Build producción
npm run lint       # ESLint

# Backend
cd backend
npm install        # Instalar dependencias
npm run dev        # Servidor API con --watch-path=src (localhost:3001)
npm start          # Producción
```

## Estructura de Archivos

```
frontend/
  .env.example              # VITE_API_URL, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
  vercel.json               # Rewrites SPA + headers HTTP de seguridad
  src/
    main.jsx                # Entry point + carga inicial de tema Claro/Oscuro
    App.jsx                 # Componente raíz + router + banner de sesión expirada
    App.css                 # Estilos globales + Navbar + Biblioteca/Gimnasio/Rutinas
    index.css               # Tokens semánticos Claro/Oscuro + base compacta (14.5px)
    data/
      theoryCurriculum.js   # Catálogo de 4 Cursos, 13 Módulos y quizzes dinámicos
      practicePatterns.js   # Patrones de arañas y 5 cajas pentatónicas
    utils/
      musicNotes.js         # Cuerdas estándar, traducciones ES y cálculo de trastes
      audioEngine.js        # Motor Web Audio (notas, acordes, compases, ritmos, rasgueos)
      wakeLock.js           # Screen Wake Lock para Modo Atril
    services/
      supabaseClient.js     # Cliente Supabase Auth (publishable key)
      authService.js        # Store reactivo de sesión, login/registro/logout/reset
      syncService.js        # Aislamiento ml_u_<userId>_* y POST /api/sync/import
      api.js                # Cliente HTTP con Bearer JWT + retry 401
      songsService.js       # CRUD canciones (3 modos) + búsqueda iTunes
      routinesService.js    # CRUD rutinas (3 modos)
      progressService.js    # Progreso de Academia Teoría (3 modos)
    components/
      Navbar.jsx            # Barra de navegación compacta + menú de cuenta + toggle 🌙/☀️
      SyncStatusPill.jsx    # Indicador estandarizado de 3 estados (invitado/nube/offline)
      ChordDiagram.jsx/.css # Motor SVG vertical de acordes
      Fretboard.jsx/.css    # Diapasón SVG horizontal interactivo (0–12 trastes)
      UnitIllustration.jsx  # 13 íconos SVG minimalistas por módulo/curso
      TheoryWidgets.jsx     # Despachador de widgets interactivos por lección
      TheoryQuiz.jsx        # Motor de desafíos (opción múltiple, audio y diapasón)
    pages/
      Library.jsx           # Biblioteca + buscador iTunes + notas/acordes + link Songsterr
      Theory.jsx/.css       # Academia estilo Khan (Cursos → Módulos → Modo Foco + Labs)
      Practice.jsx          # Gimnasio con metrónomo BPM
      Routines.jsx          # Constructor + reproductor de rutinas
      Auth.jsx/.css         # Acceso, registro, recuperación y migración de datos locales

backend/
  .env.example              # PORT, SUPABASE_URL, SUPABASE_KEY, SUPABASE_ANON_KEY, FRONTEND_URL
  railway.json              # Configuración despliegue Railway
  src/
    index.js                # Entry point Express + helmet + rate-limit + requireAuth + CORS
    db.js                   # supabaseAdmin + createUserClient (RLS por JWT)
    middleware/
      requireAuth.js        # Validación estricta Bearer JWT contra Supabase Auth
      errorHandler.js       # Manejo centralizado de errores (400/401/403/413/500)
    migrations/
      001_create_tables.sql          # Tablas songs y routines + RLS
      002_create_theory_progress.sql # Tabla theory_progress + RLS
      003_add_user_auth.sql          # user_id + cuarentena + PK compuesta + políticas RLS
    routes/
      songs.js              # CRUD /api/songs (protegido)
      routines.js           # CRUD /api/routines (protegido)
      search.js             # Búsqueda catálogo abierto /api/search (público)
      progress.js           # Progreso /api/progress (protegido)
      sync.js               # Importación/merge POST /api/sync/import (protegido)
```

## Estado Actual de la Academia de Teoría (Handoff)

- **Completado (100% — Fases 1 a 4 · 4 Cursos, 13 Módulos, 39 pasos activos):**
  - Jerarquía Khan Academy de 3 niveles: **Catálogo de 4 Cursos → Vista de Curso (2 columnas + Mastery Tiles) → Modo Foco (con índice lateral)**.
  - **Curso 1 (Fundamentos del Mástil y el Ritmo):** 4/4 módulos (`b1`–`b4`).
  - **Curso 2 (Intervalos y Acordes):** 4/4 módulos (`b5`–`b8`: Intervalos, Geometría `SOL→SI`, Tríadas y Power Chords, Séptimas y Cejillas).
  - **Curso 3 (Escalas, Solos y Armonía):** 4/4 módulos (`b9`–`b12`: Escala Mayor, Menor y Relativa, Pentatónica y sus 5 Cajas, Armonía Funcional y Progresiones).
  - **Curso 4 (Lectura Musical):** 1/1 módulo (`b-extra`: Tablaturas SVG y Pentagrama en Clave de Sol).
  - **Laboratorios interactivos:** Escalas y Acordes con audio ascendente, bemoles, 50 `chordShapes` con barra de cejilla y diapasón SVG escalable.
- **Sistema de Login y Multi-usuario (`003` — completado):**
  - Ver [docs/requirements/003-sistema-login.md](docs/requirements/003-sistema-login.md): Supabase Auth, middleware `requireAuth`, `createUserClient`, `POST /api/sync/import`, migración `003_add_user_auth.sql` (aplicada en Supabase), Modo Invitado, `/acceso` y aislamiento `ml_u_<userId>_*`.

## Reglas Arquitectónicas

1. **Online-first con fallback offline** — El frontend consume `backend/` y degrada a `localStorage` si la API no responde.
2. **No agregar dependencias pesadas** — Preferir soluciones vanilla/livianas.
3. **SVG paramétrico** — No cambiar a imágenes estáticas o librerías externas para el diapasón o íconos de unidades.

## Skills y Documentación del Proyecto

El proyecto cuenta con **7 skills especializados** en `.agents/skills/` (`pm-product`, `music-expert`, `ux-ui-designer`, `security-expert`, `frontend-dev`, `backend-dev` y `docs-keeper`). Consultar [docs/README.md](docs/README.md) para el mapa documental completo y [docs/ROLES.md](docs/ROLES.md) para responsabilidades y flujo de trabajo.

- **Regla de cierre de requerimientos:** al terminar de implementar cualquier `REQ-XX` (`docs/features/`) o requerimiento (`docs/requirements/`), activar **`docs-keeper`** para verificar los criterios de aceptación contra el código real (solo lectura sobre `frontend/` y `backend/`), marcar `[x]` los cumplidos, actualizar estados en los índices y reportar cualquier desvío.

## Lo Que NO Hacer

- No migrar a TypeScript sin consultar.
- No refactorizar el CSS a un framework (Tailwind, styled-components, etc.).
- No hardcodear colores oscuros/claros en estilos inline; usar siempre las variables CSS de `index.css`.
- No commitear archivos `.env` ni credenciales reales.
