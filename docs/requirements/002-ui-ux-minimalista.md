# Requerimiento: Rediseño UI/UX Minimalista (Inspirado en Khan Academy)

- **Estado:** Completado (evolucionado en [design-system.md](../guides/design-system.md): Modo Claro/Oscuro, layout `1400px`, 2 columnas, Mastery Tiles e íconos SVG)
- **Prioridad:** Alta
- **Roles involucrados:** PM, Diseñador UX/UI, Experto Musical, Frontend

---

## 1. Problema y Objetivo

La interfaz actual arrastra estilos del template inicial de Vite (`index.css` con `text-align: center` global y `#root` con bordes verticales) y reglas globales pesadas en `App.css` (botones gigantes en verde neón, cajas anidadas múltiples y exceso de badges). En `/teoria`, esto genera sobrecarga visual y rompe la sensación de calma y foco que hace tan intuitivo a Khan Academy.

**Objetivo:** Establecer una base visual **minimalista, limpia y de alto contraste** en toda la aplicación (manteniendo tema oscuro + `#1DB954` y CSS vanilla), y rediseñar `/teoria` con un flujo de **enfoque progresivo estilo Khan Academy**: vista de unidades clara con pasos clicables y un **modo lectura enfocado** (`760px`) sin distracciones.

---

## 2. Alcance

### Incluido en esta iteración
- **Limpieza de base global (`index.css`, `App.css`, `Navbar.jsx`):**
  - Eliminar el template residual de Vite (`text-align: center` global, bordes de `#root`, variables en conflicto).
  - Barra de navegación delgada (`60px`), sticky y limpia, con etiquetas cortas y responsive sin desbordes.
  - Jerarquía clara de botones: **1 solo botón primario (`#1DB954`) por pantalla**, acciones secundarias sutiles y acciones terciarias en estilo ghost.
  - Superficies sobrias (`#0e0f11` fondo, `#16171a` tarjetas, bordes finos `1px solid rgba(255,255,255,0.08)`) sin cajas innecesarias anidadas.
- **Rediseño minimalista de `/teoria` (estilo Khan Academy):**
  - Navegación interna limpia por pestañas (`Ruta de Estudio` | `Laboratorios`) + barra de progreso compacta.
  - Tarjetas de bloques limpias que muestran **directamente sus pasos internos** (lecciones y desafío clicables desde el mapa, con ícono de estado simple `○` / `✓`).
  - Bloques futuros (Fases 2–4) presentados en un **mapa compacto/colapsable** para no recargar la pantalla principal.
  - **Modo Foco** al entrar a una lección: columna única centrada (`max-width: 760px`, texto alineado a la izquierda), barra de progreso segmentada superior, aviso de prerequisito sutil en 1 línea, 1 solo contenedor interactivo limpio y navegación inferior (`Anterior` / `Continuar`).
- **Refinamiento visual de `Fretboard.jsx` y `TheoryQuiz.jsx`:**
  - Diapasón más fino, limpio y sin solapamiento entre etiquetas y trastes.
  - Opciones de quiz minimalistas con feedback claro y sobrio.

### Fuera de alcance
- Cambio a frameworks CSS (se mantiene 100% CSS vanilla).
- Rediseño estructural profundo de `Practice.jsx` o `Routines.jsx` (solo heredan la limpieza global sin romperse).

---

## 3. Historias de Usuario y Criterios de Aceptación

### Historia 1: Navegar la app sin sobrecarga visual
> Como guitarrista, quiero una interfaz limpia, minimalista y alineada a la izquierda donde destaque solo lo importante en cada pantalla.

**Criterios de aceptación:**
- [ ] Sin `text-align: center` global ni bordes residuales del template Vite.
- [ ] Navbar limpia, responsive y sin desbordes horizontales.
- [ ] Jerarquía clara entre botón primario (`#1DB954`), secundario y ghost.

### Historia 2: Estudiar Teoría con la claridad intuitiva de Khan Academy
> Como estudiante, quiero ver mis bloques y sus lecciones de un vistazo y, al abrir una lección, concentrarme solo en el concepto, el diapasón/audio y el botón de avanzar.

**Criterios de aceptación:**
- [ ] En `/teoria`, cada bloque disponible muestra sus pasos (`Lección 1`, `Lección 2`, `Desafío`) clicables directamente con estado visual limpio (`○` / `✓`).
- [ ] Los bloques futuros no saturan la vista principal (están organizados en un bloque colapsable/compacto de roadmap).
- [ ] Dentro de una lección, la lectura ocurre en una columna limpia (`≤ 760px`) con barra segmentada superior y mínimo ruido de bordes.
- [ ] Se mantiene el tono didáctico con emojis en textos educativos, reduciendo ruido decorativo en controles y chrome.

---

## 4. Notas por Rol

- **UX/UI:** Priorizar espacio en blanco, tipografía legible (`16px`, `line-height: 1.65`), contraste AA en modo oscuro y un solo foco visual por vista.
- **Experto Musical:** Preservar integridad pedagógica de Bloques 1–3, diapasón `1ª mi`–`6ª MI` y traducción bilingüe.
- **Frontend:** Mantener 100% CSS vanilla, verificar `eslint .`, `vite build` y validar visualmente con captura en navegador.
