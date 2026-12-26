# Benchmark UI/UX: Khan Academy (Wonder Blocks) → MusicLearner

- **Fecha:** 2026-12-26
- **Roles:** Diseñador UX/UI (`ux-ui-designer`) + PM (`pm-product`)
- **Objetivo:** Tomar referencias concretas del sistema de diseño **Wonder Blocks** y la arquitectura de cursos/unidades de **Khan Academy** para bajar la escala visual, incorporar **Modo Claro + Modo Oscuro**, reducir la saturación de colores y agregar **ilustraciones por temática**.

---

## 1. Hallazgos del Benchmark (Khan Academy / Wonder Blocks)

### A. Paleta calma y Modo Claro como base educativa
- Khan Academy usa un entorno **claro y limpio** por defecto (*classroom-bright*):
  - Fondo de página: `#F7F8FA` (gris muy suave, no blanco puro que encandila)
  - Tarjetas / superficies: `#FFFFFF` con borde sutil `#E3E5EA`
  - Texto principal: `#21242C` (casi negro suave) y secundario `#5F6673`
  - **Un solo acento principal** para acciones interactivas y dominio (en Khan es azul `#1865F2`; en MusicLearner lo adaptamos a un **verde sobrio `#15803D` en modo claro / `#1DB954` en modo oscuro** para respetar la identidad sin abrumar con neón).
- En **Modo Oscuro**, Wonder Blocks usa **los mismos tokens semánticos** (`--bg-canvas`, `--bg-surface`, `--text-primary`, `--border-subtle`), evitando colores chillones o múltiples acentos compitiendo en pantalla.

### B. Escala tipográfica y densidad compacta (grilla 4px / 8px)
- En Khan Academy todo es notablemente más compacto que nuestra versión actual:
  - Texto base: `14px`–`15px` (no `16px–18px`).
  - Título de página/curso: `22px`–`24px` (`1.45rem`, no `1.85rem–2.5rem`).
  - Título de unidad: `16px`–`17px` (`1.05rem`).
  - Filas de lecciones: `9px 14px` de padding, escaneables en segundos.
- Resultado: en una pantalla estándar ves **3 unidades completas de un vistazo** sin sentir que los bloques son gigantes.

### C. Arquitectura de Página de Curso (2 columnas en desktop)
- **Columna izquierda fija y compacta (~230px):** resumen del curso, progreso total (puntos/porcentaje) y lista rápida de unidades para saltar sin scrollear.
- **Columna principal:** tarjetas blancas/limpias por unidad, cada una con:
  1. **Ilustración/ícono temático (`44×44px`)** a la izquierda del título.
  2. **Mastery Tiles** (pequeños cuadraditos de progreso `□` / `■` / `★` al lado del título) en lugar de barras gruesas repetidas.
  3. **Lista compacta de lecciones** (en 2 columnas dentro de la tarjeta en desktop) con acceso en 1 clic.

### D. Ilustraciones por temática
- Cada unidad tiene un **emblema/ilustración limpia y monocroma/bicolor** (44×44px o banner sutil) en lugar de emojis grandes o fotos pesadas:
  - Mantiene coherencia visual en todo el curso.
  - Si se construyen en **SVG editorial minimalista** (o ilustraciones vectoriales livianas), pesan casi 0 KB, no se pixelan y se adaptan automáticamente a **Modo Claro y Modo Oscuro**.

---

## 2. Plan de Aplicación en MusicLearner

1. **Sistema de Temas (Claro por defecto + Toggle Oscuro en Navbar):**
   - Tokens semánticos en `index.css` bajo `[data-theme="light"]` y `[data-theme="dark"]`, guardando la preferencia en `localStorage` (`musiclearnerTheme`).
   - Reducir paleta a **neutros + 1 acento verde calmo** (eliminar azules eléctricos, naranjas fuertes y sombras pesadas; usar un tono secundario neutro suave en el diapasón).
2. **Escala Compacta (~20–25% más chica y ordenada):**
   - Base `14.5px`, navbar `52px`, tarjetas compactas, controles más pequeños y diapasón SVG proporcional (`fretWidth` y `stringGap` ajustados para caber sin scroll innecesario en desktop).
3. **Layout 2 Columnas estilo Khan Academy en `/teoria`:**
   - Sidebar izquierdo compacto (resumen de curso + acceso rápido a unidades + pestaña *Laboratorios*).
   - Columna derecha con tarjetas compactas de cada unidad, **Mastery Tiles** (`□` / `■` / `★`) y lecciones en sub-grilla limpia de 2 columnas.
4. **Ilustraciones vectoriales por temática (`UnitIllustration.jsx`):**
   - Ilustración SVG minimalista a medida para cada bloque (diapasón/semitonos, mapa del mástil, metrónomo/compás, figuras rítmicas, intervalos, acordes, escalas, armonía, lectura), con paleta suave acorde al tema activo.
