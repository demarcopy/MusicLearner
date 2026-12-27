# REQ-03: Enarmonía de Bemoles y Audio Estrictamente Ascendente

- **Ola:** Ola 1 (MVP)
- **Estado:** Listo para desarrollo
- **Prioridad:** Crítica
- **Roles involucrados:** Experto Musical (`music-expert`), Frontend (`frontend-dev`)
- **Dependencias:** Ninguna *(es base obligatoria para `REQ-08`)*

---

## 1. Problema y Objetivo

### Problema actual
1. **Etiquetas musicales incorrectas en tonalidades con bemoles:** `frontend/src/utils/musicNotes.js` usa `Note.fromMidiSharps(midi)` en `getNoteAtFret()`. Como resultado, en el Laboratorio de Escalas y Acordes de `Theory.jsx`, al elegir **Fa Mayor (`F`)** o **Do menor (`Cm`)**, el diapasón muestra `La#`, `Re#` o `Sol#` en lugar de los bemoles correctos `Sib`, `Mib`, `Lab`.
2. **Sin soporte para dobles alteraciones (`##`/`bb`):** si `@tonaljs/tonal` devuelve notas como `F##` (ej. al consultar `G# major`), `EN_TO_ES[pc]` no encuentra coincidencia y muestra texto en inglés (`F##`) mezclado con español.
3. **Bug de octavas en audio de escalas (`Theory.jsx`, líneas 141–145):** la heurística `const octave = idx >= 5 && ['C', 'C#', 'D', 'D#', 'E'].includes(n) ? 4 : 3` hace que escalas como `G major`, `A major`, `B major` o `A minor` **salten hacia abajo** a mitad de la escala (ej. en `G major`, después de `B3` cae a `C3` en lugar de subir a `C4`) y nunca cierra en la octava superior.

### Objetivo
Garantizar rigor musical total en traducciones bilingües (incluyendo bemoles y dobles alteraciones), etiquetas del diapasón y reproducción estrictamente ascendente de escalas y acordes en `musicNotes.js` y `Theory.jsx`.

---

## 2. Alcance Técnico Detallado

### 2.1. Mejoras en `frontend/src/utils/musicNotes.js`
1. **Traductor robusto `toSpanishNote(noteName)`:**
   - Parsear letra base (`C→Do, D→Re, E→Mi, F→Fa, G→Sol, A→La, B→Si`) + cualquier accidental (`#`, `b`, `##`, `bb`), de modo que nunca se devuelva una nota en inglés sin traducir (ej. `F## → Fa##`, `Bbb → Sibb`, `Bb → Sib`).
2. **Lista de tonalidades prácticas (`PRACTICAL_KEYS`):**
   - Exportar `PRACTICAL_KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']` para selectores de escalas/tonalidades que evitan tonalidades teóricas con dobles sostenidos (`G#`, `D#`, `A#`).
3. **Soporte opcional de bemoles en `getNoteAtFret(openNote, fret, preferFlats = false)`:**
   - Usar `preferFlats ? Note.fromMidi(midi) : Note.fromMidiSharps(midi)` manteniendo `false` por defecto (100% retrocompatible).
4. **Helpers de audio estrictamente ascendente:**
   - `buildAscendingScaleNotes(pitchClasses, startOctave = 3, includeOctave = true)`:
     - Calcula el MIDI de cada nota asegurando que `midi > prevMidi` (incrementando la octava solo cuando el chroma de la nota actual es menor o igual al anterior).
     - Si `includeOctave` es `true`, agrega la tónica una octava arriba al final (8 notas para escalas heptatónicas, 6 para pentatónicas).
   - `buildChordVoicingNotes(pitchClasses, startOctave = 3)`:
     - Misma garantía de MIDI estrictamente creciente para que tríadas y tétradas (`maj7`, `7`, `m7`) suenen limpias y en orden ascendente para cualquier tónica.

### 2.2. Corrección de Laboratorios en `frontend/src/pages/Theory.jsx`
- Usar `PRACTICAL_KEYS` en el selector de raíz del Laboratorio de Escalas (y Acordes) para evitar tonalidades con `##`.
- Reemplazar `scaleAudioNotes` y `chordAudioNotes` (líneas 141–145) por `buildAscendingScaleNotes(currentScale.notes, 3, true)` y `buildChordVoicingNotes(currentChord.notes, 3)`.
- Pasar `label: toSpanishNote(n)` dentro de `highlightedNotes` al `<Fretboard />` en ambos Laboratorios (Escalas y Acordes) para que los puntos iluminados muestren exactamente `Sib`, `Mib`, `Lab` cuando la escala o acorde usa bemoles.

---

## 3. Fuera de Alcance
- Cambiar `CHROMATIC_NOTES` usado en el módulo `b1` (que enseña deliberadamente el orden cromático con sostenidos y su equivalencia enarmónica).
- Reproducir voicings reales cuerda-por-cuerda de guitarra en el Laboratorio (se evalúa en módulos de Teoría Fase 3).

---

## 4. Criterios de Aceptación
- [ ] En `/teoria` → **Laboratorio de Escalas**, al elegir **Fa Mayor (`F`)** se muestra `Fa · Sol · La · Sib · Do · Re · Mi` tanto en el texto superior como en los círculos del `Fretboard` (cero apariciones de `La#`).
- [ ] Al elegir **Do menor (`C minor`)** o **Mib Mayor (`Eb major`)**, todas las alteraciones aparecen como bemoles en español (`Mib`, `Lab`, `Sib`) y nunca hay notas en inglés.
- [ ] Al pulsar **Escuchar escala** en `C`, `G`, `A`, `F`, `Bb` y `Eb` (Mayor, Menor y Pentatónica), todas las notas suben estrictamente en frecuencia y cierran en la tónica una octava arriba.
- [ ] `toSpanishNote('F##')` devuelve `'Fa##'` y `toSpanishNote('Bb')` devuelve `'Sib'`.
- [ ] `npm.cmd run lint` y `npm.cmd run build` pasan sin errores ni warnings.

---

## 5. Plan de Verificación
1. `cd frontend && npm.cmd run lint && npm.cmd run build`.
2. Prueba rápida en Node sobre `buildAscendingScaleNotes` para las 12 tonalidades de `PRACTICAL_KEYS` comprobando `Note.midi(notes[i]) > Note.midi(notes[i - 1])` en todos los pasos.
3. Prueba visual y auditiva en `/teoria` → Laboratorios (Escalas y Acordes) probando `F major`, `Bb major`, `G major`, `A minor` y `Cm`.
