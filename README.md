# 🎶 MusicLearner

MusicLearner es una academia musical y biblioteca de tablaturas interactiva para guitarristas. Utiliza una arquitectura **híbrida online-first**: un backend REST en **Node.js/Express + Supabase** con **fallback automático a `localStorage`** cuando trabajás sin conexión.

## 🌟 Características Principales (Módulos)

1. **📚 Biblioteca de Tablaturas:** Búsqueda directa en *Songsterr* a través del proxy propio del backend (`/api/songsterr`, con fallback a *AllOrigins* offline) y guardado persistente en Supabase / `localStorage`.
2. **📖 Teoría Computacional:** 11 lecciones interactivas y laboratorios de escalas y acordes impulsados por `Tonal.js`.
3. **🎸 Gimnasio Multidisciplinario:** Motor SVG paramétrico del diapasón + metrónomo Web Audio API (BPM) para practicar *Acordes*, *Power Chords*, *Arañas* y *Pentatónicas*.
4. **🏋️‍♀️ Constructor de Rutinas:** Diseña y guarda entrenamientos cronometrados con reproductor paso a paso.

## 🛠️ Stack Tecnológico

- **Frontend:** React 19, React Router v7, Vite 8, `@tonaljs/tonal`, Vanilla CSS.
- **Backend:** Node.js 20+, Express 4, `@supabase/supabase-js`, `express-validator`.
- **Base de Datos:** PostgreSQL en Supabase (`backend/src/migrations/001_create_tables.sql`).
- **Despliegue:** Vercel (frontend) + Railway (backend). Ver [docs/BACKEND-PLAN.md](docs/BACKEND-PLAN.md), [docs/railway.md](docs/railway.md) y [docs/supabase.md](docs/supabase.md).

---

## 🚀 Cómo ejecutar el proyecto localmente

### 1. Backend (`http://localhost:3001`)
```bash
cd backend
npm install
cp .env.example .env   # Completa SUPABASE_URL y SUPABASE_KEY
npm run dev
```

### 2. Frontend (`http://localhost:5173`)
```bash
cd frontend
npm install
npm run dev
```

> Si no levantás el backend, el frontend funciona igualmente en **modo local** usando `localStorage`.
