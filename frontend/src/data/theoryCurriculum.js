import { Note } from '@tonaljs/tonal'
import { CHROMATIC_NOTES, GUITAR_STRINGS, toSpanishNote, formatBilingualNote, getNoteAtFret } from '../utils/musicNotes'
import { playBeatPattern, playSequence, playRhythmFigure, playHarmonicInterval } from '../utils/audioEngine'

function shuffle(arr) {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function pickUniqueOptions(correct, pool, count = 4) {
  const others = shuffle(pool.filter(item => item !== correct)).slice(0, count - 1)
  return shuffle([correct, ...others])
}

// --- QUIZZES DINÁMICOS ---

export function generateBlock1Quiz() {
  const allSpanish = CHROMATIC_NOTES.map(n => formatBilingualNote(n))

  const startIdx = Math.floor(Math.random() * 8)
  const startNote = CHROMATIC_NOTES[startIdx]
  const isWholeTone = Math.random() > 0.5
  const stepSemitones = isWholeTone ? 2 : 1
  const targetNote = CHROMATIC_NOTES[(startIdx + stepSemitones) % 12]
  const q1Answer = formatBilingualNote(targetNote)

  const q1 = {
    id: 'b1-q1',
    type: 'choice',
    prompt: `Si estás en ${formatBilingualNote(startNote)} y avanzás exactamente ${isWholeTone ? '1 Tono (2 trastes)' : '1 Semitono (1 traste)'}, ¿a qué nota llegás?`,
    audioLabel: '🔊 Escuchar salto',
    playAudio: () => playSequence([`${startNote}3`, `${Note.fromMidiSharps(Note.midi(`${startNote}3`) + stepSemitones)}`], 450),
    options: pickUniqueOptions(q1Answer, allSpanish),
    correctAnswer: q1Answer,
    explanation: `${isWholeTone ? '1 Tono equivale a 2 semitonos (2 trastes)' : '1 Semitono equivale a 1 traste'}. Desde ${formatBilingualNote(startNote)}, llegás a ${q1Answer}.`
  }

  const naturalNotes = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
  const pickedAmerican = naturalNotes[Math.floor(Math.random() * naturalNotes.length)]
  const q2Answer = toSpanishNote(pickedAmerican)
  const q2 = {
    id: 'b1-q2',
    type: 'choice',
    prompt: `En una tablatura ves el cifrado americano "${pickedAmerican}". ¿Qué nota es en español?`,
    options: pickUniqueOptions(q2Answer, naturalNotes.map(n => toSpanishNote(n))),
    correctAnswer: q2Answer,
    explanation: `En el cifrado americano, la letra "${pickedAmerican}" corresponde siempre a ${q2Answer}.`
  }

  const pairChoice = Math.random() > 0.5
  const q3 = pairChoice
    ? {
        id: 'b1-q3',
        type: 'choice',
        prompt: '¿Entre qué dos notas naturales hay solo 1 Semitono (1 traste) de distancia, sin nota intermedia?',
        options: shuffle(['Mi – Fa (E – F)', 'Do – Re (C – D)', 'Sol – La (G – A)', 'La – Si (A – B)']),
        correctAnswer: 'Mi – Fa (E – F)',
        explanation: 'Las únicas parejas de notas naturales separadas por solo 1 semitono son Mi–Fa y Si–Do.'
      }
    : {
        id: 'b1-q3',
        type: 'choice',
        prompt: '¿Cuántos trastes debés avanzar en la guitarra para subir exactamente 1 Tono entero?',
        options: shuffle(['2 trastes (2 semitonos)', '1 traste (1 semitono)', '3 trastes (3 semitonos)', '4 trastes (4 semitonos)']),
        correctAnswer: '2 trastes (2 semitonos)',
        explanation: '1 Tono siempre equivale a 2 semitonos, es decir, mover tu dedo 2 trastes en la misma cuerda.'
      }

  const enharmonicPairs = [
    { sharp: 'Do# (C#)', flat: 'Reb (Db)' },
    { sharp: 'Re# (D#)', flat: 'Mib (Eb)' },
    { sharp: 'Fa# (F#)', flat: 'Solb (Gb)' },
    { sharp: 'Sol# (G#)', flat: 'Lab (Ab)' },
    { sharp: 'La# (A#)', flat: 'Sib (Bb)' }
  ]
  const chosen = enharmonicPairs[Math.floor(Math.random() * enharmonicPairs.length)]
  const q4 = {
    id: 'b1-q4',
    type: 'choice',
    prompt: `¿Qué nota suena exactamente igual (enarmónica) que ${chosen.sharp}?`,
    options: pickUniqueOptions(chosen.flat, enharmonicPairs.map(p => p.flat)),
    correctAnswer: chosen.flat,
    explanation: `${chosen.sharp} y ${chosen.flat} ocupan exactamente el mismo traste en la guitarra.`
  }

  return [q1, q2, q3, q4]
}

export function generateBlock2Quiz() {
  const string6Targets = [
    { note: 'F', fret: 1 },
    { note: 'G', fret: 3 },
    { note: 'A', fret: 5 },
    { note: 'B', fret: 7 },
    { note: 'C', fret: 8 }
  ]
  const string5Targets = [
    { note: 'B', fret: 2 },
    { note: 'C', fret: 3 },
    { note: 'D', fret: 5 },
    { note: 'E', fret: 7 },
    { note: 'G', fret: 10 }
  ]

  const picked6 = shuffle(string6Targets).slice(0, 2)
  const picked5 = shuffle(string5Targets).slice(0, 1)

  const q1 = {
    id: 'b2-q1',
    type: 'fretboard',
    prompt: `Hacé clic en la 6ª cuerda (MI grave) sobre la nota ${formatBilingualNote(picked6[0].note)}.`,
    targetNote: picked6[0].note,
    targetStringNumber: 6,
    hint: `La 6ª cuerda al aire es Mi (0). Avanzá contando semitonos hasta ${formatBilingualNote(picked6[0].note)}.`,
    explanation: `En la 6ª cuerda (MI), ${formatBilingualNote(picked6[0].note)} está en el traste ${picked6[0].fret}.`
  }

  const q2 = {
    id: 'b2-q2',
    type: 'fretboard',
    prompt: `Ubicá ${formatBilingualNote(picked5[0].note)} en la 5ª cuerda (LA).`,
    targetNote: picked5[0].note,
    targetStringNumber: 5,
    hint: 'La 5ª cuerda al aire es La (0). Recordá que entre Si y Do hay solo 1 traste.',
    explanation: `En la 5ª cuerda (LA), ${formatBilingualNote(picked5[0].note)} está en el traste ${picked5[0].fret}.`
  }

  const q3 = {
    id: 'b2-q3',
    type: 'fretboard',
    prompt: `Ubicá ${formatBilingualNote(picked6[1].note)} en la 6ª cuerda (MI grave).`,
    targetNote: picked6[1].note,
    targetStringNumber: 6,
    hint: 'Usá los puntos guía del mástil: trastes 3, 5 y 7 son Sol, La y Si en la 6ª cuerda.',
    explanation: `En la 6ª cuerda, ${formatBilingualNote(picked6[1].note)} se pisa en el traste ${picked6[1].fret}.`
  }

  const openPick = GUITAR_STRINGS[Math.floor(Math.random() * GUITAR_STRINGS.length)]
  const openInfo = getNoteAtFret(openPick.openNote, 0)
  const q4Answer = `${openInfo.esName} (${openInfo.pitchClass})`
  const q4 = {
    id: 'b2-q4',
    type: 'choice',
    prompt: `En afinación estándar, ¿qué nota suena al tocar la ${openPick.number}ª cuerda al aire?`,
    options: pickUniqueOptions(q4Answer, ['Mi (E)', 'La (A)', 'Re (D)', 'Sol (G)', 'Si (B)']),
    correctAnswer: q4Answer,
    explanation: `De 6ª a 1ª las cuerdas al aire son MI – LA – RE – SOL – SI – mi. La ${openPick.number}ª cuerda es ${q4Answer}.`
  }

  return [q1, q2, q3, q4]
}

export function generateBlock3Quiz() {
  const signatures = shuffle(['4/4', '3/4', '6/8'])
  const firstSig = signatures[0]
  const secondSig = signatures[1]

  const sigLabels = {
    '4/4': '4/4 (UN-dos-tres-cuatro)',
    '3/4': '3/4 (UN-dos-tres, vals)',
    '6/8': '6/8 (UN-dos-tres-CUATRO-cinco-seis)'
  }

  const q1 = {
    id: 'b3-q1',
    type: 'choice',
    prompt: 'Escuchá este patrón y contá cuántos pulsos hay entre cada golpe fuerte. ¿Qué compás está sonando?',
    audioLabel: '🔊 Escuchar compás #1',
    playAudio: () => playBeatPattern(firstSig, 96),
    options: shuffle(Object.values(sigLabels)),
    correctAnswer: sigLabels[firstSig],
    explanation: `El patrón correspondía a ${sigLabels[firstSig]}.`
  }

  const q2 = {
    id: 'b3-q2',
    type: 'choice',
    prompt: 'Escuchá este segundo patrón rítmico. ¿Qué compás reconocés?',
    audioLabel: '🔊 Escuchar compás #2',
    playAudio: () => playBeatPattern(secondSig, 92),
    options: shuffle(Object.values(sigLabels)),
    correctAnswer: sigLabels[secondSig],
    explanation: `Correcto: sonaba en ${sigLabels[secondSig]}.`
  }

  const q3 = {
    id: 'b3-q3',
    type: 'choice',
    prompt: 'Si subís el metrónomo de 60 BPM a 120 BPM, ¿qué ocurre con el pulso?',
    options: shuffle([
      'Va exactamente al doble de velocidad (2 golpes por segundo)',
      'Va a la mitad de velocidad',
      'Cambia el compás de 4/4 a 3/4',
      'Sube la afinación de la guitarra 1 tono'
    ]),
    correctAnswer: 'Va exactamente al doble de velocidad (2 golpes por segundo)',
    explanation: 'BPM significa "Beats Per Minute". 60 BPM = 1 pulso/seg; 120 BPM = 2 pulsos/seg.'
  }

  const q4 = {
    id: 'b3-q4',
    type: 'choice',
    prompt: 'En un compás de 3/4, ¿cuántos tiempos de negra entran en cada compás?',
    options: shuffle(['3 tiempos', '4 tiempos', '6 tiempos', '2 tiempos']),
    correctAnswer: '3 tiempos',
    explanation: 'El número superior de la fracción indica cuántos pulsos tiene cada compás: en 3/4 contás "1 - 2 - 3".'
  }

  return [q1, q2, q3, q4]
}

export function generateBlock4Quiz() {
  const audioFigures = shuffle([
    { key: 'whole', label: 'Redonda (1 nota sostenida durante los 4 pulsos)' },
    { key: 'half', label: 'Blancas (2 notas de 2 pulsos cada una)' },
    { key: 'quarter', label: 'Negras (1 nota por cada pulso)' },
    { key: 'eighth', label: 'Corcheas (2 notas por cada pulso)' }
  ])
  const chosenFig = audioFigures[0]

  const q1 = {
    id: 'b4-q1',
    type: 'choice',
    prompt: 'Escuchá la guitarra sobre el metrónomo en 4/4. ¿Qué figura rítmica está tocando?',
    audioLabel: '🔊 Escuchar figura en 4/4',
    playAudio: () => playRhythmFigure(chosenFig.key, 84),
    options: audioFigures.map(f => f.label),
    correctAnswer: chosenFig.label,
    explanation: `Estaban sonando ${chosenFig.label.toLowerCase()}.`
  }

  const q2 = {
    id: 'b4-q2',
    type: 'choice',
    prompt: '¿Cuántas corcheas entran en el mismo tiempo que ocupa 1 sola blanca (2 pulsos)?',
    options: shuffle(['4 corcheas', '2 corcheas', '8 corcheas', '1 corchea']),
    correctAnswer: '4 corcheas',
    explanation: 'Una blanca dura 2 pulsos y cada corchea dura 1/2 pulso (2 corcheas por pulso × 2 pulsos = 4 corcheas).'
  }

  const q3 = {
    id: 'b4-q3',
    type: 'choice',
    prompt: '¿Qué indica un silencio en un patrón de rasgueo o partitura?',
    options: shuffle([
      'Que el pulso sigue avanzando pero no hacés sonar las cuerdas en ese momento',
      'Que debés frenar el metrónomo hasta terminar la frase',
      'Que debés tocar la misma nota más fuerte',
      'Que el compás terminó antes de tiempo'
    ]),
    correctAnswer: 'Que el pulso sigue avanzando pero no hacés sonar las cuerdas en ese momento',
    explanation: 'El silencio es tiempo musical medido: tu mano y el pulso siguen fluyendo, pero dejás de rasguear o apagás las cuerdas.'
  }

  const q4 = {
    id: 'b4-q4',
    type: 'choice',
    prompt: 'En un compás de 4/4, si ya tocaste una blanca (2 pulsos) y una negra (1 pulso), ¿cuánto tiempo falta para completar el compás?',
    options: shuffle(['1 pulso (una negra o dos corcheas)', '2 pulsos (una blanca)', '3 pulsos', 'El compás ya está completo']),
    correctAnswer: '1 pulso (una negra o dos corcheas)',
    explanation: '2 + 1 = 3 pulsos ocupados. Como 4/4 requiere 4 pulsos totales, falta exactamente 1 pulso.'
  }

  return [q1, q2, q3, q4]
}

export function generateBlock5Quiz() {
  const intervals = [
    { code: '3m', semitones: 3, label: 'Tercera Menor (3m · 3 semitonos · melancólica)' },
    { code: '3M', semitones: 4, label: 'Tercera Mayor (3M · 4 semitonos · alegre)' },
    { code: '5P', semitones: 7, label: 'Quinta Justa (5J · 7 semitonos · estable / poder)' }
  ]

  const earTarget = intervals[Math.floor(Math.random() * intervals.length)]
  const earRoots = ['C3', 'D3', 'E3', 'G3', 'A3']
  const earRoot = earRoots[Math.floor(Math.random() * earRoots.length)]
  const earSecond = Note.transpose(earRoot, earTarget.code)

  const q1 = {
    id: 'b5-q1',
    type: 'choice',
    prompt: 'Escuchá este intervalo (primero separado y luego junto). ¿Qué color reconocés?',
    audioLabel: '🔊 Escuchar intervalo',
    playAudio: () => {
      playSequence([earRoot, earSecond], 420, (idx) => {
        if (idx === -1) playHarmonicInterval(earRoot, earSecond)
      })
    },
    options: shuffle(intervals.map(i => i.label)),
    correctAnswer: earTarget.label,
    explanation: `El intervalo sonando era ${earTarget.label}: desde ${formatBilingualNote(earRoot)} hasta ${formatBilingualNote(earSecond)}.`
  }

  const calcRoots = ['C', 'D', 'E', 'F', 'G', 'A']
  const calcRoot = calcRoots[Math.floor(Math.random() * calcRoots.length)]
  const calcInterval = Math.random() > 0.5
    ? { code: '3M', name: 'Tercera Mayor (4 semitonos)' }
    : { code: '5P', name: 'Quinta Justa (7 semitonos)' }
  const calcTarget = Note.pitchClass(Note.transpose(calcRoot, calcInterval.code))
  const q2Answer = formatBilingualNote(calcTarget)

  const q2 = {
    id: 'b5-q2',
    type: 'choice',
    prompt: `¿Cuál es la ${calcInterval.name} desde la nota ${formatBilingualNote(calcRoot)}?`,
    audioLabel: '🔊 Escuchar tónica y respuesta',
    playAudio: () => playSequence([`${calcRoot}3`, Note.transpose(`${calcRoot}3`, calcInterval.code)], 420),
    options: pickUniqueOptions(q2Answer, CHROMATIC_NOTES.map(n => formatBilingualNote(n))),
    correctAnswer: q2Answer,
    explanation: `Desde ${formatBilingualNote(calcRoot)}, la ${calcInterval.name} es ${q2Answer}.`
  }

  const q3 = {
    id: 'b5-q3',
    type: 'choice',
    prompt: '¿Qué intervalo define si un acorde suena Mayor (alegre) o Menor (triste)?',
    options: shuffle([
      'La Tercera (3M = 4 semitonos vs 3m = 3 semitonos)',
      'La Quinta Justa (7 semitonos)',
      'La Octava (12 semitonos)',
      'El tempo en BPM'
    ]),
    correctAnswer: 'La Tercera (3M = 4 semitonos vs 3m = 3 semitonos)',
    explanation: 'La diferencia entre Mayor y Menor es exactamente 1 semitono en la Tercera (4 vs 3 semitonos desde la raíz).'
  }

  const q4 = {
    id: 'b5-q4',
    type: 'choice',
    prompt: '¿Por qué un Power Chord (ej. A5 o G5) sirve tanto en canciones alegres como tristes?',
    options: shuffle([
      'Porque solo usa Raíz + Quinta Justa (sin Tercera)',
      'Porque usa 5 notas distintas a la vez',
      'Porque siempre se toca en trastes altos',
      'Porque omite la nota raíz'
    ]),
    correctAnswer: 'Porque solo usa Raíz + Quinta Justa (sin Tercera)',
    explanation: 'Al no incluir Tercera Mayor ni Menor, el Power Chord (1 + 5J) es neutro y suena sólido en cualquier contexto.'
  }

  return [q1, q2, q3, q4]
}

export function generateBlock6Quiz() {
  // Pregunta 1: Diapasón — 5ª Justa desde 6ª cuerda (molde normal: 5ª cuerda, +2 trastes)
  const roots6 = [
    { root: 'F', fret: 1, fifth: 'C', fifthFret: 3 },
    { root: 'G', fret: 3, fifth: 'D', fifthFret: 5 },
    { root: 'A', fret: 5, fifth: 'E', fifthFret: 7 }
  ]
  const pick6 = roots6[Math.floor(Math.random() * roots6.length)]

  const q1 = {
    id: 'b6-q1',
    type: 'fretboard',
    prompt: `Tu dedo índice está en la 6ª cuerda, traste ${pick6.fret} (${formatBilingualNote(pick6.root)}). Hacé clic en su Quinta Justa sobre la 5ª cuerda.`,
    targetNote: pick6.fifth,
    targetStringNumber: 5,
    hint: 'Molde estándar de Quinta Justa (Power Chord): bajá 1 cuerda (de 6ª a 5ª) y avanzá 2 trastes.',
    explanation: `Desde 6ª cuerda traste ${pick6.fret}, la Quinta Justa (${formatBilingualNote(pick6.fifth)}) cae en la 5ª cuerda, traste ${pick6.fifthFret}.`
  }

  // Pregunta 2: Diapasón — Regla especial 3ª (SOL) -> 2ª (SI) (+3 trastes en vez de +2!)
  const roots3 = [
    { root: 'A', fret: 2, fifth: 'E', fifthFret: 5 },
    { root: 'B', fret: 4, fifth: 'F#', fifthFret: 7 },
    { root: 'C', fret: 5, fifth: 'G', fifthFret: 8 }
  ]
  const pick3 = roots3[Math.floor(Math.random() * roots3.length)]

  const q2 = {
    id: 'b6-q2',
    type: 'fretboard',
    prompt: `¡Atención a la 2ª cuerda! Tu raíz está en la 3ª cuerda (SOL), traste ${pick3.fret} (${formatBilingualNote(pick3.root)}). Hacé clic en su Quinta Justa sobre la 2ª cuerda (SI).`,
    targetNote: pick3.fifth,
    targetStringNumber: 2,
    hint: 'Al cruzar de la 3ª cuerda (SOL) a la 2ª cuerda (SI), todo molde se corre +1 traste a la derecha: la 5ª Justa queda a +3 trastes.',
    explanation: `Por la afinación especial entre SOL y SI (3ª mayor en vez de 4ª justa), la 5ª Justa desde 3ª traste ${pick3.fret} se corre al traste ${pick3.fifthFret} en la 2ª cuerda (${formatBilingualNote(pick3.fifth)}).`
  }

  // Pregunta 3: Conceptual sobre la excepción SOL -> SI
  const q3 = {
    id: 'b6-q3',
    type: 'choice',
    prompt: '¿Por qué los moldes de intervalos y octavas se corren 1 traste hacia la derecha cuando cruzás de la 3ª cuerda (SOL) a la 2ª cuerda (SI)?',
    options: shuffle([
      'Porque entre SOL y SI hay una 3ª mayor (4 semitonos) en vez de una 4ª justa (5 semitonos)',
      'Porque la 2ª cuerda es más fina que la 3ª',
      'Porque los trastes son más angostos arriba del traste 5',
      'Porque la 2ª cuerda se afina una octava más aguda'
    ]),
    correctAnswer: 'Porque entre SOL y SI hay una 3ª mayor (4 semitonos) en vez de una 4ª justa (5 semitonos)',
    explanation: 'Todos los pares de cuerdas adyacentes están a 5 semitonos (4ª justa), excepto SOL→SI que está a 4 semitonos. Para compensar ese semitono menos, corrés 1 traste a la derecha.'
  }

  // Pregunta 4: Molde de Tercera Mayor en cuerdas normales
  const q4 = {
    id: 'b6-q4',
    type: 'choice',
    prompt: 'En un par de cuerdas estándar (ej. 6ª → 5ª o 5ª → 4ª), si tu índice pisa la raíz, ¿dónde queda su Tercera Mayor en la cuerda de abajo?',
    options: shuffle([
      '1 traste a la izquierda (atrás) respecto a la raíz',
      '2 trastes a la derecha (adelante)',
      'En el mismo traste',
      '4 trastes a la derecha'
    ]),
    correctAnswer: '1 traste a la izquierda (atrás) respecto a la raíz',
    explanation: 'Bajar una cuerda suma 5 semitonos (4ª justa). Como la Tercera Mayor mide 4 semitonos, retrocedés exactamente 1 traste.'
  }

  return [q1, q2, q3, q4]
}

// --- CATÁLOGO DE CURSOS (ESTILO KHAN ACADEMY) ---
export const THEORY_COURSES = [
  {
    id: 'course-1',
    number: 1,
    iconId: 'b1',
    title: 'Fundamentos del Mástil y el Ritmo',
    description: 'Dominá las 12 notas, cómo moverte por la guitarra, el pulso, los compases y las figuras rítmicas.',
    prerequisites: []
  },
  {
    id: 'course-2',
    number: 2,
    iconId: 'b5',
    title: 'Intervalos y Acordes',
    description: 'Entendé cómo nacen las emociones musicales, la geometría del mástil y la construcción de acordes.',
    prerequisites: ['course-1']
  },
  {
    id: 'course-3',
    number: 3,
    iconId: 'b9',
    title: 'Escalas, Solos y Armonía',
    description: 'Conectá escala mayor, menor, pentatónica y progresiones para improvisar y analizar canciones.',
    prerequisites: ['course-2']
  },
  {
    id: 'course-4',
    number: 4,
    iconId: 'b-extra',
    title: 'Lectura Musical para Guitarra',
    description: 'Ruta opcional para leer tablaturas, símbolos técnicos y nociones básicas de pentagrama.',
    prerequisites: []
  }
]

// --- MÓDULOS / UNIDADES DENTRO DE CADA CURSO ---
export const THEORY_BLOCKS = [
  // === CURSO 1: FUNDAMENTOS DEL MÁSTIL Y EL RITMO ===
  {
    id: 'b1',
    courseId: 'course-1',
    number: 1,
    title: 'Tonos, Semitonos y las 12 Notas',
    subtitle: 'La regla de 1 y 2 trastes + cifrado americano (Do–Si ↔ C–B)',
    minutes: 10,
    prerequisites: [],
    available: true,
    steps: [
      {
        id: 'b1-l1',
        type: 'lesson',
        title: 'Tono y Semitono',
        widget: 'semitone-tone',
        keyIdea: 'En música medimos la distancia entre notas en Semitonos y Tonos, igual que usás centímetros y metros. En tu guitarra es súper visual: 1 Semitono = 1 traste, 1 Tono = 2 trastes.',
        bullets: [
          'Semitono (1/2 tono): la distancia mínima en la música occidental. Movés tu dedo exactamente 1 traste.',
          'Tono (1 tono): la suma de 2 semitonos consecutivos. Movés tu dedo 2 trastes en la misma cuerda.',
          'Dato clave: en la guitarra las distancias nunca mienten; si avanzás 2 trastes, SIEMPRE subiste 1 tono.'
        ],
        guitarChallenge: 'Tocá la 6ª cuerda en el traste 3 (Sol), avanzá 1 traste (semitono → Sol#) y luego 2 trastes desde Sol (tono → La en traste 5). Escuchá cómo el tono suena más "abierto".'
      },
      {
        id: 'b1-l2',
        type: 'lesson',
        title: 'Las 12 Notas y Cifrado Americano',
        widget: 'chromatic-strip',
        keyIdea: 'Toda la música occidental usa solo 12 notas que se repiten en bucle. Las tablaturas usan Cifrado Americano (letras A–G), y solo existen 2 parejas naturales pegadas por 1 semitono: Mi–Fa y Si–Do.',
        bullets: [
          'Cifrado universal: A = La, B = Si, C = Do, D = Re, E = Mi, F = Fa, G = Sol.',
          'Sostenido (#) sube 1 semitono (1 traste a la derecha). Bemol (b) baja 1 semitono (1 traste a la izquierda).',
          'Enarmónicos: Do# y Reb son dos nombres para exactamente el mismo traste y sonido.',
          'Regla de oro: entre Mi–Fa (E–F) y Si–Do (B–C) NO hay nota intermedia; están a solo 1 traste.'
        ],
        guitarChallenge: 'Tocá la 6ª cuerda al aire (Mi), pisá el traste 1 (Fa), traste 3 (Sol) y traste 5 (La). Repetilo diciendo los nombres en voz alta.'
      },
      {
        id: 'b1-quiz',
        type: 'quiz',
        title: 'Desafío del Módulo 1',
        generateQuestions: generateBlock1Quiz
      }
    ]
  },
  {
    id: 'b2',
    courseId: 'course-1',
    number: 2,
    title: 'El Mapa del Mástil',
    subtitle: 'Las 6 cuerdas al aire, encontrar cualquier nota y el truco de octavas',
    minutes: 12,
    prerequisites: ['b1'],
    available: true,
    steps: [
      {
        id: 'b2-l1',
        type: 'lesson',
        title: 'Las 6 Cuerdas al Aire',
        widget: 'open-strings',
        keyIdea: 'Tu guitarra estándar tiene 6 puntos de partida fijos: de la más gruesa (6ª) a la más fina (1ª) son MI – LA – RE – SOL – SI – mi. Saberlas de memoria te orienta en todo el diapasón.',
        bullets: [
          '6ª (MI / E2) y 1ª (mi / E4) son la misma nota, separadas por 2 octavas completas.',
          'Regla rápida de 6ª a 1ª: "MI LAta RElumbra SOLo SI mi-ras" (E-A-D-G-B-e).',
          'En el traste 12 de cada cuerda se repite la misma nota al aire, una octava más aguda.'
        ],
        guitarChallenge: 'Tocá cada cuerda al aire de la 6ª a la 1ª lentamente diciendo su nombre en español y cifrado americano.'
      },
      {
        id: 'b2-l2',
        type: 'lesson',
        title: 'Notas y el Truco de Octavas',
        widget: 'octave-finder',
        keyIdea: 'No necesitás memorizar los 72 trastes de golpe. Si sabés las notas en 6ª y 5ª cuerda (trastes 3, 5 y 7 = Sol, La, Si en 6ª; Do, Re, Mi en 5ª), el patrón de octava te revela esa nota en el resto del mástil.',
        bullets: [
          'Desde la 6ª o 5ª cuerda: bajá 2 cuerdas y avanzá 2 trastes → encontrás la misma nota una octava arriba.',
          'Excepción clave: al cruzar hacia la 2ª cuerda (SI), avanzás 3 trastes en lugar de 2.',
          'Dominar 6ª y 5ª cuerda te desbloquea al instante todos los Power Chords y acordes con cejilla.'
        ],
        guitarChallenge: 'Pisá Sol en la 6ª cuerda (traste 3) y su octava en la 4ª cuerda (traste 5). Deslizá esa forma 2 trastes a la derecha para tocar La y su octava.'
      },
      {
        id: 'b2-quiz',
        type: 'quiz',
        title: 'Desafío en el Diapasón',
        generateQuestions: generateBlock2Quiz
      }
    ]
  },
  {
    id: 'b3',
    courseId: 'course-1',
    number: 3,
    title: 'Pulso, BPM y Compás',
    subtitle: 'Sentir el tiempo real y distinguir 4/4, 3/4 y 6/8 de oído',
    minutes: 10,
    prerequisites: [],
    available: true,
    steps: [
      {
        id: 'b3-l1',
        type: 'lesson',
        title: 'Pulso y BPM',
        widget: 'bpm-explorer',
        keyIdea: 'El Pulso es el latido constante que seguís con el pie al escuchar una canción. Los BPM (Beats Per Minute) miden cuántos pulsos entran en un minuto: 60 BPM equivale exactamente a 1 golpe por segundo.',
        bullets: [
          '60–75 BPM: baladas lentas y práctica de precisión para cambios de acordes.',
          '90–115 BPM: rock clásico, pop y groove intermedio.',
          '120–150+ BPM: rock enérgico, punk y metal.',
          'Consejo clave: si un riff no sale limpio, bajá los BPM hasta dominarlo sin errores y subí de a 5 BPM.'
        ],
        guitarChallenge: 'Elegí 70 BPM en el panel y rasgueá hacia abajo una cuerda muteada exactamente junto con cada clic durante 4 compases.'
      },
      {
        id: 'b3-l2',
        type: 'lesson',
        title: 'Compases: 4/4, 3/4 y 6/8',
        widget: 'time-signatures',
        keyIdea: 'El Compás agrupa los pulsos en "cajas" con un golpe fuerte al inicio (el tiempo 1). Ese acento define el balanceo de cada género musical.',
        bullets: [
          '4/4 ("UN-dos-tres-cuatro"): el rey del rock, pop, funk y blues.',
          '3/4 ("UN-dos-tres"): sensación circular de vals o balada acústica.',
          '6/8 ("UN-dos-tres-CUATRO-cinco-seis"): dos grandes bloques de 3 (ej. "Nothing Else Matters" o blues lento).'
        ],
        guitarChallenge: 'Reproducí cada compás y marcá el tiempo 1 más fuerte sobre cuerdas muteadas para sentir la diferencia entre 4/4, 3/4 y 6/8.'
      },
      {
        id: 'b3-quiz',
        type: 'quiz',
        title: 'Desafío Auditivo de Compás',
        generateQuestions: generateBlock3Quiz
      }
    ]
  },
  {
    id: 'b4',
    courseId: 'course-1',
    number: 4,
    title: 'Figuras Rítmicas',
    subtitle: 'Redonda, blanca, negra, corchea, silencios y patrones de rasgueo',
    minutes: 10,
    prerequisites: ['b3'],
    available: true,
    steps: [
      {
        id: 'b4-l1',
        type: 'lesson',
        title: 'Redonda, Blanca, Negra y Corchea',
        widget: 'rhythm-figures',
        keyIdea: 'Si el pulso es tu regla de tiempo, las figuras rítmicas dicen cuánto dura cada nota: cada figura vale exactamente la mitad que la anterior.',
        bullets: [
          'Redonda (4 pulsos): llena un compás completo de 4/4 con un solo sonido sostenido.',
          'Blanca (2 pulsos): dura exactamente medio compás de 4/4 (entran 2 por compás).',
          'Negra (1 pulso): coincide con cada golpe de tu pie (entran 4 en un compás de 4/4).',
          'Corchea (1/2 pulso): entran 2 notas por cada golpe de pulso ("1 - y - 2 - y - 3 - y - 4 - y").'
        ],
        guitarChallenge: 'Con el metrónomo en 80 BPM, tocá un acorde de Em en redonda (dejándolo sonar 4 tiempos), luego en blancas (cada 2), luego en negras (cada 1) y finalmente en corcheas (abajo-arriba).'
      },
      {
        id: 'b4-l2',
        type: 'lesson',
        title: 'Silencios y Patrones de Rasgueo',
        widget: 'strum-patterns',
        keyIdea: 'El verdadero groove en guitarra nace de combinar golpes hacia abajo (↓), golpes hacia arriba (↑) y silencios (espacios donde la mano sigue moviéndose en el aire sin tocar las cuerdas).',
        bullets: [
          'Regla del péndulo: mantené tu mano derecha bajando en los números (1, 2, 3, 4) y subiendo en las "y" (corcheas).',
          'El patrón de fogón (↓ · ↓ ↑ · ↑ ↓ ↑) sirve para cientos de canciones pop y rock porque saltea el tiempo 3 en el aire.',
          'El silencio no detiene el pulso: apagar las cuerdas (✕) crea ritmo percusivo como en el reggae y el funk.'
        ],
        guitarChallenge: 'Probá el "Patrón Pop / Fogón" en el reproductor y acompañalo suavemente sobre un acorde de Em sin frenar el movimiento pendular de tu mano derecha.'
      },
      {
        id: 'b4-quiz',
        type: 'quiz',
        title: 'Desafío de Figuras Rítmicas',
        generateQuestions: generateBlock4Quiz
      }
    ]
  },

  // === CURSO 2: INTERVALOS Y ACORDES ===
  {
    id: 'b5',
    courseId: 'course-2',
    number: 1,
    title: 'Intervalos Esenciales (3M, 3m, 5J)',
    subtitle: 'Cómo las distancias crean emociones alegres, tristes o de poder',
    minutes: 12,
    prerequisites: ['b1', 'b2'],
    available: true,
    steps: [
      {
        id: 'b5-l1',
        type: 'lesson',
        title: 'Tercera Mayor vs Menor',
        widget: 'interval-explorer',
        keyIdea: 'Un intervalo es el nombre musical de la distancia entre dos notas. Las Terceras son el interruptor emocional de la música: solo 1 semitono separa un sonido alegre de uno melancólico.',
        bullets: [
          'Tercera Menor (3m = 3 semitonos): suena introspectiva, tensa o melancólica (base de todos los acordes menores).',
          'Tercera Mayor (3M = 4 semitonos): suena brillante, abierta y alegre (base de todos los acordes mayores).',
          'Quinta Justa (5J = 7 semitonos): estable, neutra y potente — ni feliz ni triste.'
        ],
        guitarChallenge: 'Escuchá la 3M y la 3m sobre la misma nota en el widget de abajo con los ojos cerrados hasta distinguir su sensación emocional al instante.'
      },
      {
        id: 'b5-l2',
        type: 'lesson',
        title: 'La Quinta Justa y el Power Chord',
        widget: 'power-chord-builder',
        keyIdea: 'Cuando tocás una nota raíz junto con su Quinta Justa (7 semitonos arriba) obtenés un Power Chord (ej. G5, A5). Como no tiene Tercera, es neutro y funciona con distorsión en cualquier canción de rock o metal.',
        bullets: [
          'Fórmula del Power Chord: Raíz (1) + Quinta Justa (5J). Opcionalmente se duplica la octava arriba.',
          'En la 6ª o 5ª cuerda siempre es el mismo molde: índice en la raíz, anular 1 cuerda abajo y 2 trastes a la derecha.',
          'Al conocer las notas de la 6ª cuerda (Módulo 2 del Curso 1), podés tocar los 12 Power Chords con una sola forma.'
        ],
        guitarChallenge: 'Tocá G5 (traste 3 de 6ª cuerda), deslizá el mismo molde a A5 (traste 5) y luego a C5 (traste 8) manteniendo exactamente la misma separación de 2 trastes entre dedos.'
      },
      {
        id: 'b5-quiz',
        type: 'quiz',
        title: 'Desafío de Intervalos',
        generateQuestions: generateBlock5Quiz
      }
    ]
  },
  {
    id: 'b6',
    courseId: 'course-2',
    number: 2,
    title: 'Geometría en la Guitarra',
    subtitle: 'Moldes móviles en el mástil y la regla especial de la 2ª cuerda (SOL → SI)',
    minutes: 12,
    prerequisites: ['b5'],
    available: true,
    steps: [
      {
        id: 'b6-l1',
        type: 'lesson',
        title: 'Moldes Móviles en el Mástil',
        widget: 'shape-mover',
        keyIdea: 'La gran superpotencia de la guitarra frente al piano es que los intervalos siempre dibujan la misma figura geométrica en tus dedos, sin importar en qué traste empieces.',
        bullets: [
          'Quinta Justa (5J): 1 cuerda abajo y 2 trastes a la derecha.',
          'Tercera Mayor (3M): 1 cuerda abajo y 1 traste a la izquierda.',
          'Tercera Menor (3m): 3 trastes a la derecha en la misma cuerda (o 1 cuerda abajo, 2 trastes atrás).'
        ],
        guitarChallenge: 'Probá el molde de Tercera Mayor desde 6ª cuerda traste 5 (La → Do# en 5ª traste 4) y movelo al traste 3 (Sol → Si en 5ª traste 2).'
      },
      {
        id: 'b6-l2',
        type: 'lesson',
        title: 'La Excepción de la 2ª Cuerda (SOL → SI)',
        widget: 'b-string-shift',
        keyIdea: 'Casi todas las cuerdas adyacentes están afinadas a 5 semitonos (4ª justa), EXCEPTO entre la 3ª cuerda (SOL) y la 2ª cuerda (SI), donde hay 4 semitonos (3ª mayor). Por eso, todo molde que cruza a la 2ª cuerda se corre 1 traste a la derecha.',
        bullets: [
          '6ª→5ª, 5ª→4ª, 4ª→3ª y 2ª→1ª: todas separadas por 5 semitonos (moldes estándar).',
          '3ª (SOL) → 2ª (SI): separadas por solo 4 semitonos. Compensás sumando +1 traste en la 2ª cuerda.',
          'Ejemplo real: una Quinta Justa desde 3ª→2ª pasa de +2 trastes a +3 trastes; una Tercera Mayor queda en el MISMO traste.'
        ],
        guitarChallenge: 'Tocá una Quinta Justa en 6ª traste 3 + 5ª traste 5 (Sol–Re), y luego tocá una Quinta Justa en 3ª traste 2 + 2ª traste 5 (La–Mi). Comprobá con tu oído que es exactamente el mismo intervalo.'
      },
      {
        id: 'b6-quiz',
        type: 'quiz',
        title: 'Desafío de Geometría en el Mástil',
        generateQuestions: generateBlock6Quiz
      }
    ]
  },
  {
    id: 'b7',
    courseId: 'course-2',
    number: 3,
    title: 'Tríadas y Power Chords',
    subtitle: 'Fórmula 1–3–5 (Mayor/Menor) y cómo cambiar de Mayor a Menor en 1 dedo',
    minutes: 12,
    prerequisites: ['b5'],
    available: false,
    steps: []
  },
  {
    id: 'b8',
    courseId: 'course-2',
    number: 4,
    title: 'Acordes con Séptima y Cejillas',
    subtitle: 'Color de maj7, 7 y m7 + cómo mover formas por todo el mástil',
    minutes: 15,
    prerequisites: ['b6', 'b7'],
    available: false,
    steps: []
  },

  // === CURSO 3: ESCALAS, SOLOS Y ARMONÍA ===
  {
    id: 'b9',
    courseId: 'course-3',
    number: 1,
    title: 'La Escala Mayor',
    subtitle: 'La fórmula madre T–T–S–T–T–T–S y el origen de # y b',
    minutes: 12,
    prerequisites: ['b1', 'b5'],
    available: false,
    steps: []
  },
  {
    id: 'b10',
    courseId: 'course-3',
    number: 2,
    title: 'Escala Menor y Relativa Menor',
    subtitle: 'Escala Menor Natural y el atajo Do Mayor ↔ La menor',
    minutes: 12,
    prerequisites: ['b9'],
    available: false,
    steps: []
  },
  {
    id: 'b11',
    courseId: 'course-3',
    number: 3,
    title: 'Pentatónica Menor y sus Cajas',
    subtitle: 'Las 5 notas mágicas del Rock/Blues y puente al Gimnasio',
    minutes: 15,
    prerequisites: ['b2', 'b10'],
    available: false,
    steps: []
  },
  {
    id: 'b12',
    courseId: 'course-3',
    number: 4,
    title: 'Armonía Funcional y Progresiones',
    subtitle: 'Campo armónico (I–vi–IV–V) y cómo analizar temas de tu Biblioteca',
    minutes: 15,
    prerequisites: ['b7', 'b9'],
    available: false,
    steps: []
  },

  // === CURSO 4: LECTURA MUSICAL (OPCIONAL) ===
  {
    id: 'b-extra',
    courseId: 'course-4',
    number: 1,
    title: 'Tablaturas y Pentagrama',
    subtitle: 'Cómo leer tablaturas de guitarra y nociones clave de pentagrama',
    minutes: 10,
    prerequisites: [],
    available: false,
    steps: []
  }
]
