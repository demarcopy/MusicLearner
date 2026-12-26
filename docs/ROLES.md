# Equipo de Roles y Skills — MusicLearner

MusicLearner organiza el trabajo asistido por IA en **5 roles especializados**, implementados como **Workspace Skills** en `.agents/skills/` para que el agente los descubra y active automáticamente según la tarea (o cuando los pidas explícitamente).

## 🧩 Catálogo de Roles

| Rol | Skill | Responsabilidad principal |
|-----|-------|---------------------------|
| **PM / Producto** | [pm-product](../.agents/skills/pm-product/SKILL.md) | Bajar ideas a requerimientos concretos, historias de usuario, criterios de aceptación, MVP vs futuro y priorización en `docs/requirements/`. |
| **Experto Musical** | [music-expert](../.agents/skills/music-expert/SKILL.md) | Redactar y validar teoría musical, escalas, acordes, intervalos, digitaciones de guitarra (`ChordDiagram.jsx`), ejercicios de práctica y cálculos con `@tonaljs/tonal`. |
| **Diseñador UX/UI** | [ux-ui-designer](../.agents/skills/ux-ui-designer/SKILL.md) | Cuidar la legibilidad con guitarra en mano, contraste del tema oscuro (`#1DB954`), responsive móvil, estados de carga/error y CSS vanilla limpio. |
| **Frontend Dev** | [frontend-dev](../.agents/skills/frontend-dev/SKILL.md) | Implementar componentes React 19, hooks, servicios online-first con fallback `localStorage`, Web Audio API, SVG paramétrico y verificar `lint` + `build`. |
| **Backend Dev** | [backend-dev](../.agents/skills/backend-dev/SKILL.md) | Diseñar y mantener la API REST Express 4, validaciones, migraciones SQL en Supabase, proxy Songsterr, CORS y despliegue en Railway. |

## 🔄 Flujo de Trabajo Recomendado

Para sumar una nueva funcionalidad de punta a punta:

1. **Definición (`pm-product`):** Crear un documento en `docs/requirements/<nombre>.md` partiendo de [TEMPLATE.md](./requirements/TEMPLATE.md) con alcance, historias y criterios de aceptación.
2. **Validación de Dominio y Experiencia (`music-expert` + `ux-ui-designer`):** Validar exactitud musical/pedagógica y revisar el flujo visual y responsive antes de picar código.
3. **Implementación (`backend-dev` → `frontend-dev`):**
   - Primero contratos API y migraciones SQL si hay cambios de datos.
   - Luego servicios con fallback offline y vistas en React.
4. **Cierre y Verificación:** Correr los checklists de cada skill involucrado (`lint`, `build`, `node --check` y prueba local).

## 💬 Cómo invocarlos en conversación

Podés mencionarlos directamente o describir la tarea — el agente activa el skill correspondiente bajo demanda:

- *"Como **PM**, bajemos los requerimientos para agregar un modo de acordes con séptima."*
- *"Usá el skill de **experto en música** para validar los shapes de acordes maj7 y m7 en `ChordDiagram.jsx`."*
- *"Revisá la pantalla de Rutinas con foco de **UX/UI** para usarla desde el celular."*
- *"Como **backend**, agreguemos un endpoint para editar rutinas y su migración si hace falta."*
- *"Como **frontend**, conectá esta pantalla manteniendo fallback en `localStorage`."*
