# Requerimiento: Academia de Teoría Musical — Fases 3 y 4 (Módulos `b7` a `b12` y `b-extra`)

- **Estado:** Completado (Fases 3 y 4 implementadas — Academia al 100%: 4 cursos, 13 módulos, 39 pasos)
- **Prioridad:** Alta
- **Roles involucrados:** PM, Experto Musical, UX/UI, Ciberseguridad, Backend, Frontend
- **Documento base:** [001-teoria-academia.md](./001-teoria-academia.md) (Fases 1 y 2 completadas: módulos `b1`–`b6`)
- **Fecha de especificación:** 2026-12-27

---

## 1. Problema, Objetivo y División de Fases

### Problema
Actualmente la Academia de Teoría Musical (`/teoria`) cuenta con la jerarquía completa de 4 Cursos y 13 Módulos, pero solo los primeros 6 módulos (`b1`–`b6`) están activos (`available: true`). Los **7 módulos restantes** (`b7`, `b8`, `b9`, `b10`, `b11`, `b12`, `b-extra`) figuran como *"Próximamente"*, dejando inconcluso el Curso 2 y completamente bloqueados los Cursos 3 (*Escalas, Solos y Armonía*) y 4 (*Lectura Musical*).

Adicionalmente, la auditoría técnica detectó dos brechas existentes en los Laboratorios de `Theory.jsx`:
- El Laboratorio de Acordes ya ofrece acordes con séptima (`maj7`, `7`, `m7`), pero `ChordDiagram.jsx` aún no cuenta con esas digitaciones (devuelve `null`).
- El Laboratorio de Escalas presenta saltos de octava al reproducir audio en tonalidades como `G`, `A` o `Am`, y muestra etiquetas `#` en lugar de bemoles (`Sib`, `Mib`) en tonalidades con bemoles.

### Objetivo
Completar el **100% del currículo interactivo de la Academia** (4 cursos, 13 módulos, 39 pasos) mediante dos entregas incrementales (**Fase 3** y **Fase 4**), manteniendo el modelo pedagógico de **concepto claro + interacción visual (`Fretboard` / `ChordDiagram` / SVG) + audio Web Audio API + desafío de 1 min en la guitarra + quiz dinámico con `@tonaljs/tonal`**, con persistencia online-first y fallback `localStorage`.

### División de Alcance

#### Incluido en Fase 3 (3 módulos · 9 pasos nuevos · cierra Curso 2 y abre Curso 3)
1. **Infraestructura musical y de UI compartida:**
   - Ampliación de `chordShapes` en `ChordDiagram.jsx` (acordes con séptima, cejillas, acordes diatónicos, soporte opcional `customShape` y barra visual de cejilla).
   - Mejoras en `musicNotes.js` (traducción segura de bemoles y dobles alteraciones, helpers `buildAscendingScaleNotes` / `buildChordVoicingNotes` y fix de los Laboratorios en `Theory.jsx`).
   - Nuevo helper `playArpeggioAndChord` en `audioEngine.js`.
   - Extensiones opcionales y retrocompatibles en `TheoryQuiz.jsx` (`initialHighlights`, `targetFret`, `chordDiagram`).
   - Modularización de widgets en `frontend/src/components/widgets/` (`ChordsWidgets.jsx`, `ScalesHarmonyWidgets.jsx`) despachados desde `TheoryWidgets.jsx`.
2. **`b7` (Curso 2 · Módulo 3):** Tríadas y Power Chords (`b7-l1`, `b7-l2`, `b7-quiz`).
3. **`b8` (Curso 2 · Módulo 4):** Acordes con Séptima y Cejillas (`b8-l1`, `b8-l2`, `b8-quiz`).
4. **`b9` (Curso 3 · Módulo 1):** La Escala Mayor (`b9-l1`, `b9-l2`, `b9-quiz`).

#### Incluido en Fase 4 (4 módulos · 12 pasos nuevos · cierra Curso 3 y Curso 4 → 100% Academia)
1. **Infraestructura específica de Fase 4:**
   - Nuevos helpers en `audioEngine.js`: `playProgression` (para `b12`) y `playGuitarTechnique` (`hammer`, `pull`, `slide`, `bend`, `mute` para `b-extra`).
   - Soporte `INLAY_FRETS` hasta traste 15 en `Fretboard.jsx` (para `b11` en `Am` cajas 1–5).
   - Extensión opcional `visualSnippet` (`MiniTabSvg` y `MiniStaffSvg` en SVG paramétrico) en `TheoryQuiz.jsx` + módulo `widgets/ReadingWidgets.jsx`.
2. **`b10` (Curso 3 · Módulo 2):** Escala Menor y Relativa Menor (`b10-l1`, `b10-l2`, `b10-quiz`).
3. **`b11` (Curso 3 · Módulo 3):** Pentatónica Menor y sus Cajas (`b11-l1`, `b11-l2`, `b11-quiz`) + puente directo a `/practica`.
4. **`b12` (Curso 3 · Módulo 4):** Armonía Funcional y Progresiones (`b12-l1`, `b12-l2`, `b12-quiz`) + puente directo a `/`.
5. **`b-extra` (Curso 4 · Módulo 1):** Tablaturas y Pentagrama (`b-extra-l1`, `b-extra-l2`, `b-extra-quiz`).

#### Fuera de alcance (para iteraciones futuras)
- Modos griegos avanzados (Dórico, Mixolidio, Frigio, Lidio) como módulos curriculares dedicados (continúan en el Laboratorio de Escalas).
- Escalas Menor Armónica / Menor Melódica, drop voicings o tensiones de jazz (9, 11, 13).
- Importador/editor de archivos Guitar Pro (`.gp`) o MusicXML.
- Reconocimiento de pitch en vivo por micrófono.
- Progreso multi-usuario separado por cuentas (especificado en [003-sistema-login.md](./003-sistema-login.md)).

---

## 2. Diseño Pedagógico Detallado de los 7 Módulos

### FASE 3

---

#### Módulo `b7` — Curso 2 · Módulo 3: Tríadas y Power Chords
- **Prerrequisitos sugeridos:** `['b5']` · **Duración:** ~12 min
- **IDs de pasos:** `b7-l1`, `b7-l2`, `b7-quiz`
- **Objetivo pedagógico:** Comprender la construcción de tríadas (`1–3–5`), distinguir auditiva y visualmente Mayor (`1–3M–5J`), Menor (`1–3m–5J`) y Power Chord (`1–5J`), y transformar acordes abiertos de Mayor a Menor moviendo un único dedo 1 traste hacia atrás.

##### Lección 1 (`b7-l1`): Fórmula de la Tríada (1–3–5) vs Power Chord
- **Concepto central (`keyIdea`):** Un acorde se forma apilando 3 o más notas. La **tríada** es el bloque esencial de la armonía: **Raíz (1) + Tercera (3) + Quinta Justa (5J)**. El Power Chord (`1 + 5J`) no tiene Tercera y por eso es neutro; al sumar la 3ª Mayor o Menor el acorde define su emoción.
- **Puntos clave (`bullets`):**
  - **Tríada Mayor (`1 – 3M – 5J`):** Raíz + 4 semitonos + 3 semitonos adicionales (ej. Do Mayor = `Do – Mi – Sol`). Suena abierta y brillante.
  - **Tríada Menor (`1 – 3m – 5J`):** Raíz + 3 semitonos + 4 semitonos adicionales (ej. Do menor = `Do – Mib – Sol`). Suena melancólica o introspectiva.
  - **Power Chord (`1 – 5J`):** solo 2 notas distintas (Raíz + Quinta, a veces con octava). Sin 3ª, funciona igual sobre contextos mayores o menores.
  - Aunque un acorde abierto de guitarra suene en 5 o 6 cuerdas, solo repite esas mismas 3 notas en distintas octavas.
- **Widget (`widget: 'triad-builder'`):**
  - *Exploración:* Selector de tónica (`C`, `D`, `E`, `G`, `A`) + cualidad (`Mayor`, `Menor`, `Power Chord`).
  - *Visualización:* Badges con las notas en formato bilingüe y rol (`1`, `3M/3m`, `5J`), `<ChordDiagram chordName={...} />` y `<Fretboard maxFret={12} />` resaltando tónica (`primary`) y resto (`secondary`) con `label: toSpanishNote(n)` (garantizando `Mib` en `Cm` y `Sib` en `Gm`).
  - *Audio:* `🔊 Arpegiar y rasguear` (`playArpeggioAndChord`) iluminando cada grado `1 → 3 → 5` y luego el rasgueo completo + `🔊 Solo rasguear` (`playChord`).
- **Desafío de 1 min en la guitarra:** Tocá `E5` (6ª al aire + 5ª traste 2 + 4ª traste 2), sumá la 3ª cuerda al aire (`Sol` = 3m → `Em`) y luego pisá la 3ª cuerda en traste 1 (`Sol#` = 3M → `E`). Sentí cómo una sola nota define todo el acorde.

##### Lección 2 (`b7-l2`): Cambiar de Mayor a Menor en 1 Dedo
- **Concepto central (`keyIdea`):** La única diferencia entre una tríada Mayor y una Menor es **1 semitono (1 traste) en la Tercera**. En los acordes abiertos clásicos (`E↔Em`, `A↔Am`, `D↔Dm`) podés alternar entre alegre y triste moviendo un solo dedo.
- **Puntos clave (`bullets`):**
  - **`E → Em`:** en la 3ª cuerda (SOL), bajás de traste 1 (`Sol#`, 3M) a cuerda al aire (`Sol`, 3m).
  - **`A → Am`:** en la 2ª cuerda (SI), bajás de traste 2 (`Do#`, 3M) a traste 1 (`Do`, 3m).
  - **`D → Dm`:** en la 1ª cuerda (mi), bajás de traste 2 (`Fa#`, 3M) a traste 1 (`Fa`, 3m).
  - Saber *qué dedo pisa la Tercera* en cada forma te permite adaptar acordes al vuelo sin memorizar diagramas aislados.
- **Widget (`widget: 'major-minor-morph'`):**
  - *Exploración:* Selector de par (`E ↔ Em`, `A ↔ Am`, `D ↔ Dm`) + interruptor `Mayor (3M) ⇄ Menor (3m)`.
  - *Visualización:* `<ChordDiagram>` actualizado + `<Fretboard maxFret={5} />` destacando en color primario **la única cuerda/traste que cambia** (la Tercera) y dejando fijas raíz/quintas en secundario, con explicación exacta de cuerda y traste.
  - *Audio:* `playChord` automático al alternar (voicings reales de guitarra) + botón `🔊 Comparar Mayor → Menor` (900 ms entre ambos acordes).
- **Desafío de 1 min en la guitarra:** Alterná 4 veces `A → Am`, luego `E → Em` y luego `D → Dm` observando exclusivamente la cuerda donde la Tercera baja 1 traste.

##### Desafío del Módulo (`b7-quiz` — `generateBlock7Quiz`, 4 preguntas)
1. **Auditiva (`choice` + `playAudio`):** `playArpeggioAndChord` de una cualidad aleatoria (`Mayor`, `Menor` o `Power Chord`) sobre tónica aleatoria (`C, D, E, G, A`).
2. **Construcción (`choice` con `@tonaljs/tonal`):** Identificar las 3 notas correctas de una tríada aleatoria (`C`, `G`, `D`, `Am`, `Em`, `Dm`) en formato bilingüe.
3. **Diapasón (`fretboard` + `initialHighlights`):** Muestra las notas fijas de `A`, `E` o `D` y pide hacer clic en el traste exacto donde cae la `3m` (`Am`: 2ª cuerda traste 1 `Do`; `Em`: 3ª cuerda al aire `Sol`; `Dm`: 1ª cuerda traste 1 `Fa`).
4. **Reconocimiento visual (`choice` + `chordDiagram`):** Muestra `<ChordDiagram>` de un acorde abierto (`E, Em, A, Am, D, Dm`) y pregunta qué acorde es y cuál es su cualidad.

---

#### Módulo `b8` — Curso 2 · Módulo 4: Acordes con Séptima y Cejillas
- **Prerrequisitos sugeridos:** `['b6', 'b7']` · **Duración:** ~15 min
- **IDs de pasos:** `b8-l1`, `b8-l2`, `b8-quiz`
- **Objetivo pedagógico:** Comprender la función y color de los tres acordes con séptima esenciales (`maj7`, `7`, `m7`) y aplicar el principio de cejillas móviles (formas de `E/Em` en 6ª cuerda y `A/Am` en 5ª cuerda) apoyándose en las notas raíz del mástil.

##### Lección 1 (`b8-l1`): Los 3 Colores con Séptima (`maj7`, `7`, `m7`)
- **Concepto central (`keyIdea`):** Al agregar una cuarta nota a la tríada —la **Séptima** (`7M` o `7m`)— creás un acorde con séptima (tétrada). Solo con 3 fórmulas cubrís casi todo el pop, blues, rock, bossa nova y jazz.
- **Puntos clave (`bullets`):**
  - **Mayor 7 (`maj7` = `1 – 3M – 5J – 7M`):** tríada mayor + 7ª mayor (1 semitono debajo de la octava). Color cálido, soñador y cinematográfico (`Cmaj7`, `Fmaj7`).
  - **Dominante (`7` = `1 – 3M – 5J – 7m`):** tríada mayor + 7ª menor (2 semitonos debajo de la octava). Genera tensión bluesera que pide resolver al acorde de reposo (`G7 → C`, `E7 → A`).
  - **Menor 7 (`m7` = `1 – 3m – 5J – 7m`):** tríada menor + 7ª menor. Color suave, moderno y aterciopelado, ideal para funk, soul y pop (`Am7`, `Em7`, `Dm7`).
  - Atajo guitarrístico: `Cmaj7`, `Am7`, `E7`, `Em7` y `A7` nacen simplemente **levantando 1 dedo** de los acordes abiertos que ya sabés.
- **Widget (`widget: 'seventh-chords-lab'`):**
  - *Exploración:* Selector de raíz abierta práctica (`C`, `G`, `A`, `E`, `D`, `F`) + selector de cualidad (`Tríada`, `maj7`, `7`, `m7`).
  - *Visualización:* Fórmula de intervalos con la 7ª destacada, notas bilingües, etiqueta de carácter emocional, `<ChordDiagram chordName={...} />` y `<Fretboard maxFret={12} />`.
  - *Audio:* `🔊 Arpegiar (1–3–5–7) + Rasguear` (`playArpeggioAndChord`), `🔊 Rasguear` (`playChord`), y cuando se selecciona `7` (Dominante), botón extra `🔊 Escuchar tensión → resolución` (ej. `G7 → C` o `E7 → A`).
- **Desafío de 1 min en la guitarra:** Tocá `C` y levantá el índice (`Cmaj7`). Luego tocá `Am` y levantá el anular (`Am7`). Finalmente tocá `E` y levantá el anular (`E7`). Tres acordes con séptima levantando un solo dedo.

##### Lección 2 (`b8-l2`): Cejillas Móviles (Tu Índice como Cejuela)
- **Concepto central (`keyIdea`):** En un acorde abierto (`E`, `Em`, `A`, `Am`), la cejuela (traste 0) pisa las cuerdas al aire. Al cruzar el dedo índice como **cejilla**, llevás la cejuela contigo por todo el mástil y multiplicás 4 formas simples en 48 acordes.
- **Puntos clave (`bullets`):**
  - **Familia de 6ª cuerda (formas `E` y `Em`):** cejilla en traste 1 = `F / Fm`; traste 3 = `G / Gm`; traste 5 = `A / Am`. La 6ª cuerda define el nombre del acorde.
  - **Familia de 5ª cuerda (formas `A` y `Am`):** cejilla en traste 2 = `B / Bm`; traste 3 = `C / Cm`; traste 5 = `D / Dm`. La 5ª cuerda define el nombre (la 6ª queda muda `X`).
  - **Por qué todo conecta:** saber las notas en 6ª y 5ª cuerda (Curso 1 · Módulo 2) + la regla `SOL → SI` (Curso 2 · Módulo 2) te permite ubicar cualquier acorde con cejilla sin dudar.
  - **Ergonomía:** usá el borde lateral (más firme) del dedo índice pegado justo detrás de la barra del traste y colocá el pulgar en el centro trasero del mástil.
- **Widget (`widget: 'barre-mover'`):**
  - *Exploración:* Selector de forma base (`Forma E · Mayor (6ª)`, `Forma Em · Menor (6ª)`, `Forma A · Mayor (5ª)`, `Forma Am · Menor (5ª)`) + selector/slider de traste de cejilla (`0, 1, 2, 3, 5, 7`).
  - *Visualización:* Nombre dinámico del acorde resultante (ej. `Forma Am en traste 2 → Si menor (Bm)`), `<ChordDiagram customShape={...} barreFret={...} />` con barra visual de cejilla, y `<Fretboard maxFret={10} />` marcando raíz (`primary`) y resto de dedos (`secondary`).
  - *Audio:* `playChord` calculado en vivo con `getNoteAtFret` sobre las 5 o 6 cuerdas activas de la forma desplazada.
- **Desafío de 1 min en la guitarra:** Armá un `E` abierto usando dedos **2, 3 y 4** (índice libre). Deslizalo al traste 3 y colocá la cejilla con el índice para tocar `G` (menos tensión que en traste 1) y luego probá `F` en traste 1.

##### Desafío del Módulo (`b8-quiz` — `generateBlock8Quiz`, 4 preguntas)
1. **Auditiva (`choice` + `playAudio`):** `playArpeggioAndChord` aleatorio entre `maj7`, `7` y `m7` para identificar el color armónico.
2. **Fórmulas (`choice`):** Distinguir composición de `maj7` (`1–3M–5J–7M`), `7` (`1–3M–5J–7m`) y `m7` (`1–3m–5J–7m`).
3. **Identificación de cejilla (`choice` + `chordDiagram`):** Muestra una cejilla (`F`, `Bm`, `Gm`, `Cm`, `B`) o indica forma + traste y pide identificar el acorde resultante.
4. **Diapasón (`fretboard`):** *"Ubicá el traste donde debe ir tu dedo índice (raíz) en la [6ª / 5ª] cuerda para tocar [Sol Mayor / La menor / Si menor / Do menor / Fa Mayor] con cejilla."*

---

#### Módulo `b9` — Curso 3 · Módulo 1: La Escala Mayor
- **Prerrequisitos sugeridos:** `['b1', 'b5']` · **Duración:** ~12 min
- **IDs de pasos:** `b9-l1`, `b9-l2`, `b9-quiz`
- **Objetivo pedagógico:** Dominar la fórmula universal `T–T–S–T–T–T–S` (`2–2–1–2–2–2–1` trastes), comprender el porqué musical de sostenidos (`#`) y bemoles (`b`) sin repetir letras, y visualizar/tocar la Escala Mayor tanto linealmente (1 cuerda) como sobre el diapasón.

##### Lección 1 (`b9-l1`): La Fórmula Madre (`T–T–S–T–T–T–S`)
- **Concepto central (`keyIdea`):** La Escala Mayor es la regla de referencia de toda la música occidental. Sin importar en qué nota empieces, siempre respeta la misma escalera de distancias: **Tono – Tono – Semitono – Tono – Tono – Tono – Semitono** (`2–2–1–2–2–2–1` trastes).
- **Puntos clave (`bullets`):**
  - En **Do Mayor (`C`)**: `Do – Re – Mi – Fa – Sol – La – Si – Do`. No lleva `#` ni `b` porque los semitonos naturales (`Mi–Fa` y `Si–Do`) caen justo en los pasos **3→4** y **7→8**.
  - Los 7 sonidos se numeran como **grados** (`1` a `7`). El grado `1` es la **tónica** (centro de gravedad) y el `7→8` (semitono final o *sensible*) empuja el oído hacia casa.
  - En una sola cuerda, aplicar `+2, +2, +1, +2, +2, +2, +1` trastes te lleva exactamente 12 trastes arriba (una octava exacta).
- **Widget (`widget: 'major-scale-formula'`):**
  - *Exploración:* Selector de tónica (`C`, `G`, `D`, `F`, `A`) + modo de vista `En 1 cuerda (T y S)` vs `Mapa en el mástil (0–12)`.
  - *Visualización:* Escalera horizontal de grados `1 ─T─ 2 ─T─ 3 ─S─ 4 ─T─ 5 ─T─ 6 ─T─ 7 ─S─ 8` con notas bilingües (en `F`, muestra `Sib (Bb)`, nunca `La#`) y badges destacados en los semitonos `3→4` y `7→8`, sincronizada con `<Fretboard maxFret={12} />`.
  - *Audio:* `🔊 Escuchar escala` (`playSequence` con `buildAscendingScaleNotes(scale.notes, 3, true)`), iluminando cada grado en tiempo real; cada grado también es clicable.
- **Desafío de 1 min en la guitarra:** Tocá La Mayor en una sola cuerda (5ª cuerda `LA`) siguiendo `2–2–1–2–2–2–1`: trastes `0 – 2 – 4 – 5 – 7 – 9 – 11 – 12`.

##### Lección 2 (`b9-l2`): Por Qué Nacen los Sostenidos (`#`) y Bemoles (`b`)
- **Concepto central (`keyIdea`):** Los sostenidos y bemoles no son caprichos: son **ajustes obligatorios** para conservar `T–T–S–T–T–T–S` al cambiar de tónica, usando exactamente una vez cada nombre de nota (`Do, Re, Mi, Fa, Sol, La, Si`).
- **Puntos clave (`bullets`):**
  - **Sol Mayor (`G`):** entre `Mi` (6º) y `Fa` (7º) solo hay 1 semitono, pero la fórmula pide 1 Tono → subimos `Fa` a **`Fa#`** (`1#`).
  - **Fa Mayor (`F`):** entre `La` (3º) y `Si` (4º) hay 1 Tono, pero la fórmula pide 1 Semitono → bajamos `Si` a **`Sib`** (`1b`). Se llama `Sib` y no `La#` para no repetir la letra `La`.
  - **Tonalidades más usadas en guitarra:** `C` (`0`), `G` (`Fa#`), `D` (`Fa#, Do#`), `A` (`Fa#, Do#, Sol#`), `E` (`4#`) y `F` (`Sib`).
- **Widget (`widget: 'key-signature-explorer'`):**
  - *Exploración:* Selector de tonalidades reales (`C`, `G`, `D`, `A`, `E`, `F`, `Bb`, `Eb`) usando `Scale.get(\`${key} major\`)`.
  - *Visualización:* Muestra las 7 notas bilingües marcando con badge las notas alteradas (`#` o `b`) y explicando en qué paso de la fórmula se produjo el ajuste + `<Fretboard maxFret={12} />` con `label: toSpanishNote(n)`.
  - *Audio:* `🔊 Escuchar escala correcta` vs `🔊 Escuchar SIN alteraciones` (en `G` toca `Fa` natural en vez de `Fa#`; en `F` toca `Si` natural en vez de `Sib`) para oír cómo se rompe la fórmula.
- **Desafío de 1 min en la guitarra:** Tocá Sol Mayor desde 6ª cuerda traste 3 (`3–5` en 6ª, `2–3–5` en 5ª, `2–4–5` en 4ª). Luego probá reemplazar el traste 4 de la 4ª cuerda (`Fa#`) por traste 3 (`Fa` natural) y compará la sensación final.

##### Desafío del Módulo (`b9-quiz` — `generateBlock9Quiz`, 4 preguntas)
1. **Fórmula (`choice`):** Secuencia `T–T–S–T–T–T–S` o ubicación de los semitonos (`3→4` y `7→8`).
2. **Alteraciones con `@tonaljs/tonal` (`choice`):** Qué alteración exige una tonalidad práctica (`G → Fa#`, `F → Sib`, `D → Fa# y Do#`, `Bb → Sib y Mib`).
3. **Diapasón (`fretboard` + `initialHighlights`):** Muestra `1º–2º–3º` grado en la 6ª cuerda (ej. `Sol 3, La 5, Si 7` o `Fa 1, Sol 3, La 5`) y pide hacer clic en el **4º grado** (a 1 semitono: `Do` traste 8 o `Sib` traste 6).
4. **Auditiva (`choice` + `playAudio`):** Reproduce una escala ascendente y pide distinguir si suena una **Escala Mayor correcta** o una **escala con un grado alterado incorrecto**.

---

### FASE 4

---

#### Módulo `b10` — Curso 3 · Módulo 2: Escala Menor y Relativa Menor
- **Prerrequisitos sugeridos:** `['b9']` · **Duración:** ~12 min
- **IDs de pasos:** `b10-l1`, `b10-l2`, `b10-quiz`
- **Objetivo pedagógico:** Comprender la fórmula de la Escala Menor Natural (`T–S–T–T–S–T–T`), reconocer sus 3 diferencias frente a la Mayor paralela (`3b, 6b, 7b`) y aplicar el atajo de la **Relativa Menor** (grado 6 = `-3` trastes) en el diapasón.

##### Lección 1 (`b10-l1`): Escala Menor Natural (`T–S–T–T–S–T–T`)
- **Concepto central (`keyIdea`):** La Escala Menor Natural reorganiza los pasos en **T – S – T – T – S – T – T**. Comparada con la Escala Mayor sobre la misma tónica (*escalas paralelas*), baja medio tono los grados **3 (`3b`), 6 (`6b`) y 7 (`7b`)**, generando un clima melancólico o épico.
- **Puntos clave (`bullets`):**
  - Los semitonos caen ahora entre los grados **2→3** y **5→6**.
  - **La menor natural (`Am`):** `La – Si – Do – Re – Mi – Fa – Sol – La` (sin alteraciones).
  - **Paralelas (`C` vs `Cm`):** `Do Mayor` tiene `Mi, La, Si`; `Do menor` tiene **`Mib (3b), Lab (6b), Sib (7b)`**.
- **Widget (`widget: 'minor-scale-compare'`):**
  - *Exploración:* Selector de tónica (`A`, `E`, `D`, `C`, `G`) + toggle `Mayor` vs `Menor Natural` (paralelas).
  - *Visualización:* Cinta de grados `1..7` destacando en color acento los tres grados que cambian (`3b`, `6b`, `7b`) con traducción exacta de bemoles + `<Fretboard maxFret={12} />`.
  - *Audio:* `🔊 Escuchar Mayor`, `🔊 Escuchar Menor Natural` (`playSequence` estrictamente ascendente) y clic libre sobre el mástil.
- **Desafío de 1 min en la guitarra:** Tocá Mi menor natural en la 6ª cuerda (1 sola cuerda) siguiendo `T–S–T–T–S–T–T`: trastes `0 – 2 – 3 – 5 – 7 – 8 – 10 – 12`.

##### Lección 2 (`b10-l2`): El Atajo de la Relativa Menor (`Do Mayor ↔ La menor`)
- **Concepto central (`keyIdea`):** Toda Escala Mayor comparte exactamente las **mismas 7 notas** con su **Relativa Menor**, que comienza en el **6º grado** (3 trastes hacia atrás). Solo cambia qué nota actúa como "hogar".
- **Puntos clave (`bullets`):**
  - `Do Mayor` y `La menor` tienen idénticas notas (`Do, Re, Mi, Fa, Sol, La, Si`); la diferencia es sobre qué tónica descansan la melodía y los acordes.
  - **Atajo físico en guitarra:** desde cualquier tónica Mayor en 6ª o 5ª cuerda, retrocedé **3 trastes** → encontraste su Relativa Menor (`C` traste 8 → `Am` traste 5; `G` traste 3 → `Em` traste 0).
  - **Parejas imprescindibles:** `C ↔ Am`, `G ↔ Em`, `D ↔ Bm`, `A ↔ F#m`, `F ↔ Dm`.
- **Widget (`widget: 'relative-minor-wheel'`):**
  - *Exploración:* Selector de pareja relativa (`C ↔ Am`, `G ↔ Em`, `D ↔ Bm`, `F ↔ Dm`, `A ↔ F#m`) + selector de perspectiva `Hogar Mayor` vs `Hogar Menor`.
  - *Visualización:* Las 7 notas compartidas con el badge verde de **Tónica (1)** moviéndose del grado 1 al grado 6 sin cambiar el conjunto de notas + `<Fretboard maxFret={12} />` con indicación del salto `-3 trastes`.
  - *Audio:* `🔊 Escuchar desde [Mayor]` (acorde Mayor + escala) vs `🔊 Escuchar desde [Relativa Menor]` (acorde menor + las mismas notas empezando en el 6º grado).
- **Desafío de 1 min en la guitarra:** En 6ª cuerda, tocá Sol (traste 3) → bajá 3 trastes a Mi (traste 0); luego Do (traste 8) → bajá 3 trastes a La (traste 5). Comprobá el patrón en 5ª cuerda (`Do` traste 3 → `La` traste 0).

##### Desafío del Módulo (`b10-quiz` — `generateBlock10Quiz`, 4 preguntas)
1. **Auditiva (`choice` + `playAudio`):** Distinguir **Escala Mayor** vs **Escala Menor Natural** sobre la misma tónica aleatoria.
2. **Relativa Menor / Mayor (`choice`):** Calcular la relativa menor de `C, G, D, F, A` (o la relativa mayor de `Am, Em, Dm, Bm`).
3. **Teoría (`choice`):** Identificar la fórmula `T–S–T–T–S–T–T` o los tres grados rebajados (`3b, 6b, 7b`).
4. **Diapasón (`fretboard` + `initialHighlights`):** Muestra la tónica Mayor en la 6ª cuerda (`Do` traste 8, `Sol` traste 3, `La` traste 5, `Si` traste 7) y pide hacer clic 3 trastes atrás para señalar su Relativa Menor.

---

#### Módulo `b11` — Curso 3 · Módulo 3: Pentatónica Menor y sus Cajas
- **Prerrequisitos sugeridos:** `['b2', 'b10']` · **Duración:** ~15 min
- **IDs de pasos:** `b11-l1`, `b11-l2`, `b11-quiz`
- **Objetivo pedagógico:** Entender la fórmula de la Pentatónica Menor (`1–3b–4–5–7b`), tocar con seguridad la Caja 1 móvil, visualizar cómo se encadenan las 5 cajas sobre el mástil y conectar la teoría con el entrenamiento diario en el Gimnasio (`/practica`).

##### Lección 1 (`b11-l1`): Las 5 Notas Mágicas y la Caja 1
- **Concepto central (`keyIdea`):** La **Pentatónica Menor** toma la Escala Menor Natural y quita los dos grados que generan semitonos tensos (**2º y 6º**). Las 5 notas restantes (`1 – 3b – 4 – 5 – 7b`) son el lenguaje universal de los solos de rock, blues y pop.
- **Puntos clave (`bullets`):**
  - **En La menor (`Am`):** `La – Do – Re – Mi – Sol`. En guitarra cada cuerda lleva exactamente **2 notas**.
  - **Caja 1 en `Am` (trastes 5–8):** 6ª `5–8`, 5ª `5–7`, 4ª `5–7`, 3ª `5–7`, 2ª `5–8`, 1ª `5–8`. Índice fijo en traste 5.
  - **Las 3 raíces de la Caja 1:** 6ª traste 5, 4ª traste 7 y 1ª traste 5 (puntos de aterrizaje para tus frases).
  - **100% móvil:** traste 0/12 = `Em`; traste 3 = `Gm`; traste 5 = `Am`; traste 7 = `Bm`.
- **Widget (`widget: 'pentatonic-box1'`):**
  - *Exploración:* Selector de tonalidad de Caja 1 (`Em`, `Gm`, `Am`, `Bm`, `Cm`) + toggle `Comparar con Menor Natural (ver notas omitidas 2 y 6b)`.
  - *Visualización:* Fórmula `1 – 3b – 4 – 5 – 7b` con notas bilingües, guía de trastes por cuerda y `<Fretboard maxFret={12} />` con las 12 posiciones exactas de la Caja 1 (tónicas en verde).
  - *Audio:* `🔊 Recorrer Caja 1 (6ª → 1ª)` (`playSequence` en orden real de digitación) + `🔊 Mini lick rock/blues` aterrizando en la tónica.
- **Desafío de 1 min en la guitarra:** Tocá la Caja 1 de `Am` (traste 5) de 6ª a 1ª con púa alternada y luego improvisá una frase corta usando solo las cuerdas 4ª y 3ª (trastes 5 y 7) terminando en `La` (4ª traste 7).

##### Lección 2 (`b11-l2`): Las 5 Cajas Conectadas y Puente al Gimnasio
- **Concepto central (`keyIdea`):** Como la pentatónica tiene 5 notas, el mástil se divide en **5 Cajas encadenadas**: la frontera derecha de una caja coincide exactamente con la frontera izquierda de la siguiente.
- **Puntos clave (`bullets`):**
  - **Mapa completo en `Em` (trastes 0–12, entra entero sin cortes):** Caja 1 (`0–3`), Caja 2 (`2–5`), Caja 3 (`4–8`), Caja 4 (`7–10`), Caja 5 (`9–12`, vuelve a Caja 1 en traste 12).
  - **Mapa en `Am` (trastes 0–15):** Caja 1 (`5–8`), Caja 2 (`7–10`), Caja 3 (`9–13`), Caja 4 (`12–15` o `0–3`), Caja 5 (`2–5`).
  - **Blue Note (`b5`):** agregar 1 traste entre el 4º y 5º grado (`Sib` en `Em`, `Mib` en `Am`) transforma la pentatónica en la **Escala de Blues**.
  - **Puente al Gimnasio:** practicá el salto entre cajas con metrónomo en `/practica` → *Cajas Pentatónicas*.
- **Widget (`widget: 'pentatonic-boxes-map'`):**
  - *Exploración:* Selector de tonalidad (`Em · trastes 0–12` por defecto | `Am · trastes 0–15`), selector `Caja 1`..`Caja 5` + `Todas`, toggle `➕ Blue Note (b5)` y botón `<Link to="/practica">` *"Practicar Cajas en el Gimnasio →"*.
  - *Visualización:* `<Fretboard maxFret={key === 'Am' ? 15 : 12} />` con posiciones exactas 2-notas-por-cuerda de cada caja (evitando recortes en Caja 3/4 de `Am`).
  - *Audio:* `🔊 Escuchar Caja N` (`playSequence` subiendo las 12 notas reales de esa caja).
- **Desafío de 1 min en la guitarra:** En `Em`, tocá Caja 1 (`0–3`) y conectala con Caja 2 (`2–5`) deslizando en la 3ª cuerda del traste 2 al 4. Después abrí el Gimnasio en *Cajas Pentatónicas* a 60 BPM.

##### Desafío del Módulo (`b11-quiz` — `generateBlock11Quiz`, 4 preguntas)
1. **Fórmula (`choice`):** Qué 2 grados se eliminan de la menor natural (`2º y 6º`) o cuál es la fórmula (`1 – 3b – 4 – 5 – 7b`).
2. **Intruso con `@tonaljs/tonal` (`choice`):** *"¿Qué nota NO pertenece a la Pentatónica Menor de [Am / Em / Gm]?"*
3. **Diapasón (`fretboard` + `initialHighlights`):** Muestra la Caja 1 de `Am` (trastes 5–8) con 11 notas marcadas y 1 faltante clave, pidiendo completar la nota faltante en el traste exacto.
4. **Transposición móvil (`choice`):** Si Caja 1 de `Am` empieza en traste 5 (6ª cuerda), en qué traste empieza `Gm` (3), `Bm` (7) o `Cm` (8).

---

#### Módulo `b12` — Curso 3 · Módulo 4: Armonía Funcional y Progresiones
- **Prerrequisitos sugeridos:** `['b7', 'b9']` · **Duración:** ~15 min
- **IDs de pasos:** `b12-l1`, `b12-l2`, `b12-quiz`
- **Objetivo pedagógico:** Construir los 7 acordes del Campo Armónico Mayor (`I–ii–iii–IV–V–vi–vii°`), comprender las 3 funciones armónicas (Tónica, Subdominante, Dominante) y reconocer/transportar progresiones universales para analizar canciones de la Biblioteca (`/`).

##### Lección 1 (`b12-l1`): El Campo Armónico y los Números Romanos
- **Concepto central (`keyIdea`):** Si armás una tríada sobre cada grado de la Escala Mayor usando solo sus 7 notas, siempre surge el mismo mapa: **`I – ii – iii – IV – V – vi – vii°`**. Esa familia de acordes es el **Campo Armónico** de una tonalidad.
- **Puntos clave (`bullets`):**
  - **Mayúsculas = Mayores (`I, IV, V`)** · **Minúsculas = menores (`ii, iii, vi`)** · **`°` = disminuido (`vii°`)**.
  - En **Do Mayor:** `C (I) · Dm (ii) · Em (iii) · F (IV) · G (V) · Am (vi) · B° (vii°)`.
  - **3 funciones emocionales:** **Tónica (`I, vi, iii`)** = reposo/hogar; **Subdominante (`IV, ii`)** = movimiento/apertura; **Dominante (`V, vii°`)** = tensión que busca volver al `I`.
- **Widget (`widget: 'diatonic-field'`):**
  - *Exploración:* Selector de tonalidad (`C`, `G`, `D`, `A`, `F`) computado con `Key.majorKey(root)` de `@tonaljs/tonal`.
  - *Visualización:* 7 tarjetas clicables (`I` a `vii°`) con cifrado, nombre en español, badge de función (`Tónica` / `Subdominante` / `Dominante`) y `<ChordDiagram>` del grado seleccionado.
  - *Audio:* Clic en cada tarjeta dispara `playChord`; botón `🔊 Escuchar cadencia (I → IV → V → I)` (`playProgression`) iluminando cada grado en secuencia.
- **Desafío de 1 min en la guitarra:** En Sol Mayor (`G`), tocá `G (I) → C (IV) → D (V)` y frená en `D`. Escuchá cómo el oído pide volver a `G`.

##### Lección 2 (`b12-l2`): Progresiones Universales y Análisis de Canciones
- **Concepto central (`keyIdea`):** Leer acordes en números romanos te permite transportar cualquier canción a otra tonalidad y reconocer al instante el esqueleto armónico de los temas de tu Biblioteca.
- **Puntos clave (`bullets`):**
  - **`I – V – vi – IV`** (Pop/Rock moderno): `C–G–Am–F` o `G–D–Em–C`.
  - **`I – vi – IV – V`** (Balada clásica): `C–Am–F–G` o `G–Em–C–D`.
  - **`I – IV – V`** (Rock clásico / Blues): `A–D–E`, `G–C–D`, `C–F–G`.
  - **`ii – V – I`** (Jazz / Pop sofisticado): `Dm7–G7–Cmaj7`.
  - **Cómo analizar temas de tu Biblioteca:** buscá el acorde donde descansa el estribillo (`I` o `vi`), ubicá los grados romanos del resto y anotá la progresión en las notas de tu canción.
- **Widget (`widget: 'progression-player'`):**
  - *Exploración:* Selector de tonalidad (`C`, `G`, `D`, `A`, `F`) + selector de progresión (`I–V–vi–IV`, `I–vi–IV–V`, `I–IV–V–I`, `ii–V–I`) + control BPM (`80 / 96 / 112`) + enlace `<Link to="/">` *"Analizar canciones en mi Biblioteca →"*.
  - *Visualización:* 4 tarjetas de compás con grado romano + acorde + función iluminadas al compás del audio, junto al `<ChordDiagram>` del acorde activo.
  - *Audio:* `🔊 Reproducir progresión` (`playProgression`) + `⏹ Detener` (con cleanup en `useEffect`).
- **Desafío de 1 min en la guitarra:** Tocá `I – V – vi – IV` en Do (`C–G–Am–F`) y enseguida en Sol (`G–D–Em–C`) sintiendo cómo cambia la altura pero se mantiene idéntica la emoción.

##### Desafío del Módulo (`b12-quiz` — `generateBlock12Quiz`, 4 preguntas)
1. **Campo Armónico (`choice` con `Key.majorKey`):** En una tonalidad aleatoria (`C, G, D, A, F`), identificar qué acorde corresponde a un grado (`ii`, `IV`, `V`, `vi`).
2. **Función Armónica (`choice`):** Identificar qué grado cumple función Dominante (`V`), Tónica (`I`) o Subdominante (`IV`).
3. **Análisis de progresión (`choice`):** Dada una secuencia real (ej. `G – D – Em – C` en Sol Mayor), elegir su cifrado romano (`I – V – vi – IV`).
4. **Auditiva (`choice` + `playAudio`):** Reproduce con `playProgression` una frase que **resuelve (`I – IV – V – I`)** o queda **abierta en tensión (`I – IV – V`)**, y pregunta si resolvió en Tónica o quedó suspendida en Dominante.

---

#### Módulo `b-extra` — Curso 4 · Módulo 1: Tablaturas y Pentagrama
- **Prerrequisitos sugeridos:** `[]` (opcional, abierto) · **Duración:** ~10 min
- **IDs de pasos:** `b-extra-l1`, `b-extra-l2`, `b-extra-quiz`
- **Objetivo pedagógico:** Leer con soltura tablaturas de guitarra (orientación de las 6 cuerdas, acordes apilados y símbolos `h`, `p`, `/`, `b`, `~`, `x`) y reconocer las notas de la Clave de Sol en el pentagrama vinculándolas con la 1ª posición de la guitarra.

##### Lección 1 (`b-extra-l1`): Tablaturas (TAB) y Símbolos Técnicos
- **Concepto central (`keyIdea`):** Una tablatura representa las 6 cuerdas vistas desde arriba cuando sostenés tu guitarra: **la línea superior es la 1ª cuerda aguda (`mi / e`)** y **la inferior es la 6ª grave (`MI / E`)**. Los números indican el traste (`0` = al aire).
- **Puntos clave (`bullets`):**
  - **Horizontal (izquierda → derecha):** notas una tras otra (melodía/riff). **Vertical (apilados):** suenan juntas (acorde).
  - **`h` (Hammer-on):** martillás un traste más agudo con la mano izquierda sin volver a pulsar (`5h7`).
  - **`p` (Pull-off):** tirás suavemente hacia afuera para bajar a un traste menor (`7p5`).
  - **`/` y `\` (Slide):** deslizás el dedo manteniendo la presión (`5/7`).
  - **`b` (Bend)** = estirar la cuerda; **`~` (Vibrato)** = oscilar; **`x`** = cuerda muteada percusiva.
- **Widget (`widget: 'tab-reader'`):**
  - *Exploración:* Dos vistas integradas: (1) **Tablatura SVG interactiva de 6 líneas** con un riff melódico en `Em` + un acorde apilado al final donde cada número es clicable; (2) **Diccionario interactivo de técnicas** (`5h7`, `7p5`, `5/7`, `7b9`, `x`).
  - *Visualización:* SVG paramétrico `MiniTabSvg` (usando variables CSS Claro/Oscuro) sincronizado con `<Fretboard maxFret={10} />` que ilumina exactamente la cuerda y traste del número seleccionado/reproducido.
  - *Audio:* `playNote` al clicar una nota, `playSequence` con cursor visual en el TAB completo, y `playGuitarTechnique` (rampas de frecuencia Web Audio para slide/bend y envolvente legato para hammer-on/pull-off).
- **Desafío de 1 min en la guitarra:** Tocá en la 3ª cuerda (`SOL`) la secuencia `0 — 2h4 — 4p2 — 0` buscando que el hammer-on y el pull-off suenen parejos.

##### Lección 2 (`b-extra-l2`): Nociones Clave de Pentagrama (Clave de Sol)
- **Concepto central (`keyIdea`):** El pentagrama (5 líneas y 4 espacios) indica altura exacta y duración rítmica en el idioma universal de la música. La guitarra se escribe en **Clave de Sol** (sonando una octava más grave de lo escrito para evitar exceso de líneas adicionales).
- **Puntos clave (`bullets`):**
  - **Clave de Sol:** su espiral marca la **2ª línea desde abajo = Sol (`G`)**.
  - **5 líneas (de abajo hacia arriba):** **Mi – Sol – Si – Re – Fa**.
  - **4 espacios (de abajo hacia arriba):** **Fa – La – Do – Mi** (regla mnemotécnica **F–A–C–E**).
  - **1ª posición de guitarra (trastes 0–3):** las notas escritas de `Do` (1ª línea adicional inferior) a `Fa` (5ª línea) cubren cómodamente de la 5ª cuerda traste 3 (`C3`) a la 1ª cuerda traste 1 (`F4`).
- **Widget (`widget: 'staff-explorer'`):**
  - *Exploración:* **Pentagrama SVG paramétrico** en Clave de Sol con las 11 notas de 1ª posición (`C4`..`F5` escritas → `C3`..`F4` reales en guitarra) + filtros rápidos `Todas`, `Solo 5 Líneas (Mi–Sol–Si–Re–Fa)`, `Solo 4 Espacios (Fa–La–Do–Mi)`.
  - *Visualización:* Al clicar una nota en el pentagrama, muestra su ubicación exacta (*"2ª línea · Sol (G)"*) y la ilumina automáticamente en un `<Fretboard maxFret={5} />` debajo (ej. `Sol` → 3ª cuerda al aire; `Si` → 2ª al aire; `Do` 3º espacio → 2ª traste 1; `Mi` 4º espacio → 1ª al aire).
  - *Audio:* `playNote` en la octava real de guitarra (`C3`–`F4`) + botón `🔊 Escuchar Do–Do en el pentagrama`.
- **Desafío de 1 min en la guitarra:** Identificá y tocá en tu guitarra las 3 cuerdas al aire del pentagrama: `Sol` (2ª línea → 3ª al aire), `Si` (3ª línea → 2ª al aire) y `Mi` (4º espacio → 1ª al aire).

##### Desafío del Módulo (`b-extra-quiz` — `generateBlockExtraQuiz`, 4 preguntas)
1. **TAB a Diapasón (`fretboard` + `visualSnippet: { type: 'tab', stringNumber, fret }` + `targetFret`):** Muestra un mini TAB SVG con 1 número (ej. traste `3` en 2ª cuerda o traste `5` en 5ª cuerda) y pide hacer clic en esa cuerda y traste exactos en el `Fretboard`.
2. **Símbolos de TAB (`choice` + `playAudio`):** Identificar qué significa `5h7`, `7p5`, `5/7` o notas apiladas verticalmente (con audio real de la técnica).
3. **Orientación del TAB (`choice`):** Qué cuerda representa la línea superior (`1ª cuerda / mi aguda`) o qué significa `0` (`cuerda al aire`).
4. **Lectura de Pentagrama (`choice` + `visualSnippet: { type: 'staff', noteId }`):** Muestra una nota en el pentagrama SVG en Clave de Sol (línea o espacio) y pregunta su nombre bilingüe (`Sol (G)`, `Mi (E)`, `La (A)`, `Si (B)`, `Do (C)`, `Re (D)`, `Fa (F)`).

---

## 3. Auditoría de Soporte Técnico Actual y Brechas a Resolver

### A. `frontend/src/components/ChordDiagram.jsx`
- **Estado actual:** 21 formas (tríadas `Major`/`m` y `5` para `C..B`, más cejillas `F, Fm, Gm, Cm, B, Bm`). Faltan todos los acordes con séptima (`maj7`, `7`, `m7`) y varios acordes del campo armónico (`Bb`, `F#m`, `C#m`, `dim`).
- **Nuevos `chordShapes` validados físicamente** (`[6ta MI, 5ta LA, 4ta RE, 3ra SOL, 2da SI, 1ra mi]`, alcance `<= 4` trastes):
  - **Séptimas naturales (`C..B`):**
    - `'Cmaj7': [-1, 3, 2, 0, 0, 0]` · `'C7': [-1, 3, 2, 3, 1, 0]` · `'Cm7': [-1, 3, 5, 3, 4, 3]`
    - `'Dmaj7': [-1, -1, 0, 2, 2, 2]` · `'D7': [-1, -1, 0, 2, 1, 2]` · `'Dm7': [-1, -1, 0, 2, 1, 1]`
    - `'Emaj7': [0, 2, 1, 1, 0, 0]` · `'E7': [0, 2, 0, 1, 0, 0]` · `'Em7': [0, 2, 0, 0, 0, 0]`
    - `'Fmaj7': [-1, -1, 3, 2, 1, 0]` · `'F7': [1, 3, 1, 2, 1, 1]` · `'Fm7': [1, 3, 1, 1, 1, 1]`
    - `'Gmaj7': [3, 2, 0, 0, 0, 2]` · `'G7': [3, 2, 0, 0, 0, 1]` · `'Gm7': [3, 5, 3, 3, 3, 3]`
    - `'Amaj7': [-1, 0, 2, 1, 2, 0]` · `'A7': [-1, 0, 2, 0, 2, 0]` · `'Am7': [-1, 0, 2, 0, 1, 0]`
    - `'Bmaj7': [-1, 2, 4, 3, 4, 2]` · `'B7': [-1, 2, 1, 2, 0, 2]` · `'Bm7': [-1, 2, 4, 2, 3, 2]`
  - **Cejillas y diatónicos (`b8` y `b12`):**
    - `'Bb': [-1, 1, 3, 3, 3, 1]` · `'F#m': [2, 4, 4, 2, 2, 2]` · `'C#m': [-1, 4, 6, 6, 5, 4]`
    - `'Bdim': [-1, 2, 3, 4, 3, -1]` · `'F#dim': [2, 3, 4, 2, -1, -1]` · `'C#dim': [-1, 4, 5, 6, 5, -1]` · `'G#dim': [4, 5, 6, 4, -1, -1]` · `'Edim': [0, 1, 2, 0, -1, -1]`
- **Mejora en `ChordDiagram`:** aceptar prop opcional `customShape` + `barreFret` para el widget dinámico de cejillas (`barre-mover`), dibujando una barra horizontal redondeada sobre el traste de cejilla.

### B. `frontend/src/utils/musicNotes.js` y Laboratorios en `Theory.jsx`
1. **Dobles alteraciones (`##`/`bb`):** actualizar `toSpanishNote()` para parsear letra base `[A-G]` + cualquier accidental (`#`, `b`, `##`, `bb`) sin devolver nunca letras inglesas; exponer `PRACTICAL_KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']`.
2. **Etiquetas con bemoles en `Fretboard`:** pasar siempre `label: toSpanishNote(n)` en `highlightedNotes` (en widgets nuevos y en Laboratorios de `Theory.jsx`) para que `Fa Mayor`, `Do menor` y `Sol menor` muestren `Sib`/`Mib`/`Lab` en vez de `#`.
3. **Audio ascendente correcto:** agregar `buildAscendingScaleNotes(pitchClasses, startOctave = 3, includeOctave = true)` y `buildChordVoicingNotes(pitchClasses, startOctave = 3)` en `musicNotes.js` y reemplazar el cálculo actual de octavas en `Theory.jsx` (líneas 141–145).

### C. `frontend/src/utils/audioEngine.js`
Helpers nuevos cancelables vía `stopPlayback()`:
1. `playArpeggioAndChord(notes, stepMs = 260, onStep = null)` (**Fase 3**, `b7`/`b8`).
2. `playProgression(chordsNotesList, bpm = 92, beatsPerChord = 4, onChordIndex = null, onDone = null)` (**Fase 4**, `b12`).
3. `playGuitarTechnique(type, noteA, noteB)` (**Fase 4**, `b-extra`: `hammer`, `pull`, `slide`, `bend`, `mute`).
4. Parámetro opcional retrocompatible `onDone = null` en `playSequence`.

### D. `UnitIllustration.jsx`, `Fretboard.jsx`, `TheoryQuiz.jsx` y `TheoryWidgets.jsx`
- **`UnitIllustration.jsx`:** los 13 íconos SVG ya existen (`b1`–`b12` + `default` para `b-extra`). No requiere nuevos gráficos.
- **`Fretboard.jsx`:** sumar `15` a `INLAY_FRETS` (`[3, 5, 7, 9, 12, 15]`) para `b11` en `Am` (`maxFret={15}`).
- **`TheoryQuiz.jsx`:** añadir soporte retrocompatible para `initialHighlights`, `targetFret`, `chordDiagram` y `visualSnippet`.
- **`TheoryWidgets.jsx`:** modularizar widgets nuevos en `frontend/src/components/widgets/` (`ChordsWidgets.jsx`, `ScalesHarmonyWidgets.jsx`, `ReadingWidgets.jsx`) manteniendo `LessonWidget` como dispatcher único.

### E. `backend/src/routes/progress.js` y Supabase
- **Auditoría confirmada:** `param('lessonId').matches(/^[a-z0-9_-]{1,60}$/i)` y `theory_progress.lesson_id TEXT` ya aceptan el 100% de los nuevos IDs (`b7-l1`..`b12-quiz`, `b-extra-l1`, `b-extra-l2`, `b-extra-quiz`).
- **Conclusión:** **no se requieren cambios de backend ni migraciones SQL** para Fases 3 y 4 *(en paralelo, cuando se implemente [003-sistema-login.md](./003-sistema-login.md), la PK de `theory_progress` pasará a `(user_id, lesson_id)` sin afectar estos IDs)*.

---

## 4. Historias de Usuario y Criterios de Aceptación

### Historia 1 (Fase 3): Dominar tríadas, séptimas, cejillas y la Escala Mayor
> Como guitarrista, quiero explorar e interactuar con tríadas, acordes con séptima, cejillas móviles y la Escala Mayor con audio y diapasón, para construir cualquier acorde y entender por qué existen `#` y `b`.

**Criterios de aceptación (Fase 3):**
- [x] Curso 2 muestra `4/4 módulos disponibles` (`b5`–`b8`) y Curso 3 se desbloquea con `1/4` (`b9`).
- [x] En `b7` se escucha el arpegio + acorde de tríadas Mayor/Menor/Power Chord y se visualiza el cambio de 1 dedo (`E↔Em`, `A↔Am`, `D↔Dm`) con `ChordDiagram` y `Fretboard`.
- [x] En `b8` todos los acordes `maj7`, `7` y `m7` naturales renderizan en `ChordDiagram` (tanto en el módulo como en el Laboratorio de Acordes) y el widget de cejillas traslada formas `E/Em/A/Am` con nombre y audio reales.
- [x] En `b9` las escalas `F`, `Bb` y `Eb` muestran siempre bemoles en español (`Sib`, `Mib`, `Lab`) en texto y `Fretboard`, y el audio suena estrictamente ascendente sin saltos de octava.
- [x] `b7-quiz`, `b8-quiz` y `b9-quiz` generan 4 preguntas dinámicas, validan ≥ 75% y guardan progreso online (`PUT /api/progress/:lessonId`) y offline (`localStorage: miProgresoTeoria`).

### Historia 2 (Fase 4): Conectar escala menor, pentatónicas, progresiones y lectura
> Como guitarrista, quiero pasar de escalas menores y cajas pentatónicas a analizar progresiones reales y leer tablaturas/pentagrama, para improvisar y estudiar canciones de mi Biblioteca con autonomía.

**Criterios de aceptación (Fase 4):**
- [x] Los 4 Cursos y 13 Módulos figuran `available: true` (39 pasos totales), sin etiquetas *"Próximamente"* pendientes.
- [x] En `b10` se comparan escalas paralelas (`Mayor` vs `Menor Natural` destacando `3b, 6b, 7b`) y parejas relativas (`C↔Am`, `G↔Em`, `D↔Bm`, `F↔Dm`, `A↔F#m`) manteniendo idéntico el conjunto de notas en el diapasón.
- [x] En `b11` las 5 Cajas Pentatónicas se muestran completas sin recortes (`Em` en `0–12` y `Am` en `0–15`), con toggle Blue Note (`b5`) y enlace directo a `/practica`.
- [x] En `b12` el Campo Armónico (`I`–`vii°`) y el reproductor de progresiones (`I–V–vi–IV`, `I–vi–IV–V`, `I–IV–V–I`, `ii–V–I`) suenan a tempo con highlight sincronizado, parada limpia (`stopPlayback`) y enlace directo a `/`.
- [x] En `b-extra` la tablatura SVG (`6` líneas, `1ª mi` arriba) y el pentagrama SVG en Clave de Sol (`5` líneas) se sincronizan con el `Fretboard`, reproducen técnicas (`h`, `p`, `/`, `b`, `x`) y `b-extra-quiz` persiste correctamente sus IDs online y offline.
- [x] Paridad visual Claro/Oscuro (solo variables CSS de `index.css`), `npm run lint` con 0 errores/warnings y `npm run build` limpio.

---

## 5. Notas y Orden Sugerido de Implementación por Rol

1. **Experto Musical (Validación previa — completada en este documento):** fórmulas, `chordShapes` verificados `[6ta..1ra]`, correspondencia 1ª posición del pentagrama (`C3`–`F4`), cajas pentatónicas y traducción completa de bemoles.
2. **UX/UI Designer:** agregar estilos CSS vanilla en `Theory.css` y `ChordDiagram.css` para barra de cejilla, tarjetas de Campo Armónico (`I`–`vii°`), visor de progresiones y SVG de Tablatura/Pentagrama manteniendo contraste WCAG AA en Modo Claro y Oscuro y responsive en desktop (`1400px`) y móvil (`≤ 780px`).
3. **Frontend Dev — Fase 3:**
   - **3.1:** `musicNotes.js` + fix de Laboratorios en `Theory.jsx` + `audioEngine.js` (`playArpeggioAndChord`).
   - **3.2:** `ChordDiagram.jsx` (nuevos `chordShapes` + `customShape` + barra de cejilla) + `TheoryQuiz.jsx` (`initialHighlights`, `targetFret`, `chordDiagram`).
   - **3.3:** `widgets/ChordsWidgets.jsx` (`b7`, `b8`) + `widgets/ScalesHarmonyWidgets.jsx` (`b9`) + actualización de `TheoryWidgets.jsx` y `theoryCurriculum.js` (`b7`–`b9` con `available: true`).
   - **3.4:** Verificación `npm run lint`, `npm run build` y pruebas E2E online/offline de Fase 3.
4. **Frontend Dev — Fase 4:**
   - **4.1:** `audioEngine.js` (`playProgression`, `playGuitarTechnique`) + `Fretboard.jsx` (`INLAY_FRETS` con `15`) + `TheoryQuiz.jsx` (`visualSnippet`).
   - **4.2:** Completar `widgets/ScalesHarmonyWidgets.jsx` (`b10`, `b11`, `b12`) + crear `widgets/ReadingWidgets.jsx` (`b-extra`, `MiniTabSvg`, `MiniStaffSvg`) + actualizar `TheoryWidgets.jsx` y `theoryCurriculum.js` (`b10`–`b-extra` con `available: true`).
   - **4.3:** Verificación `npm run lint`, `npm run build` y recorrido completo de los 13 módulos en Claro/Oscuro y desktop/móvil.
5. **Backend + Ciberseguridad (verificación rápida):** confirmar que `002_create_theory_progress.sql` está aplicada y validar `PUT /api/progress/b-extra-quiz` sin regresiones en validación ni rate limiting.
