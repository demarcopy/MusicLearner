# 🎶 MusicLearner

MusicLearner es una academia musical y biblioteca de práctica interactiva para guitarristas. Utiliza una arquitectura **híbrida online-first**: un backend REST en **Node.js/Express + Supabase** (con hardening de seguridad y RLS) y **fallback automático a `localStorage`** cuando trabajás sin conexión.

## 🌟 Características Principales

1. **📚 Biblioteca de Canciones:** Búsqueda directa en catálogo abierto (**iTunes Search API** vía `/api/search`, con fallback directo offline), notas/acordes editables por canción, acceso directo a tablaturas en *Songsterr* y persistencia en Supabase / `localStorage`.
2. **📖 Academia de Teoría Musical (estilo Khan Academy):** Organizada en **Cursos → Módulos → Modo Foco**, con íconos SVG por temática, **Mastery Tiles**, **diapasón SVG horizontal interactivo**, **motor de audio Web Audio API** (notas, intervalos, acordes, compases, figuras rítmicas y rasgueos), desafíos dinámicos con `Tonal.js` y **Laboratorios libres de Escalas y Acordes**.
3. **🎸 Gimnasio Multidisciplinario:** Diapasón SVG vertical + metrónomo Web Audio API (BPM) para practicar *Acordes*, *Power Chords*, *Arañas* y *Pentatónicas*.
4. **🏋️‍♀️ Constructor de Rutinas:** Diseñá y guardá entrenamientos cronometrados con reproductor paso a paso.
5. **☀️ / 🌙 Modo Claro y Modo Oscuro:** Tema claro minimalista por defecto inspirado en *Wonder Blocks* con alternador a modo oscuro en la barra superior.

## 🛠️ Stack Tecnológico

- **Frontend:** React 19, React Router v7, Vite 8, `@tonaljs/tonal`, Web Audio API, SVG paramétrico, Vanilla CSS.
- **Backend:** Node.js 20+, Express 4, `@supabase/supabase-js`, `express-validator`, `helmet`, `express-rate-limit`.
- **Base de Datos:** PostgreSQL en Supabase (`001_create_tables.sql` y `002_create_theory_progress.sql`, todas con RLS habilitado).
- **Documentación y Roles IA:** índice central en [docs/README.md](docs/README.md), arquitectura en [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) y 6 skills especializados en `.agents/skills/` (ver [docs/ROLES.md](docs/ROLES.md)).

---

## 🚀 Cómo ejecutar el proyecto localmente

> En Windows PowerShell, si `npm.ps1` está bloqueado, usá `npm.cmd`.

### 1. Backend (`http://localhost:3001`)
```bash
cd backend
npm install
cp .env.example .env   # Completa SUPABASE_URL y SUPABASE_KEY (Secret key)
npm run dev
```

### 2. Migraciones en Supabase (SQL Editor)
Ejecutá en orden:
1. `backend/src/migrations/001_create_tables.sql` (`songs` y `routines` + RLS)
2. `backend/src/migrations/002_create_theory_progress.sql` (`theory_progress` + RLS)

### 3. Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

> Si no levantás el backend, el frontend funciona igualmente en **modo local** usando `localStorage`.
