# Equipo de Roles y Skills — MusicLearner

MusicLearner organiza el trabajo asistido por IA en **7 roles especializados**, implementados como **Workspace Skills** en `.agents/skills/` para que el agente los descubra y active automáticamente según la tarea (o cuando los pidas explícitamente).

## Catálogo de Roles

| Rol | Skill | Responsabilidad principal |
| --- | --- | --- |
| **PM / Producto** | [pm-product](../.agents/skills/pm-product/SKILL.md) | Bajar ideas a requerimientos concretos, historias de usuario, criterios de aceptación, MVP vs futuro y priorización en `docs/requirements/` y `docs/features/`. |
| **Experto Musical** | [music-expert](../.agents/skills/music-expert/SKILL.md) | Redactar y validar teoría musical, escalas, acordes, intervalos, digitaciones de guitarra (`ChordDiagram.jsx`), ejercicios de práctica y cálculos con `@tonaljs/tonal`. |
| **Diseñador UX/UI** | [ux-ui-designer](../.agents/skills/ux-ui-designer/SKILL.md) | Cuidar el sistema visual *Wonder Blocks* (Modo Claro por defecto + Modo Oscuro), layout de `1400px`, legibilidad con guitarra en mano, contraste WCAG AA, responsive y CSS vanilla limpio. |
| **Frontend Dev** | [frontend-dev](../.agents/skills/frontend-dev/SKILL.md) | Implementar componentes React 19, hooks, servicios online-first con fallback `localStorage`, Web Audio API, SVG paramétrico y verificar `lint` + `build`. |
| **Backend Dev** | [backend-dev](../.agents/skills/backend-dev/SKILL.md) | Diseñar y mantener la API REST Express 4, validaciones, migraciones SQL en Supabase, proxy externo, CORS y despliegue en Railway. |
| **Ciberseguridad** | [security-expert](../.agents/skills/security-expert/SKILL.md) | Auditar riesgos antes de publicar: gestión de secretos, autenticación, RLS en Supabase, rate limiting, límites de payload, validación estricta, headers HTTP, prevención XSS/SSRF y `npm audit`. |
| **Documentador (`docs-keeper`)** | [docs-keeper](../.agents/skills/docs-keeper/SKILL.md) | Cerrar requerimientos contrastando criterios contra el código real (`[x]`), sincronizar `docs/` sin burocracia y cuidar la higiene estructural del repo (solo lectura sobre código fuente). |

## Flujo de Trabajo Recomendado

Para sumar una nueva funcionalidad de punta a punta:

1. **Definición (`pm-product`):** Crear un documento numerado en `docs/requirements/NNN-<slug>.md` partiendo de [TEMPLATE.md](./requirements/TEMPLATE.md) y registrarlo en el tablero de [docs/README.md](./README.md).
2. **Validación de Dominio, Experiencia y Riesgos (`music-expert` + `ux-ui-designer` + `security-expert`):** Validar exactitud musical, flujo visual/responsive y riesgos de seguridad antes de codificar.
3. **Implementación (`backend-dev` → `frontend-dev`):**
   - Primero contratos API, validaciones y migraciones SQL si hay cambios de datos.
   - Luego servicios con fallback offline y vistas en React.
4. **Auditoría Técnica (`security-expert` + Devs):** Correr los checklists (`lint`, `build`, `node --check`, `npm audit` y revisión de secretos/permisos).
5. **Cierre Documental obligatorio (`docs-keeper`):** Antes de dar por terminado un requerimiento (`REQ-XX` o `NNN`), activar `docs-keeper` (solo lectura sobre código) para verificar en el código cada criterio de aceptación, tildar `[x]` únicamente los cumplidos, actualizar estados en `docs/features/README.md` / `docs/README.md` y sincronizar `docs/ARCHITECTURE.md` o `docs/guides/` si cambiaron contratos.

## Cómo invocarlos en conversación

Podés mencionarlos directamente o describir la tarea — el agente activa el skill correspondiente bajo demanda:

- *"Como **PM**, bajemos los requerimientos para agregar un modo de acordes con séptima."*
- *"Usá el skill de **experto en música** para validar los shapes de acordes maj7 y m7 en `ChordDiagram.jsx`."*
- *"Revisá la pantalla de Rutinas con foco de **UX/UI** para usarla desde el celular."*
- *"Como **backend**, agreguemos un endpoint para editar rutinas y su migración si hace falta."*
- *"Como **frontend**, conectá esta pantalla manteniendo fallback en `localStorage`."*
- *"Como **experto en ciberseguridad**, auditá el backend antes de subirlo a Railway."*
- *"Como **`docs-keeper`**, cerrá `REQ-01` verificando los criterios contra el código y actualizá los estados en `docs/`."*
