# AGENTS.md — Instrucciones para Asistentes IA

## Identidad del Proyecto

MusicLearner es una aplicación full-stack (arquitectura híbrida online-first con fallback offline) para guitarristas: frontend en React/Vite y backend REST en Node.js/Express conectado a Supabase (PostgreSQL).

## Stack

### Frontend (`frontend/`)
- **React 19** con hooks funcionales
- **React Router DOM v7** (rutas: `/`, `/teoria`, `/practica`, `/rutinas`)
- **Vite 8** (build tool)
- **@tonaljs/tonal v4** (cómputo musical)
- **Web Audio API** (metrónomo)
- **SVG inline** (diapasón)
- **CSS vanilla** con custom properties (tema oscuro + verde `#1DB954`)
- **localStorage** (fallback offline en `misCanciones` y `misRutinasMusicales`)
- **ESLint 9** (flat config)

### Backend (`backend/`)
- **Node.js 20+ (ESM)** + **Express 4**
- **Supabase (PostgreSQL)** vía `@supabase/supabase-js`
- **express-validator**, **cors**, **dotenv**
- Proxy propio `/api/songsterr` (evita CORS sin depender de servicios públicos; `allorigins.win` queda solo como fallback offline)
- Despliegue en **Railway** (`backend/railway.json`)

## Convenciones de Código

- **Idioma:** Todo el código y UI en español (variables, comentarios, strings visibles al usuario).
- **Componentes:** Funcionales con `export default`.
- **Estados locales:** `useState` por página, sin estado global (no Redux, no Context API).
- **Persistencia:** API REST (`/api/songs`, `/api/routines`) con fallback automático a `localStorage` (`misCanciones`, `misRutinasMusicales`).
- **Nombres de archivos:** PascalCase para componentes (`ChordDiagram.jsx`), camelCase para el resto.
- **Estilos:** CSS en `App.css` (global) o archivo `.css` específico por componente.
- **No usar TypeScript** (el proyecto es JSX/JS puro).
- **No añadir comentarios** a menos que sean necesarios para claridad.
- **Mantener el tono didáctico y creativo** del contenido existente (emojis, metáforas, estilo desenfadado en textos educativos).

## Comandos Importantes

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
npm run dev        # Servidor API con --watch (localhost:3001)
npm start          # Producción
```

## Estructura de Archivos

```
frontend/
  .env.example        # VITE_API_URL
  src/
    main.jsx          # Entry point
    App.jsx           # Componente raíz + router
    App.css           # Estilos principales
    index.css         # Estilos base
    services/
      api.js          # Cliente HTTP + detección online/offline
      songsService.js # CRUD canciones + búsqueda Songsterr con fallback
      routinesService.js # CRUD rutinas con fallback
    components/
      Navbar.jsx      # Barra de navegación
      ChordDiagram.jsx # Motor SVG del diapasón
      ChordDiagram.css # Estilos del diagrama
    pages/
      Library.jsx     # Tablaturas + búsqueda Songsterr
      Theory.jsx      # Lecciones + laboratorios tonal.js
      Practice.jsx    # Gimnasio con metrónomo
      Routines.jsx    # Constructor + reproductor de rutinas

backend/
  .env.example        # PORT, SUPABASE_URL, SUPABASE_KEY, FRONTEND_URL
  railway.json        # Configuración despliegue Railway
  src/
    index.js          # Entry point Express
    db.js             # Cliente Supabase
    middleware/
      errorHandler.js # Manejo centralizado de errores
    migrations/
      001_create_tables.sql
    routes/
      songs.js        # CRUD /api/songs
      routines.js     # CRUD /api/routines
      songsterr.js    # Proxy /api/songsterr
```

## Reglas Arquitectónicas

1. **Online-first con fallback offline** — El frontend consume `backend/` y degrada a `localStorage` si la API no responde.
2. **No agregar dependencias pesadas** — Preferir soluciones vanilla/livianas.
3. **SVG paramétrico** — No cambiar a imágenes estáticas o librerías externas para el diapasón.

## Skills y Roles del Proyecto

El proyecto cuenta con 5 skills especializados en `.agents/skills/` (`pm-product`, `music-expert`, `ux-ui-designer`, `frontend-dev`, `backend-dev`). Consultar [docs/ROLES.md](docs/ROLES.md) para el mapa de responsabilidades y flujo de trabajo.

## Lo Que NO Hacer

- No migrar a TypeScript sin consultar.
- No refactorizar el CSS a un framework (Tailwind, styled-components, etc.).
- No eliminar emojis del contenido educativo.
- No commitear archivos `.env` ni credenciales reales.
