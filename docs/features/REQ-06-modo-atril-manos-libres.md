# REQ-06: Modo "Atril / Manos Libres" en Gimnasio y Rutinas

- **Ola:** Ola 1 (MVP)
- **Estado:** Listo para desarrollo
- **Prioridad:** Crítica
- **Roles involucrados:** PM (`pm-product`), UX/UI (`ux-ui-designer`), Frontend (`frontend-dev`)
- **Dependencias:** `REQ-01` (usa `startMetronomeLoop`, `playPhaseTransitionSound` y `playRoutineCompleteSound` de `audioEngine.js`)

---

## 1. Problema y Objetivo

### Problema actual
Cuando el guitarrista practica con el instrumento encima (a ~1 metro de la PC o usando el celular en un atril):
- En el **Gimnasio (`Practice.jsx`)**, al presionar *Iniciar* el primer acorde aparece inmediatamente en el mismo instante que el primer clic (no hay tiempo de acomodar las manos en el mástil), y tampoco hay un indicador visual del pulso actual (`1 – 2 – 3 – 4`) para anticipar el próximo cambio de acorde.
- En el **Reproductor de Rutinas (`Routines.jsx`)**, los cambios de fase y la finalización son completamente silenciosos: si el usuario mira su guitarra, no se entera cuándo terminó un ejercicio de 5 minutos.
- No hay atajos de teclado (`Espacio`) para pausar/iniciar rápido, y en móviles/tablets la pantalla se bloquea automáticamente a los pocos minutos de práctica.

### Objetivo
Convertir el **Gimnasio** y el **Reproductor de Rutinas** en verdaderos atriles digitales manos libres mediante *count-in*, pulso visual en tiempo real, avisos sonoros de transición, atajos de teclado y `Screen Wake Lock`.

---

## 2. Alcance Técnico Detallado

### 2.1. Helper `frontend/src/utils/wakeLock.js`
- Implementar un helper liviano (sin librerías) para `navigator.wakeLock`:
  - `requestWakeLock()` → solicita `navigator.wakeLock.request('screen')` dentro de `try/catch` (falla en silencio si el navegador no soporta la API o si la pestaña está oculta).
  - `releaseWakeLock()` → libera el lock activo si existe.
  - Manejo de evento `visibilitychange`: re-adquirir el lock automáticamente si la sesión sigue corriendo al volver a la pestaña.

### 2.2. Mejoras en Gimnasio (`frontend/src/pages/Practice.jsx` + `App.css`)
1. **Cuenta previa (*Count-in*):**
   - Toggle en *Filtros de visión* (activado por defecto): `Cuenta previa (1 compás)`.
   - Al iniciar con count-in activo, durante los primeros 4 pulsos la pantalla muestra `Preparate... 4 · 3 · 2 · 1` (o `1 · 2 · 3 · 4`) y ya anticipa el primer acorde en `A continuación`, pasando a ser el acorde activo exactamente al caer el pulso 1 del compás siguiente.
2. **Indicador visual de pulso (`1 – 2 – 3 – 4`):**
   - Tira compacta de 4 puntos/círculos encima o debajo del visor principal sincronizada con `onBeat` del scheduler de `REQ-01` (pulso `1` resaltado con `--primary-color`, pulsos `2–4` con `--secondary-note` / `--text-color`).
3. **Atajo de teclado:**
   - Listener `keydown`: tecla `Espacio` inicia/detiene el metrónomo (ignorando eventos si `document.activeElement` es `INPUT`, `TEXTAREA`, `SELECT` o `BUTTON` con foco explícito para evitar doble disparo). Mostrar pista discreta debajo del botón (`Atajo: Espacio`).
4. **Wake Lock:** activo mientras `isPlaying === true`, liberado al detener o desmontar.

### 2.3. Mejoras en Reproductor de Rutinas (`frontend/src/pages/Routines.jsx` + `App.css`)
1. **Avisos sonoros con toggle:**
   - Estado `soundEnabled` (activado por defecto, botón toggle discreto `Sonido: Activado / Silenciado` en controles del Player).
   - Al avanzar automáticamente de una fase a la siguiente → disparar `playPhaseTransitionSound()`.
   - Al completar la última fase → disparar `playRoutineCompleteSound()`.
   - **Regla React 19 StrictMode (`frontend-dev`):** nunca disparar audio dentro del updater `setPlayerState(prev => ...)`. Disparar los sonidos en un `useEffect` que observe transiciones de `playerState.exerciseIndex` / `isFinished` (o al saltar manualmente).
2. **Atajos de teclado en `view === 'PLAYER'`:**
   - `Espacio`: pausar / reanudar (si no terminó).
   - `ArrowRight` o `N`: saltar a la siguiente fase.
   - Mostrar pista discreta de atajos debajo de los controles (`Espacio: pausar · →: saltar`).
3. **Wake Lock:** activo mientras `view === 'PLAYER' && !isPaused && !isFinished`, liberado al pausar, finalizar o salir.

---

## 3. Fuera de Alcance
- Control por voz o pedal Bluetooth MIDI.
- Modo pantalla completa (`Fullscreen API`) obligatorio.

---

## 4. Criterios de Aceptación
- [ ] En `/practica`, con *Cuenta previa* activada, al pulsar Iniciar suenan 4 pulsos de preparación indicando el pulso actual y el primer acorde entra exactamente en el pulso 1 siguiente.
- [ ] Durante la práctica en `/practica`, los 4 indicadores de pulso se iluminan en sincronía con el clic del metrónomo (acento visible en el pulso 1) en Modo Claro y Oscuro.
- [ ] Presionar `Espacio` inicia/detiene el Gimnasio y pausa/reanuda el Reproductor de Rutinas sin scrollear la página y sin interferir al escribir un número en el input de BPM.
- [ ] En `/rutinas` (`PLAYER`), al terminar una fase suena la transición y al finalizar la rutina suena el aviso de cierre (y quedan mudos si el usuario silencia el sonido).
- [ ] No se ejecuta ningún efecto secundario de audio dentro de `setState(prev => ...)` (compatible con React 19 StrictMode sin doble disparo).
- [ ] `wakeLock.js` se activa en práctica/rutina activa y degrada sin errores en navegadores sin soporte.

---

## 5. Plan de Verificación
1. `cd frontend && npm.cmd run lint && npm.cmd run build`.
2. Prueba manual en `/practica`: probar count-in activado y desactivado, pulso visual a 60 y 120 BPM, tecla `Espacio` (fuera y dentro del input BPM).
3. Prueba manual en `/rutinas`: crear rutina corta (1 min o saltar fases) verificando aviso sonoro, botón silenciar, atajos `Espacio` y `→`, y limpieza al volver al Dashboard.
