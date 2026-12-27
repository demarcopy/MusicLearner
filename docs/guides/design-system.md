# Sistema de Diseño — MusicLearner (Wonder Blocks)

- **Roles:** Diseñador UX/UI (`ux-ui-designer`) + PM (`pm-product`)
- **Referencia:** sistema **Wonder Blocks** de Khan Academy adaptado para guitarristas (estudio calmo + práctica a ~1 metro de distancia).
- **Implementación:** 100% CSS vanilla con tokens semánticos en `frontend/src/index.css`, `frontend/src/App.css` y `frontend/src/pages/Theory.css` (sin Tailwind ni frameworks CSS).

---

## 1. Sistema de Temas (Modo Claro por Defecto + Modo Oscuro)

El tema se guarda en `localStorage` (`musiclearnerTheme`) y se aplica mediante `data-theme="light" | "dark"` en `<html>`. **Regla estricta:** usar siempre variables semánticas de `index.css` y jamás hardcodear colores que rompan uno de los dos temas.

| Token | Modo Claro (`light`, default) | Modo Oscuro (`dark`) | Uso |
| --- | --- | --- | --- |
| `--bg-color` | `#f7f8fa` | `#111317` | Fondo de página (calmo, sin encandilar) |
| `--card-bg` | `#ffffff` | `#1a1d24` | Tarjetas y contenedores principales |
| `--surface-color` | `#f0f2f5` | `#171a20` | Superficies anidadas (notas, bloques internos) |
| `--border-subtle` | `#e3e6ec` | `rgba(255,255,255,0.08)` | Bordes discretos |
| `--text-color` | `#21242c` | `#eef0f4` | Texto principal |
| `--text-secondary` | `#5f6673` | `#a1a8b5` | Subtítulos y metadatos |
| `--primary-color` | `#15803d` | `#1DB954` | Único acento principal (contraste WCAG AA) |
| `--primary-soft` | `#ecfdf3` | `rgba(29,185,84,0.12)` | Fondos suaves de estado activo / sincronizado |
| `--warn-*` / `--danger-*` | Ámbar / Rojo accesibles | Ámbar / Rojo oscuros | Advertencias (offline/sesión) y acciones destructivas |

**Un solo acento principal:** mantener un único botón primario verde por vista y usar `.btn-quiet` o `.pill-btn` para acciones secundarias.

---

## 2. Escala Tipográfica y Densidad Compacta

- **Base tipográfica:** `14.5px`, `line-height: 1.55`, fuente `Inter` / sistema (`--sans`) y monoespaciada (`--mono`) para cronómetros y tablaturas/notas.
- **Títulos contenidos:** `1.45rem` en encabezados de página, `1.02rem`–`1.08rem` en tarjetas/unidades.
- **Navbar compacta:** `52px` de alto, sticky con `backdrop-filter: blur(10px)` y toggle de tema `🌙 / ☀️`.
- **Encabezados alineados a la izquierda:** todas las páginas (`/`, `/teoria`, `/practica`, `/rutinas`) comparten el mismo eje superior izquierdo + acciones/indicadores a la derecha.

---

## 3. Sistema de Anchos y Layout (2 Columnas en Desktop)

Definido mediante tokens en `frontend/src/index.css`:

- `--container-wide: 1400px` — marco compartido por `Navbar` y `.pages-container` para aprovechar pantallas desktop (1440px / 1920px) sin márgenes muertos.
- `--container-reading: 740px` — ancho máximo aplicado a párrafos y listas de lectura en **Modo Foco** de Teoría (65–75 caracteres por línea).
- `--gutter: clamp(16px, 2.8vw, 36px)` — padding lateral fluido.

### Distribución por Pantalla en Desktop (colapsa a 1 columna en `≤ 960px` / `≤ 820px`)

| Pantalla | Columna Izquierda (Sticky) | Columna Derecha (Principal) |
| --- | --- | --- |
| **Biblioteca (`/`)** | Buscador de catálogo + resultados con scroll propio (`320–380px`) | Grilla adaptable de canciones guardadas (`minmax(280px, 1fr)`) |
| **Teoría — Catálogo** | Progreso global + CTA Continuar + acceso a Laboratorios (`260–310px`) | Grilla 2×2 de los 4 Cursos |
| **Teoría — Curso / Labs** | Resumen del curso + navegación de módulos (`250–280px`) | Unidades con Mastery Tiles (`□ ■ ★`) o Laboratorios con `Fretboard` SVG fluido (`max-width: 960px`) |
| **Teoría — Modo Foco** | Índice del módulo + progreso + pasos clicables (`244–276px`) | Artículo con texto acotado a `740px` y widgets/diapasón amplios (`max-width: 980px`) |
| **Gimnasio (`/practica`)** | Controles BPM + parámetros de disciplina (`340–410px`) | Visor óptico amplio para lectura a ~1 metro con `ChordDiagram` |
| **Rutinas (`/rutinas`)** | Dashboard: 2 columnas · Constructor: formulario · Reproductor: cronómetro gigante | Dashboard: plantillas · Constructor: resumen en vivo · Reproductor: cola de fases |

---

## 4. Ilustraciones y Componentes SVG

- **13 íconos temáticos minimalistas** en `UnitIllustration.jsx` (vectoriales livianos, adaptables a Claro/Oscuro).
- **Diapasón interactivo (`Fretboard.jsx`):** SVG responsivo basado en `viewBox` (`width: 100%`, `min-width: 580px` con scroll horizontal suave en móvil, `max-width: 960px` en desktop).
- **Diagramas de acordes (`ChordDiagram.jsx`):** SVG vertical paramétrico con alto contraste para lectura a distancia.
