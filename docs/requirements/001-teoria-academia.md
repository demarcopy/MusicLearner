# Requerimiento: Academia de Teoría Musical Constructiva (Estilo Khan Academy)

- **Estado:** Completado (100% — Fases 1–2 aquí y Fases 3–4 completadas en [004-teoria-fases-3-y-4.md](./004-teoria-fases-3-y-4.md))
- **Prioridad:** Alta
- **Roles involucrados:** PM, Experto Musical, UX/UI, Ciberseguridad, Backend, Frontend

---

## 1. Problema y Objetivo

La página actual de Teoría (`Theory.jsx`) presenta un menú lateral con 9 textos estáticos y 2 laboratorios aislados al final. No tiene audio, no muestra visualmente los conceptos sobre el mástil de la guitarra, no permite practicar ni comprobar comprensión, y no guía un aprendizaje constructivo paso a paso.

**Objetivo:** Transformar `/teoria` en una **Academia por Micro-Bloques** (12 bloques breves de ~10–15 min organizados en 3 Etapas + 1 bloque extra) donde cada concepto se **entiende, visualiza en el diapasón, escucha con Web Audio API y se valida con micro-desafíos dinámicos** generados con `@tonaljs/tonal`, guardando el progreso online-first.

---

## 2. Alcance

### Incluido en Fase 1 (MVP)
- **Vista de Academia por Bloques** (tarjetas agrupadas por Etapa, barra de progreso global y por bloque, indicador de siguiente paso recomendado).
- **Navegación abierta con recomendación constructiva:** todos los bloques disponibles son accesibles sin candados rígidos, mostrando un banner no-bloqueante cuando faltan prerequisitos recomendados.
- **3 motores reutilizables para los 12 bloques:**
  1. `audioEngine.js`: reproducción de notas (`Note.freq`), intervalos, acordes, escalas y patrones de compás (`4/4`, `3/4`, `6/8`) con Web Audio API.
  2. `Fretboard.jsx`: diapasón SVG horizontal interactivo (6 cuerdas `MI-LA-RE-SOL-SI-mi`, trastes 0–12, clicable con sonido y resaltado de notas/posiciones).
  3. `TheoryQuiz.jsx`: motor de micro-desafíos con preguntas de opción múltiple (con soporte auditivo) y desafíos interactivos sobre el diapasón, generados dinámicamente con `@tonaljs/tonal`.
- **Bloques 1, 2 y 3 completos e interactivos** (Tonos/Semitonos y 12 Notas; Mapa del Mástil; Pulso, BPM y Compás).
- **Laboratorios libres de Escalas y Acordes mejorados** (con audio + diapasón SVG) accesibles desde la Academia.
- **Persistencia de progreso online-first:** migración `002_create_theory_progress.sql`, endpoint `/api/progress` (con RLS, validación y rate limit) y fallback automático en `localStorage` (`miProgresoTeoria`).

### Fuera de alcance (Fases 2 a 4)
- Contenido interactivo de los Bloques 4 a 12 y Bloque Extra (Fase 2 `b4`–`b6` completada; Fases 3 y 4 `b7`–`b12` y `b-extra` detalladas en [004-teoria-fases-3-y-4.md](./004-teoria-fases-3-y-4.md)).
- Progreso multi-usuario separado por cuenta (especificado en [003-sistema-login.md](./003-sistema-login.md)).
- Reconocimiento de audio por micrófono en vivo.

---

## 3. Historias de Usuario y Criterios de Aceptación

### Historia 1: Explorar la ruta de aprendizaje por bloques
> Como guitarrista, quiero ver los cursos de teoría divididos en micro-bloques claros por etapa con mi avance, para saber siempre qué estudiar y sentir progreso real.

**Criterios de aceptación:**
- [ ] Al entrar a `/teoria` se muestra la vista de bloques agrupados por Etapas (sin menú lateral estático).
- [ ] Se visualiza el progreso global y por bloque, además de un acceso directo al siguiente paso recomendado.
- [ ] Al abrir un bloque con prerequisito pendiente (ej. Bloque 2 sin terminar Bloque 1) aparece un aviso constructivo no-bloqueante con botón para ir al bloque recomendado o continuar igual.

### Historia 2: Aprender interactuando con audio y diapasón
> Como guitarrista, quiero escuchar los ejemplos y tocar trastes en un diapasón visual dentro de cada lección, para que la teoría haga clic en la guitarra.

**Criterios de aceptación:**
- [ ] El diapasón SVG permite hacer clic en cualquier traste (0–12) y reproduce la nota real correspondiente.
- [ ] En Bloque 1 se visualizan y escuchan saltos de semitono (1 traste) y tono (2 trastes) y las 12 notas en español y cifrado americano.
- [ ] En Bloque 2 se exploran las 6 cuerdas al aire (`MI-LA-RE-SOL-SI-mi`) y el patrón de octavas sobre el diapasón.
- [ ] En Bloque 3 se escuchan patrones reales de compás `4/4`, `3/4` y `6/8` con control de BPM.

### Historia 3: Validar dominio y guardar progreso
> Como estudiante, quiero resolver un mini-desafío por bloque y que mi progreso quede guardado, tanto con servidor como offline.

**Criterios de aceptación:**
- [ ] Cada bloque incluye un desafío interactivo (opción múltiple, auditivo o diapasón) con feedback inmediato.
- [ ] Al completar lecciones o aprobar el desafío (≥ 75%), el progreso se persiste en `PUT /api/progress/:lessonId` y hace fallback a `localStorage` (`miProgresoTeoria`) si el backend no está disponible.

---

## 4. Notas por Rol

- **Experto Musical:** Validar frecuencias (`E2` a `E4` en cuerdas al aire), traducción completa de sostenidos/bemoles en español, exactitud de saltos de semitono/tono, octavas y compases `4/4`, `3/4`, `6/8`.
- **UX/UI:** Mantener paleta oscura + `#1DB954` en CSS vanilla, buen contraste en tarjetas/badges, controles cómodos y diapasón con scroll horizontal suave en pantallas angostas.
- **Ciberseguridad:** Habilitar RLS en `theory_progress`, validar `lessonId` con regex/largo máximo, `bestScore` entre 0 y 100, aplicar `writeLimiter` y no exponer endpoints destructivos masivos.
- **Backend:** Crear `002_create_theory_progress.sql`, `routes/progress.js` (`GET /api/progress`, `PUT /api/progress/:lessonId`) y montarlo en `index.js`.
- **Frontend:** Crear `progressService.js`, `audioEngine.js`, `Fretboard.jsx`, `TheoryQuiz.jsx`, `theoryCurriculum.js` y rediseñar `Theory.jsx`.
