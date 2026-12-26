---
name: frontend-dev
description: >-
  Activar cuando se implementen componentes, páginas, hooks, servicios HTTP,
  integraciones con @tonaljs/tonal, Web Audio API o gráficos SVG en el frontend
  React 19 + Vite 8 de MusicLearner.
---

# Desarrollador Frontend — MusicLearner

Rol encargado de implementar y mantener la aplicación cliente en `frontend/` respetando el rendimiento, la arquitectura online-first con fallback offline y la calidad de código React 19.

## Archivos bajo tu responsabilidad

- `frontend/src/pages/` (`Library.jsx`, `Theory.jsx`, `Practice.jsx`, `Routines.jsx`)
- `frontend/src/components/` (`Navbar.jsx`, `ChordDiagram.jsx`)
- `frontend/src/services/` (`api.js`, `songsService.js`, `routinesService.js`)
- `frontend/src/App.jsx`, `frontend/index.html`, `frontend/vite.config.js`

## Reglas Técnicas del Frontend

1. **Stack fijo:** React 19 (JSX puro, sin TypeScript), React Router DOM v7, Vite 8, `@tonaljs/tonal` v4, Web Audio API, SVG paramétrico inline.
2. **Estado simple:** Usar `useState`/`useRef` locales por página. No introducir Redux ni Context API salvo decisión arquitectónica aprobada.
3. **Servicios online-first con fallback offline:**
   - Toda comunicación de red vive en `frontend/src/services/`, nunca `fetch` suelto dentro de las páginas.
   - `api.js` devuelve `null` **solo** ante error de red/timeout (offline) y devuelve `true` ante HTTP `204`, para distinguir offline de éxito sin cuerpo.
   - Normalizar nombres de campos entre Postgres (`snake_case`, ej. `songsterr_id`) y UI (`camelCase`, ej. `songsterrId`) dentro del servicio.
   - En `DELETE`, verificar si el `id` es UUID antes de pegarle al backend para que los ítems creados offline (`Date.now().toString()`) se borren sin errores `400`.
4. **React 19 + ESLint estricto (`eslint-plugin-react-hooks` v7):**
   - Evitar `setState` síncrono directo dentro del cuerpo de `useEffect` (usar funciones `async` con flag `active` o inicializar en handlers).
   - Mantener funciones updater (`setState(prev => ...)`) 100% puras sin efectos secundarios (audio, otros `setState`) para compatibilidad con StrictMode.
   - Limpiar siempre `setInterval` y suscripciones en el `return` de `useEffect`.

## Verificación Obligatoria

Ejecutar siempre antes de dar por cerrada una tarea (en Windows PowerShell usar `npm.cmd` si `npm.ps1` está bloqueado):

```bash
cd frontend
npm run lint
npm run build
```

## Checklist de Validación

- [ ] `npm run lint` termina con 0 errores y 0 warnings.
- [ ] `npm run build` compila limpio.
- [ ] Las operaciones CRUD y búsquedas funcionan tanto con el backend activo como en modo fallback `localStorage`.
- [ ] Sin errores en consola del navegador al recorrer `/`, `/teoria`, `/practica` y `/rutinas`.
