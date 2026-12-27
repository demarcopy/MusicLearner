# Documentación — MusicLearner

Punto de entrada único a la arquitectura, guías operativas, sistema de diseño, roles de trabajo y especificaciones de producto de **MusicLearner**.

---

## Mapa de la Documentación

### Referencia Principal
- **[Arquitectura del Sistema](./ARCHITECTURE.md):** cómo funciona MusicLearner hoy (arquitectura híbrida online-first, frontend React 19 + Vite 8, backend Express 4 + Supabase PostgreSQL, seguridad y flujo de datos).
- **[Roles y Skills IA](./ROLES.md):** equipo de 7 roles especializados (`.agents/skills/`, incluyendo `docs-keeper`) y flujo de trabajo recomendado de punta a punta.
- **[Instrucciones para Asistentes IA](../AGENTS.md):** convenciones de código, comandos y reglas arquitectónicas del repositorio.

### Guías Vivas (`docs/guides/`)
Documentos permanentes que describen cómo operar y diseñar el sistema:
- **[Sistema de Diseño (Wonder Blocks)](./guides/design-system.md):** tokens Claro/Oscuro, escala compacta, sistema de anchos (`1400px` / `740px`) y criterios UX para guitarristas.
- **[Supabase (Base de Datos y RLS)](./guides/supabase.md):** tablas, migraciones incrementales (`001`, `002`, próxima `003`), claves y políticas de seguridad.
- **[Railway (Deploy del Backend)](./guides/railway.md):** configuración `railway.json`, variables de entorno en producción y flujo de despliegue.

### Histórico (`docs/archive/`)
- **[BACKEND-PLAN-v1.md](./archive/BACKEND-PLAN-v1.md):** plan inicial de migración de SPA a backend *(preservado solo como referencia histórica; la fuente de verdad actual es [ARCHITECTURE.md](./ARCHITECTURE.md))*.

---

## Features Aprobadas — Ola 1 (MVP) (`docs/features/`)

Plan táctico ejecutable para la Ola 1 (MVP). Ver orden de dependencias y tablero completo en **[docs/features/README.md](./features/README.md)**:

- `REQ-01` · [Motor Web Audio unificado con lookahead](./features/REQ-01-motor-web-audio-unificado.md)
- `REQ-02` · [`ChordDiagram.jsx` con séptimas, cejillas y barra visual](./features/REQ-02-chord-diagram-septimas-cejillas.md)
- `REQ-03` · [Enarmonía de bemoles y audio ascendente](./features/REQ-03-enarmonia-bemoles-y-audio-ascendente.md)
- `REQ-05` · [Contratos Front–Back y errores inline](./features/REQ-05-contratos-api-y-errores-inline.md)
- `REQ-06` · [Modo Atril / Manos Libres en Gimnasio y Rutinas](./features/REQ-06-modo-atril-manos-libres.md)
- `REQ-08` · [Guía visual en `Fretboard` para Arañas y Pentatónicas](./features/REQ-08-fretboard-aranas-y-pentatonicas-gimnasio.md)
- `REQ-10` · [Edición de rutinas y puentes entre módulos](./features/REQ-10-edicion-rutinas-y-puentes-modulos.md)

---

## Tablero de Requerimientos (`docs/requirements/`)

Los requerimientos se numeran cronológicamente (`001-`, `002-`, ...) para mantener enlaces estables a lo largo de su ciclo de vida. Para proponer uno nuevo, copiar [TEMPLATE.md](./requirements/TEMPLATE.md).

| ID | Requerimiento | Estado | Prioridad | Alcance clave |
| --- | --- | --- | --- | --- |
| **001** | [Academia de Teoría Musical](./requirements/001-teoria-academia.md) | Completado (Fases 1 y 2) | Alta | Cursos → Módulos → Modo Foco, `Fretboard`, `audioEngine`, `TheoryQuiz`, módulos `b1`–`b6`, `/api/progress` |
| **002** | [Rediseño UI/UX Minimalista](./requirements/002-ui-ux-minimalista.md) | Completado | Alta | Base *Wonder Blocks* Claro/Oscuro, Mastery Tiles, layout de `1400px` y 2 columnas en las 4 vistas |
| **003** | [Sistema de Login y Cuentas de Usuario](./requirements/003-sistema-login.md) | Listo para desarrollo | Alta | Supabase Auth, RLS por `auth.uid()`, `003_add_user_auth.sql`, Modo Invitado + `POST /api/sync/import` |
| **004** | [Academia de Teoría — Fases 3 y 4](./requirements/004-teoria-fases-3-y-4.md) | Listo para desarrollo | Alta | 7 módulos restantes (`b7`–`b12`, `b-extra`), 29 nuevos `chordShapes`, bemoles y audio ascendente |

---

## Convenciones Documentales

1. **Una sola fuente de verdad:** los cambios de arquitectura o infraestructura se reflejan en `ARCHITECTURE.md` y `docs/guides/` (no creando documentos duplicados).
2. **Sin secretos en documentación:** jamás incluir claves reales (`sb_secret_...`), tokens ni archivos `.env` en `docs/`.
3. **Links relativos:** usar siempre rutas relativas dentro del repo para que funcionen tanto en GitHub como localmente.
4. **Cierre con `docs-keeper`:** al completar cada requerimiento o `REQ-XX`, activar [.agents/skills/docs-keeper/SKILL.md](../.agents/skills/docs-keeper/SKILL.md) para contrastar criterios contra el código real y mantener los estados sincronizados sin burocracia.
