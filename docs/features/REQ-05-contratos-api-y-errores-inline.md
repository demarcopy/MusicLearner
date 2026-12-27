# REQ-05: Contratos Front–Back Endurecidos y Errores Inline en UI

- **Ola:** Ola 1 (MVP)
- **Estado:** Listo para desarrollo
- **Prioridad:** Crítica
- **Roles involucrados:** Backend (`backend-dev`), Ciberseguridad (`security-expert`), Frontend (`frontend-dev`), UX/UI (`ux-ui-designer`)
- **Dependencias:** Ninguna *(desbloquea `REQ-10`)*

---

## 1. Problema y Objetivo

### Problema actual
- **Falsos `404` en Backend:** `backend/src/routes/songs.js` (líneas 40 y 101) y `backend/src/routes/routines.js` (líneas 47 y 106) devuelven `404` ante *cualquier* `error` de Supabase en `GET /:id` y `PUT /:id`, ocultando errores reales de base de datos o red (`500`).
- **Validación incompleta en `PUT /api/routines/:id`:** las reglas `exercises.*.name` y `exercises.*.durationMinutes` tienen `.optional()`, lo que permite enviar objetos incompletos dentro del array `exercises` y persistir `NaN` o `"undefined"` al pasar por `sanitizeExercises`.
- **Warning de deprecación en Express:** `backend/src/index.js` importa `rateLimit` como default export (`WRN_ERL_DEPRECATED_DEFAULT_EXPORT`).
- **Errores silenciosos y diálogos bloqueantes en Frontend:**
  - `Library.jsx` y `Routines.jsx` solo imprimen `console.error(...)` si falla guardar notas, guardar una rutina o borrar un ítem, sin informar nada al usuario.
  - `Library.jsx` (`handleDelete`), `Routines.jsx` (`deleteCustomRoutine`) y `Practice.jsx` (`handleToggleChord`) usan `window.confirm(...)` y `window.alert(...)` nativos del navegador, rompiendo el estilo visual y el flujo en móvil/atril.

### Objetivo
Sanear los contratos REST del backend y reemplazar los errores mudos y diálogos nativos del frontend por **manejo explícito de errores HTTP y confirmaciones inline** en estilo *Wonder Blocks* (Claro/Oscuro).

---

## 2. Alcance Técnico Detallado

### 2.1. Backend (`backend/src/`)
1. **`backend/src/index.js`:**
   - Cambiar `import rateLimit from 'express-rate-limit'` a `import { rateLimit } from 'express-rate-limit'`.
2. **`backend/src/routes/songs.js` y `backend/src/routes/routines.js`:**
   - En `GET /:id` y `PUT /:id`, diferenciar recurso no encontrado de error de base de datos:
     ```js
     if (error) {
       if (error.code === 'PGRST116') {
         return res.status(404).json({ error: 'Canción no encontrada' }) // o 'Rutina no encontrada'
       }
       throw error
     }
     ```
3. **`backend/src/routes/routines.js` (`PUT /:id`):**
   - Condicionar la validación de elementos de `exercises` con `.if(body('exercises').exists())` exigiendo obligatoriamente `name` (trim, no vacío, máx 150) y `durationMinutes` (int 1..180) sin `.optional()` en los campos internos.

### 2.2. Frontend (`frontend/src/services/` y `pages/`)
1. **Mensajes de error legibles en `api.js`:**
   - Al fallar una respuesta HTTP (`!res.ok`), extraer el mensaje legible desde `body.error` o desde `body.errors?.[0]?.msg` (formato de `express-validator`) para que la UI muestre el motivo real de validación en español.
2. **Eliminación de `alert` y `window.confirm`:**
   - **`Library.jsx`:**
     - Agregar estado `actionError` (mostrado en un banner discreto `.inline-alert.error` usando `--danger-bg`/`--danger-border`/`--danger-text`, con botón cerrar `✕`).
     - Reemplazar `window.confirm` de borrado por confirmación inline de 2 pasos en la tarjeta (`confirmDeleteId`: muestra `¿Borrar?` + botones `Sí, borrar` / `Cancelar`).
   - **`Routines.jsx`:**
     - Agregar estado `actionError` en Dashboard y Builder (validación visible si falta nombre o fases, o si falla el guardado/borrado).
     - Reemplazar `window.confirm` de borrado por confirmación inline de 2 pasos (`confirmDeleteId`).
   - **`Practice.jsx`:**
     - Reemplazar `alert('¡Cuidado! Debes dejar activos al menos 2 acordes.')` por un aviso inline discreto (`.inline-alert.warn` usando `--warn-*`) que se limpia automáticamente al activar otro acorde o cambiar de modo.

---

## 3. Fuera de Alcance
- Sistema de toasts globales con portal o librería externa de notificaciones.
- Cambios en autenticación/login (cubierto por `003-sistema-login.md`).

---

## 4. Criterios de Aceptación
- [ ] Al arrancar el backend (`npm.cmd run dev`), no aparece ningún `DeprecationWarning` de `express-rate-limit`.
- [ ] `PUT /api/routines/:id` rechaza con `400` un payload como `{ "exercises": [{ "name": "Solo nombre" }] }` o `{ "exercises": [{ "durationMinutes": 5 }] }`.
- [ ] `GET /api/songs/:id` y `PUT /api/songs/:id` (y equivalentes en `routines`) devuelven `404` únicamente para `PGRST116` y propagan otros errores a `errorHandler` (`500` genérico sin fuga interna).
- [ ] Cero ocurrencias de `window.confirm(` o `alert(` en `frontend/src/`.
- [ ] En `Library`, `Routines` y `Practice`, los errores de API (`400`/`429`/`500`) y las confirmaciones de borrado se muestran inline con contraste WCAG AA en Modo Claro y Modo Oscuro.
- [ ] El fallback offline (`localStorage`) sigue funcionando igual si el backend no responde.

---

## 5. Plan de Verificación
1. Backend: `node --check` en todos los archivos de `backend/src/` + pruebas HTTP `400`, `404` y `PUT /api/routines/:id` con payload inválido.
2. Frontend: `npm.cmd run lint`, `npm.cmd run build` y búsqueda de `window.confirm` / `alert(` (debe devolver 0).
3. Prueba manual en `/`, `/practica` y `/rutinas` probando borrado con confirmación inline y mínimo de 2 acordes en Gimnasio.
