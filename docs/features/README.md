# Especificaciones de Features — Ola 1 (MVP)

Este directorio contiene las especificaciones definitivas y listas para implementar de los requerimientos aprobados para la **Ola 1 (MVP)**.

---

## Alcance Aprobado — Ola 1 (MVP)

| ID | Feature | Archivo | Dependencias | Esfuerzo | Estado |
| --- | --- | --- | --- | --- | --- |
| **REQ-01** | Motor Web Audio unificado con lookahead y `stopPlayback` limpio | [REQ-01-motor-web-audio-unificado.md](./REQ-01-motor-web-audio-unificado.md) | Ninguna | Medio | Listo para desarrollo |
| **REQ-02** | `ChordDiagram.jsx` con séptimas, cejillas y barra de cejilla | [REQ-02-chord-diagram-septimas-cejillas.md](./REQ-02-chord-diagram-septimas-cejillas.md) | Ninguna | Bajo | Listo para desarrollo |
| **REQ-03** | Enarmonía de bemoles y audio estrictamente ascendente | [REQ-03-enarmonia-bemoles-y-audio-ascendente.md](./REQ-03-enarmonia-bemoles-y-audio-ascendente.md) | Ninguna | Bajo | Listo para desarrollo |
| **REQ-05** | Contratos Front–Back endurecidos y errores inline sin `alert`/`confirm` | [REQ-05-contratos-api-y-errores-inline.md](./REQ-05-contratos-api-y-errores-inline.md) | Ninguna | Bajo | Listo para desarrollo |
| **REQ-06** | Modo "Atril / Manos Libres" en Gimnasio y Rutinas | [REQ-06-modo-atril-manos-libres.md](./REQ-06-modo-atril-manos-libres.md) | `REQ-01` | Medio | Listo para desarrollo |
| **REQ-08** | Guía visual en `Fretboard` para Arañas y Cajas Pentatónicas | [REQ-08-fretboard-aranas-y-pentatonicas-gimnasio.md](./REQ-08-fretboard-aranas-y-pentatonicas-gimnasio.md) | `REQ-03` | Medio | Listo para desarrollo |
| **REQ-10** | Edición de rutinas (`PUT /api/routines/:id`) y puentes entre módulos | [REQ-10-edicion-rutinas-y-puentes-modulos.md](./REQ-10-edicion-rutinas-y-puentes-modulos.md) | `REQ-05` | Bajo | Listo para desarrollo |

---

## Orden Recomendado de Implementación

Para evitar retrabajo y aprovechar las dependencias entre piezas, implementar en **3 bloques secuenciales**:

1. **Bloque A — Fundaciones técnicas y musicales (en paralelo):**
   - `REQ-01` (motor de audio preciso; desbloquea `REQ-06`).
   - `REQ-05` (contratos de API y manejo de errores inline; desbloquea `REQ-10`).
   - `REQ-02` + `REQ-03` (diagramas de acordes, bemoles y escalas ascendentes; desbloquea `REQ-08`).
2. **Bloque B — Experiencia de práctica con guitarra en mano:**
   - `REQ-06` (count-in, pulso visual, aviso sonoro de fases, atajo `Espacio` y Wake Lock).
   - `REQ-08` (diapasón interactivo/visual para Arañas y Cajas Pentatónicas con tonalidad).
3. **Bloque C — Cierre de flujos entre secciones:**
   - `REQ-10` (edición + reordenamiento de rutinas y puentes Teoría ↔ Gimnasio ↔ Biblioteca).

---

## Regla de Cierre por Feature (`docs-keeper`)

Al terminar la implementación de cada `REQ-XX`, ejecutar el rol **[docs-keeper](../../.agents/skills/docs-keeper/SKILL.md)** para:
1. Contrastar los criterios de aceptación del archivo `REQ-XX-*.md` contra el código real (solo lectura sobre `frontend/` y `backend/`).
2. Marcar `[x]` únicamente los criterios verificados, actualizar el estado en la tabla superior y sincronizar [docs/README.md](../README.md).
3. Reportar en formato breve cualquier desvío pendiente.
