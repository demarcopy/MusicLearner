# AGENTS.md — Instrucciones para Asistentes IA

## Identidad del Proyecto

MusicLearner es una aplicación full-stack (arquitectura híbrida online-first con fallback offline) para guitarristas: frontend en React/Vite y backend REST en Node.js/Express conectado a Supabase (PostgreSQL).

## Stack

### Frontend (`frontend/`)
- **React 19** con hooks funcionales
- **React Router DOM v7** (rutas: `/`, `/teoria`, `/practica`, `/rutinas`)
- **Vite 8** (build tool)
- **@tonaljs/tonal v4** (cómputo musical y ejercicios dinámicos)
- **Web Audio API** (síntesis de notas/intervalos/acordes/ritmos/rasgueos y metrónomo BPM)
- **SVG inline paramétrico** (diapasón interactivo `Fretboard`, `ChordDiagram` y 13 íconos temáticos `UnitIllustration`)
- **CSS vanilla** con tokens semánticos inspirados en *Wonder Blocks* (Khan Academy): **Modo Claro por defecto** (`#f7f8fa` / `#ffffff` / acento verde `#15803d`) + **Modo Oscuro** (`#111317` / `#1DB954`) con toggle en `Navbar` (`localStorage: musiclearnerTheme`)
- **localStorage** (fallback offline en `misCanciones`, `misRutinasMusicales` y `miProgresoTeoria`)
- **ESLint 9** (flat config)

### Backend (`backend/`)
- **Node.js 20+ (ESM)** + **Express 4**
- **Supabase (PostgreSQL)** vía `@supabase/supabase-js` con **RLS habilitado** en todas las tablas y **Secret key** exclusiva en servidor (`backend/.env`)
- **Seguridad:** `helmet`, `express-rate-limit` (120/min general, 30/min escrituras, 20/min búsquedas), `express.json({ limit: '50kb' })`, `trust proxy = 1`, `query parser = 'simple'`, `express-validator` y errores 5xx sin fuga interna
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
  .env.example              # VITE_API_URL
  src/
    main.jsx                # Entry point + carga inicial de tema Claro/Oscuro
    App.jsx                 # Componente raíz + router
    App.css                 # Estilos globales + Navbar + Biblioteca/Gimnasio/Rutinas
    index.css               # Tokens semánticos Claro/Oscuro + base compacta (14.5px)
    data/
      theoryCurriculum.js   # Catálogo de 4 Cursos, 13 Módulos y quizzes dinámicos
    utils/
      musicNotes.js         # Cuerdas estándar, traducciones ES y cálculo de trastes
      audioEngine.js        # Motor Web Audio (notas, acordes, compases, ritmos, rasgueos)
    services/
      api.js                # Cliente HTTP + detección online/offline
      songsService.js       # CRUD canciones + búsqueda iTunes con fallback
      routinesService.js    # CRUD rutinas con fallback
      progressService.js    # Progreso de Academia Teoría con fallback
    components/
      Navbar.jsx            # Barra de navegación compacta + toggle 🌙/☀️
      ChordDiagram.jsx/.css # Motor SVG vertical de acordes
      Fretboard.jsx/.css    # Diapasón SVG horizontal interactivo (0–12 trastes)
      UnitIllustration.jsx  # 13 íconos SVG minimalistas por módulo/curso
      TheoryWidgets.jsx     # Widgets interactivos por lección
      TheoryQuiz.jsx        # Motor de desafíos (opción múltiple, audio y diapasón)
    pages/
      Library.jsx           # Biblioteca + buscador iTunes + notas/acordes + link Songsterr
      Theory.jsx/.css       # Academia estilo Khan (Cursos → Módulos → Modo Foco + Labs)
      Practice.jsx          # Gimnasio con metrónomo BPM
      Routines.jsx          # Constructor + reproductor de rutinas

backend/
  .env.example              # PORT, SUPABASE_URL, SUPABASE_KEY, FRONTEND_URL
  railway.json              # Configuración despliegue Railway
  src/
    index.js                # Entry point Express + helmet + rate-limit + CORS
    db.js                   # Cliente Supabase
    middleware/
      errorHandler.js       # Manejo centralizado de errores (400/413/500)
    migrations/
      001_create_tables.sql          # Tablas songs y routines + RLS
      002_create_theory_progress.sql # Tabla theory_progress + RLS
    routes/
      songs.js              # CRUD /api/songs
      routines.js           # CRUD /api/routines
      search.js             # Búsqueda catálogo abierto /api/search (iTunes)
      progress.js           # Progreso /api/progress (GET, PUT /:lessonId)
```

## Estado Actual de la Academia de Teoría (Handoff)

- **Completado (Fases 1 y 2):**
  - Jerarquía Khan Academy de 3 niveles: **Catálogo de 4 Cursos → Vista de Curso (2 columnas + Mastery Tiles) → Modo Foco**.
  - **Curso 1 (Fundamentos del Mástil y el Ritmo):** 4/4 módulos completos (Tonos/Semitonos y 12 Notas, Mapa del Mástil, Pulso/BPM/Compás, Figuras Rítmicas).
  - **Curso 2 (Intervalos y Acordes):** 2/4 módulos completos (Intervalos Esenciales `3M`/`3m`/`5J`, Geometría en la Guitarra y regla `SOL → SI`).
  - **Laboratorios interactivos:** Escalas y Acordes con audio + diapasón SVG.
- **Pendiente (próximas fases — ver [docs/README.md](docs/README.md)):**
  - **Login y Multi-usuario:** [docs/requirements/003-sistema-login.md](docs/requirements/003-sistema-login.md) (Supabase Auth, RLS por `auth.uid()`, migración `003_add_user_auth.sql` y Modo Invitado con sincronización).
  - **Teoría Fases 3 y 4:** [docs/requirements/004-teoria-fases-3-y-4.md](docs/requirements/004-teoria-fases-3-y-4.md) (módulos `b7`–`b12` y `b-extra`, 29 nuevos `chordShapes`, bemoles y audio ascendente).
  - **Migración `002_create_theory_progress.sql`:** ya verificada y aplicada en Supabase.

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
