# REQ-01: Motor Web Audio Unificado con Scheduler Lookahead y Corte Limpio

- **Ola:** Ola 1 (MVP)
- **Estado:** Listo para desarrollo
- **Prioridad:** Crítica
- **Roles involucrados:** Rol Técnico (`frontend-dev`), Experto Musical (`music-expert`)
- **Dependencias:** Ninguna *(es base obligatoria para `REQ-06`)*

---

## 1. Problema y Objetivo

### Problema actual
- `frontend/src/utils/audioEngine.js` agenda todos los eventos temporales (`playSequence`, `playChord`, `playRhythmFigure`, `playStrumPattern`, `playBeatPattern`) usando `setTimeout` de JavaScript, lo que produce **jitter** (irregularidad audible) y **deriva acumulada** cuando el hilo principal del navegador renderiza UI.
- `frontend/src/pages/Practice.jsx` (líneas 5–31) mantiene un **segundo `AudioContext` independiente** y usa `setInterval` para el metrónomo del Gimnasio, con pulso de onda cuadrada sin filtro y desconectado de `stopPlayback()`.
- `stopPlayback()` cancela únicamente `setTimeout` futuros, pero **no detiene los osciladores/nodos de ganancia que ya comenzaron a sonar**, provocando superposición sucia al cambiar de lección o repetir rápido un ejemplo.

### Objetivo
Unificar toda la síntesis y temporización de MusicLearner en `audioEngine.js` utilizando un **scheduler lookahead basado en `AudioContext.currentTime`** y registro de nodos activos para cortes inmediatos sin clics (*pops*), logrando precisión rítmica profesional sin dependencias externas.

---

## 2. Alcance Técnico Detallado

### 2.1. Núcleo de `frontend/src/utils/audioEngine.js`
1. **Contexto único y seguro:**
   - Centralizar `getAudioContext()` (con reanudación segura `if (ctx.state === 'suspended') ctx.resume()`).
   - Eliminar el `audioCtx` y `playClick` duplicados en `Practice.jsx`.
2. **Registro de nodos activos y `stopPlayback()` limpio:**
   - Mantener una colección interna `activeVoices = new Set()` con `{ oscs, gain }`.
   - Al disparar cualquier nota o clic, registrar la voz y auto-eliminarla en `osc.onended`.
   - Al llamar `stopPlayback()`:
     - Cancelar todos los `setTimeout` / `setInterval` de scheduling y de sincronización UI.
     - Aplicar un fade-out rápido (`gain.cancelScheduledValues(now); gain.setTargetAtTime(0.0001, now, 0.01)`) y `osc.stop(now + 0.03)` sobre cada voz activa para cortar el sonido al instante sin *click* digital.
3. **Scheduling sobre `ctx.currentTime` (lookahead):**
   - Refactorizar `playNoteAt(noteName, startTime, duration, volume)` y `playMetronomeTickAt(level, startTime)` como primitivas con timestamp explícito en segundos de Web Audio.
   - **Eventos finitos** (`playSequence`, `playChord`, `playHarmonicInterval`, `playRhythmFigure`, `playStrumPattern`, `playBeatPattern`): programar los timestamps exactos de audio directamente sobre `ctx.currentTime + offsetSec` y sincronizar los callbacks visuales (`onStep`, `onBeat`, `onDone`) con timers calculados respecto al mismo `baseTime`.
   - **Metrónomo continuo (`startMetronomeLoop` / `stopMetronomeLoop`):** implementar el patrón clásico *Chris Wilson lookahead* (`lookaheadMs = 25`, `scheduleAheadSec = 0.12`):
     - Firma propuesta:
       ```js
       startMetronomeLoop({
         bpm,
         beatsPerBar = 4,
         countInBars = 0,
         onBeat,        // ({ beatIndex, isAccent, isCountIn, barIndex }) => void
         onBarChange    // ({ barIndex }) => void
       })
       ```
     - Permite cambiar de `bpm` o detener sin deriva acumulada (avanzando `nextNoteTime += 60 / bpm` sobre el reloj de hardware).
4. **Sonidos de notificación para Rutinas (soporte a `REQ-06`):**
   - Exponer `playPhaseTransitionSound()` (doble tono cálido ascendente, ej. `E4 → B4`) y `playRoutineCompleteSound()` (arpegio breve `C4–E4–G4–C5`).

### 2.2. Integración en `frontend/src/pages/Practice.jsx`
- Reemplazar `playClick` + `setInterval` por `startMetronomeLoop` / `stopPlayback` importados desde `../utils/audioEngine`.
- Garantizar limpieza en el `return` de `useEffect` al desmontar la página o cambiar de disciplina.

---

## 3. Fuera de Alcance
- Carga de samples WAV/MP3 externos o integración con Tone.js / Web Audio Worklets.
- Polirritmias complejas o cambios de subdivisión (tresillos/semicorcheas) en el metrónomo del Gimnasio.

---

## 4. Criterios de Aceptación
- [ ] Existe un único `AudioContext` en toda la aplicación (eliminado el `audioCtx` local de `Practice.jsx`).
- [ ] El metrónomo en `/practica` mantiene tempo estable (ej. 60, 100 y 160 BPM durante 2 minutos continuos) sin deriva perceptible frente a un metrónomo externo.
- [ ] `playBeatPattern`, `playRhythmFigure`, `playStrumPattern`, `playSequence` y `playChord` en `/teoria` programan su audio sobre `ctx.currentTime` manteniendo retrocompatibilidad con todos los widgets actuales (`b1`–`b6`).
- [ ] Al pulsar `Detener`, cambiar de lección o salir de `/teoria` o `/practica`, `stopPlayback()` corta inmediatamente notas largas y clics sin superposiciones ni *pops* audibles.
- [ ] `npm.cmd run lint` termina con 0 errores y 0 warnings, y `npm.cmd run build` compila limpio.

---

## 5. Plan de Verificación
1. `cd frontend && npm.cmd run lint && npm.cmd run build`.
2. Prueba manual en `/practica`: probar 60, 120 y 160 BPM, cambiar de modo en medio de un compás y salir a `/teoria` comprobando silencio inmediato.
3. Prueba manual en `/teoria`: probar los widgets de `b1`–`b6` (compases 4/4, 3/4, 6/8, figuras rítmicas, rasgueos, intervalos y Laboratorios) verificando sincronización visual y corte limpio.
