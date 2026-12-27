# REQ-02: Ampliar `ChordDiagram.jsx` con Séptimas, Cejillas y Barra Visual

- **Ola:** Ola 1 (MVP)
- **Estado:** Listo para desarrollo
- **Prioridad:** Crítica
- **Roles involucrados:** Experto Musical (`music-expert`), UX/UI (`ux-ui-designer`), Frontend (`frontend-dev`)
- **Dependencias:** Ninguna

---

## 1. Problema y Objetivo

### Problema actual
- `frontend/src/components/ChordDiagram.jsx` solo contiene **21 formas** (`C..B` en Mayor, menor y Power Chord `5`).
- El **Laboratorio de Acordes** de `Theory.jsx` ya permite elegir `maj7`, `7` y `m7`, pero `ChordDiagram` devuelve `null` para el 100% de esos acordes, dejando la interfaz sin diagrama.
- Los acordes con cejilla existentes (`F`, `Fm`, `Gm`, `Cm`, `B`, `Bm`) se dibujan como puntos sueltos sin indicar visualmente la **barra de cejilla del dedo índice**.

### Objetivo
Incorporar **29 digitaciones validadas ergonómicamente** (todas las séptimas naturales, cejillas adicionales y acordes disminuidos diatónicos), sumar soporte opcional `customShape` y renderizar una **barra visual de cejilla** en SVG paramétrico adaptable a Modo Claro y Oscuro.

---

## 2. Alcance Técnico Detallado

### 2.1. Nuevos `chordShapes` en `frontend/src/components/ChordDiagram.jsx`
Regla invariable de dominio: array de 6 elementos `[6ª MI, 5ª LA, 4ª RE, 3ª SOL, 2ª SI, 1ª mi]`, `-1` = muda (`X`), `0` = al aire (`O`), `> 0` = traste; alcance físico `<= 4` trastes en la ventana visual.

- **21 acordes con séptima (`maj7`, `7`, `m7` para `C..B`):**
  - `'Cmaj7': [-1, 3, 2, 0, 0, 0]` · `'C7': [-1, 3, 2, 3, 1, 0]` · `'Cm7': [-1, 3, 5, 3, 4, 3]`
  - `'Dmaj7': [-1, -1, 0, 2, 2, 2]` · `'D7': [-1, -1, 0, 2, 1, 2]` · `'Dm7': [-1, -1, 0, 2, 1, 1]`
  - `'Emaj7': [0, 2, 1, 1, 0, 0]` · `'E7': [0, 2, 0, 1, 0, 0]` · `'Em7': [0, 2, 0, 0, 0, 0]`
  - `'Fmaj7': [-1, -1, 3, 2, 1, 0]` · `'F7': [1, 3, 1, 2, 1, 1]` · `'Fm7': [1, 3, 1, 1, 1, 1]`
  - `'Gmaj7': [3, 2, 0, 0, 0, 2]` · `'G7': [3, 2, 0, 0, 0, 1]` · `'Gm7': [3, 5, 3, 3, 3, 3]`
  - `'Amaj7': [-1, 0, 2, 1, 2, 0]` · `'A7': [-1, 0, 2, 0, 2, 0]` · `'Am7': [-1, 0, 2, 0, 1, 0]`
  - `'Bmaj7': [-1, 2, 4, 3, 4, 2]` · `'B7': [-1, 2, 1, 2, 0, 2]` · `'Bm7': [-1, 2, 4, 2, 3, 2]`
- **8 cejillas y acordes diatónicos (`b8` y `b12`):**
  - `'Bb': [-1, 1, 3, 3, 3, 1]` · `'F#m': [2, 4, 4, 2, 2, 2]` · `'C#m': [-1, 4, 6, 6, 5, 4]`
  - `'Bdim': [-1, 2, 3, 4, 3, -1]` · `'F#dim': [2, 3, 4, 2, -1, -1]` · `'C#dim': [-1, 4, 5, 6, 5, -1]` · `'G#dim': [4, 5, 6, 4, -1, -1]` · `'Edim': [0, 1, 2, 0, -1, -1]`
- **Soporte de cejillas alteradas desde Laboratorio de Acordes:** agregar alias o resolución simple por transposición opcional (o al menos fallback limpio si un acorde alterado como `C#maj7` no tiene forma fija en el diccionario, mostrando nota discreta *"Sin diagrama abierto; mirá las posiciones en el diapasón"* en vez de desaparecer sin aviso).

### 2.2. Props retrocompatibles y Barra de Cejilla SVG
- Firma: `ChordDiagram({ chordName, customShape = null, barreFret = null })`.
- Si se recibe `customShape` (array válido de 6 números), se usa en lugar de `chordShapes[chordName]`.
- **Detección / dibujo de barra de cejilla:**
  - Si se pasa `barreFret` explícito, o si el traste mínimo (`minFret`) aparece en `>= 2` cuerdas **sin** cuerdas al aire (`0`) entre la primera y última cuerda pisada en ese traste (ej. `F`, `Fm`, `Bm`, `B`, `Cm7`, `Gm7`, `F7`, `Fm7`, `Bb`, `F#m`, `C#m`, `Bm7`, `Bmaj7`, `Dmaj7` parcial `3..1`, `Dm7` parcial `2..1`):
  - Dibujar un `<rect>` horizontal redondeado (`rx="9"`, `height="18"`, `fill="var(--primary-color)"`, `opacity="0.9"`) uniendo desde la primera hasta la última cuerda de la cejilla en `cy = (relativeFret - 0.5) * vSpacing`.
- **Accesibilidad:** agregar `role="img"` y `aria-label` descriptivo (ej. `"Diagrama del acorde Cmaj7"`) al `<svg>`.

---

## 3. Fuera de Alcance
- Múltiples voicings alternativos/inversiones con paginador por acorde.
- Digitación sugerida con números de dedo (`1, 2, 3, 4`) dentro de cada círculo en esta ola.

---

## 4. Criterios de Aceptación
- [ ] En `/teoria` → **Laboratorios → Acordes**, seleccionar cualquier raíz natural (`C, D, E, F, G, A, B`) en `Mayor`, `Menor`, `5`, `maj7`, `7` y `m7` renderiza un `<ChordDiagram>` válido y musicalmente exacto.
- [ ] Los acordes con cejilla (`F`, `Fm`, `B`, `Bm`, `Bb`, `Cm7`, `Gm7`, `F7`, `Fm7`, `Bm7`, `F#m`, `C#m`) muestran una barra de cejilla clara sin solaparse con el indicador de traste (`startFret` / `fr`).
- [ ] Los acordes abiertos sin cejilla (`C`, `G`, `E`, `Em`, `A`, `Am`, `Cmaj7`, `E7`, `Am7`, `G7`) no dibujan barras falsas.
- [ ] El componente sigue siendo 100% retrocompatible con `<ChordDiagram chordName="Am" />` en `Practice.jsx` y funciona con contraste WCAG AA en Modo Claro y Modo Oscuro.
- [ ] `npm.cmd run lint` y `npm.cmd run build` pasan sin errores ni warnings.

---

## 5. Plan de Verificación
1. `cd frontend && npm.cmd run lint && npm.cmd run build`.
2. Recorrer en `/teoria` → Laboratorio de Acordes las 7 raíces naturales × 6 cualidades (42 combinaciones) comprobando visualmente digitación, cejillas y contraste Claro/Oscuro.
3. Verificar en `/practica` (Acordes Clásicos y Power Chords) que el diagrama mantiene tamaño y centrado limpio.
