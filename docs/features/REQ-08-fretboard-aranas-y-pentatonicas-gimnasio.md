# REQ-08: Guía Visual en `Fretboard` para Arañas y Cajas Pentatónicas en el Gimnasio

- **Ola:** Ola 1 (MVP)
- **Estado:** Completado
- **Prioridad:** Crítica (Ola 1 MVP)
- **Roles involucrados:** Experto Musical (`music-expert`), UX/UI (`ux-ui-designer`), Frontend (`frontend-dev`)
- **Dependencias:** `REQ-03` (traducción de bemoles y notas consistentes en `musicNotes.js`)

---

## 1. Problema y Objetivo

### Problema actual
En `frontend/src/pages/Practice.jsx`, las disciplinas **Acordes Clásicos** y **Power Chords** muestran un diagrama visual SVG (`ChordDiagram`) y las notas del acorde, pero:
- **Ejercicios de Araña (`SPIDER`):** solo muestran un texto plano (`"🕷️ 1-2-3-4"`, `"🕷️ 1-3-2-4"`...) sin ningún soporte visual de dedos/trastes.
- **Cajas Pentatónicas (`PENTATONIC`):** solo muestran `"🎸 Caja 1 (Raíz)"`..`"🎸 Caja 5"`, sin especificar en qué **tonalidad** tocar ni mostrar qué trastes pisar en el mástil. Un principiante no puede practicar pentatónicas mirando únicamente el texto `"Caja 3"`.

### Objetivo
Integrar el componente SVG `<Fretboard />` existente dentro del visor del Gimnasio para los modos **`SPIDER`** y **`PENTATONIC`** (con selector de tonalidad para las 5 cajas pentatónicas y traste base para arañas), haciendo realmente practicables las 4 disciplinas.

---

## 2. Alcance Técnico Detallado

### 2.1. Soporte en `frontend/src/components/Fretboard.jsx`
- Agregar el traste `15` a `INLAY_FRETS` (`[3, 5, 7, 9, 12, 15]`) para que las cajas pentatónicas en tonalidades como `Am` (`maxFret={15}`) muestren el marcador guía del traste 15.

### 2.2. Datos musicales precisos (en `frontend/src/data/practicePatterns.js` o en `Practice.jsx`)
1. **Patrones de Araña (`SPIDER`):**
   - Conservar las 8 permutaciones (`1-2-3-4`, `1-3-2-4`, `1-4-3-2`, `1-2-4-3`, `4-3-2-1`, `4-2-3-1`, `2-1-3-4`, `3-1-2-4`).
   - Controles en *Parámetros de disciplina*: **Traste de inicio** (`Traste 1`, `Traste 5` por defecto, `Traste 7`) y **Compases por araña** (`1`, `2` por defecto o `4` compases, bajando de cuerda `6ª → 5ª → 4ª → 3ª` en cada compás del ciclo).
   - **Animación pulso a pulso + previsualización anticipada:** tira secuencial animada (`1º Dedo X → 2º Dedo Y → ...`) sincronizada con `beatIndex` del metrónomo iluminando el dedo exacto en cada clic tanto en la tira como en `<Fretboard maxFret={12} interactive={false} />`, previsualización ya visible durante el *count-in* con el dedo inicial marcado y fichas compactas en *A continuación*.
2. **Las 5 Cajas de la Escala Pentatónica Menor (`PENTATONIC`):**
   - Agregar selector de **Tonalidad menor** en *Parámetros de disciplina*: `Em` (por defecto, las 5 cajas entran limpias en trastes `0–12`), `Gm`, `Am`, `Bm`, `Dm`.
   - Definir las **5 formas exactas de 2 notas por cuerda** (validadas musicalmente con intervalos `1 – 3b – 4 – 5 – 7b` y regla `SOL → SI`):
     - Ejemplo en `Em` (`0–12`, `[6ª, 5ª, 4ª, 3ª, 2ª, 1ª]`):
       - **Caja 1 (`0–3`):** 6ª `0,3` · 5ª `0,2` · 4ª `0,2` · 3ª `0,2` · 2ª `0,3` · 1ª `0,3`
       - **Caja 2 (`2–5`):** 6ª `3,5` · 5ª `2,5` · 4ª `2,5` · 3ª `2,4` · 2ª `3,5` · 1ª `3,5`
       - **Caja 3 (`4–8`):** 6ª `5,7` · 5ª `5,7` · 4ª `5,7` · 3ª `4,7` · 2ª `5,8` · 1ª `5,7`
       - **Caja 4 (`7–10`):** 6ª `7,10` · 5ª `7,10` · 4ª `7,9` · 3ª `7,9` · 2ª `8,10` · 1ª `7,10`
       - **Caja 5 (`9–12`):** 6ª `10,12` · 5ª `10,12` · 4ª `9,12` · 3ª `9,12` · 2ª `10,12` · 1ª `10,12`
     - Transponer dinámicamente por offset de semitonos respecto a `Em` (haciendo wrap de `-12` cuando supera traste `15`, usando `maxFret={15}` cuando alguna nota supere el traste `12` y `maxFret={12}` en `Em`).
   - En `<Fretboard />`, resaltar las **tónicas** (`samePitchClass(note, root)`) con `variant: 'primary'` (verde) y las demás notas de la caja con `variant: 'secondary'`, mostrando su nombre en español correcto (ej. `Sib`, `Mib` en `Gm` vía `REQ-03`).
   - Agregar toggle en *Filtros de visión* de `SPIDER` y `PENTATONIC`: `Mostrar guía en el diapasón` (activado por defecto).

### 2.3. Limpieza visual en `Practice.jsx`
- Ajustar `chord-screen` para que `<Fretboard />` encaje con buen respiro horizontal en el panel derecho (ya cuenta con ~900px útiles gracias al layout de `1400px`) y scroll horizontal suave en móvil.
- Mantener la etiqueta de `Caja N` limpia junto al rango de trastes calculado (ej. `Caja 1 · Am (trastes 5–8)`).

---

## 3. Fuera de Alcance
- Animación nota-por-nota de cada caja al ritmo del metrónomo (el metrónomo sigue marcando el compás y rotando cajas/arañas).
- Escalas modales o pentatónica mayor separada en el Gimnasio.

---

## 4. Criterios de Aceptación
- [x] En `/practica` → **Ejercicios de Araña**, se muestra una tira secuencial animada y el `<Fretboard />` iluminando el dedo activo pulso a pulso (`1 → 2 → 3 → 4`), con previsualización durante la cuenta previa, fichas anticipadas en *A continuación*, traste base (`1/5/7`) y selector de `1/2/4` compases bajando de cuerda (`6ª → 5ª → 4ª → 3ª`).
- [x] En `/practica` → **Cajas Pentatónicas**, el usuario puede elegir tonalidad (`Em`, `Gm`, `Am`, `Bm`, `Dm`) y al iniciar ve las 12 posiciones exactas (2 notas por cuerda) de la caja activa sobre `<Fretboard />` con las tónicas destacadas en verde.
- [x] Ninguna nota de las 5 cajas en `Em`, `Gm`, `Am`, `Bm` o `Dm` queda recortada fuera del rango visible del `Fretboard` ni muestra notas fuera de la escala pentatónica menor correspondiente.
- [x] En `Gm` y `Dm`, las notas bemoles se muestran correctamente (`Sib`, `Mib`) sin mezclar sostenidos erróneos.
- [x] Funciona correctamente en Modo Claro, Modo Oscuro y pantallas móviles (`≤ 780px`) sin romper el layout.
- [x] `npm.cmd run lint` y `npm.cmd run build` pasan sin errores ni warnings.

---

## 5. Plan de Verificación
1. `cd frontend && npm.cmd run lint && npm.cmd run build`.
2. Validación musical con `@tonaljs/tonal`: comprobar que las 12 posiciones generadas para cada una de las 5 cajas en las 5 tonalidades (`Em`, `Gm`, `Am`, `Bm`, `Dm`) pertenecen exactamente a `Scale.get('<root> minor pentatonic').notes`.
3. Prueba visual en `/practica` recorriendo `SPIDER` (trastes 1/5/7) y `PENTATONIC` (las 5 tonalidades) en Claro/Oscuro y desktop/móvil.
