# REQ-10: Edición de Rutinas Existentes y Puentes entre Módulos

- **Ola:** Ola 1 (MVP)
- **Estado:** Listo para desarrollo
- **Prioridad:** Crítica (Ola 1 MVP)
- **Roles involucrados:** PM (`pm-product`), UX/UI (`ux-ui-designer`), Frontend (`frontend-dev`)
- **Dependencias:** `REQ-05` (validación limpia de `PUT /api/routines/:id` y manejo inline de errores)

---

## 1. Problema y Objetivo

### Problema actual
1. **No se pueden editar rutinas ya creadas:** aunque el backend ya expone `PUT /api/routines/:id`, en el frontend (`routinesService.js` y `Routines.jsx`) si un guitarrista quiere sumar 5 minutos a una fase, cambiar el orden o corregir un nombre, tiene que **borrar la rutina entera y volver a crearla desde cero**.
2. **Módulos desconectados entre sí:** Teoría (`/teoria`), Gimnasio (`/practica`), Rutinas (`/rutinas`) y Biblioteca (`/`) funcionan como islas separadas. El usuario que termina de estudiar Power Chords o Escalas en Teoría no tiene un salto directo al modo correspondiente del Gimnasio, ni desde una rutina puede abrir rápidamente el Gimnasio o su Biblioteca.

### Objetivo
Completar el ciclo CRUD de Rutinas (edición + reordenamiento de fases con soporte online/offline) y crear **puentes de navegación directos** entre Teoría, Gimnasio, Rutinas y Biblioteca mediante React Router y query params, sin cambios de esquema en base de datos.

---

## 2. Alcance Técnico Detallado

### 2.1. Edición y reordenamiento de rutinas (`routinesService.js` + `Routines.jsx`)
1. **`frontend/src/services/routinesService.js`:**
   - Agregar `updateRoutine(id, updates)`:
     - Si `UUID_REGEX.test(id)`, invocar `api(\`/api/routines/\${id}\`, { method: 'PUT', body: JSON.stringify(updates) })`.
     - Si devuelve datos del servidor, retornarlos; si el backend está offline (`null`) o el ID es local, actualizar la rutina correspondiente en `localStorage` (`misRutinasMusicales`) y devolver el objeto actualizado.
2. **`frontend/src/pages/Routines.jsx`:**
   - Agregar estado `editingRoutineId` (`null` al crear nueva, o `routine.id` al editar).
   - En cada tarjeta de `Mis rutinas`, agregar botón secundario `.btn-quiet` **`Editar`** junto al botón de borrar.
   - Al hacer clic en `Editar`, abrir la vista `BUILDER` precargada con `routine.name` y copia de `routine.exercises`, cambiando el título a **`Editar rutina`** y el botón primario a **`Guardar cambios`**.
   - Permitir **reordenar fases** en el resumen del Builder con botones compactos `↑` y `↓` (deshabilitados en primer/último elemento respectivamente) y permitir editar la duración de una fase existente o quitarla.
   - Al guardar: llamar `updateRoutine` si `editingRoutineId` existe (actualizando el array `dbRoutines` in-place sin duplicar), o `createRoutine` si es nueva. Al volver al Dashboard, resetear `editingRoutineId = null`.

### 2.2. Puentes directos entre módulos (sin cambios de DB)
1. **Soporte de query params en Gimnasio (`/practica` — `Practice.jsx`):**
   - Leer `useSearchParams()` al inicializar `practiceMode`: si `?mode=` es uno de `CHORDS`, `POWER_CHORDS`, `SPIDER` o `PENTATONIC`, abrir directamente en esa disciplina.
   - Si `?key=` está presente en modo `PENTATONIC` (ej. `/practica?mode=PENTATONIC&key=Am`, integrado con `REQ-08`), seleccionar esa tonalidad inicial.
2. **Puentes desde Teoría (`Theory.jsx`):**
   - En `b5` (*La Quinta Justa y el Power Chord*): enlace discreto `.btn-quiet` → `<Link to="/practica?mode=POWER_CHORDS">Practicar Power Chords en el Gimnasio →</Link>`.
   - En **Laboratorio de Acordes**: enlace discreto → `<Link to="/practica?mode=CHORDS">Practicar acordes en el Gimnasio →</Link>`.
   - En **Laboratorio de Escalas** (cuando el tipo seleccionado es pentatónica): enlace discreto → `<Link to="/practica?mode=PENTATONIC">Practicar Cajas en el Gimnasio →</Link>`.
3. **Accesos rápidos desde el Reproductor de Rutinas (`Routines.jsx` — `PLAYER`):**
   - En el panel lateral (*Cola de fases*), agregar una fila compacta de accesos útiles contextuales sin abandonar el diseño calmo (*"Abrir Gimnasio"* → `/practica`, *"Abrir Biblioteca"* → `/`), o detectar palabras clave en el nombre de la fase activa (`power chord` → `/practica?mode=POWER_CHORDS`, `araña` → `/practica?mode=SPIDER`, `pentatónica` → `/practica?mode=PENTATONIC`, `canción` → `/`) mostrando un botón contextual `.btn-quiet` discreto para abrir esa herramienta en una nueva pestaña (`target="_blank"`) sin detener el cronómetro activo de la rutina.

---

## 3. Fuera de Alcance
- Modificar el esquema JSONB de `routines.exercises` en Supabase para guardar metadatos de enlaces personalizados.
- Editar o borrar las plantillas sugeridas por defecto (`defaultRoutines`, aunque se podría evaluar *"Duplicar plantilla"* en una futura iteración).

---

## 4. Criterios de Aceptación
- [ ] En `/rutinas`, cada rutina propia tiene botón **`Editar`** que abre el Builder precargado con su nombre y sus fases.
- [ ] Desde el Builder se pueden reordenar fases (`↑`/`↓`), agregar o quitar fases y guardar los cambios vía `PUT /api/routines/:id` (online) o `localStorage` (offline), actualizando la rutina sin duplicarla.
- [ ] Al cancelar/volver desde edición y pulsar `+ Nueva rutina`, el formulario abre limpio (sin restos de la rutina editada anteriormente).
- [ ] Navegar a `/practica?mode=POWER_CHORDS`, `/practica?mode=SPIDER` o `/practica?mode=PENTATONIC` abre el Gimnasio directamente en la disciplina indicada (y ante un `?mode=` inválido cae de forma segura a `CHORDS`).
- [ ] Los enlaces desde `/teoria` y el acceso contextual desde el Reproductor de Rutinas funcionan sin errores en consola ni pérdida del cronómetro activo.
- [ ] `npm.cmd run lint` y `npm.cmd run build` pasan con 0 errores y 0 warnings.

---

## 5. Plan de Verificación
1. `cd frontend && npm.cmd run lint && npm.cmd run build`.
2. Prueba online (backend activo en `localhost:3001`): crear rutina → editar nombre y reordenar fases → recargar F5 y verificar persistencia en Supabase.
3. Prueba offline (backend detenido): crear rutina local → editarla → recargar F5 y verificar persistencia en `localStorage`.
4. Probar navegación directa a `/practica?mode=PENTATONIC`, `/practica?mode=POWER_CHORDS` y `/practica?mode=INVALIDO`, más los puentes desde `/teoria` y `/rutinas`.
