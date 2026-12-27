import { Note, Chord, Scale, Key } from '@tonaljs/tonal'
import {
  CHROMATIC_NOTES,
  GUITAR_STRINGS,
  toSpanishNote,
  formatBilingualNote,
  getNoteAtFret,
  buildAscendingScaleNotes,
  buildChordVoicingNotes
} from '../utils/musicNotes.js'
import {
  playBeatPattern,
  playSequence,
  playRhythmFigure,
  playHarmonicInterval,
  playArpeggioAndChord,
  playProgression,
  playGuitarTechnique
} from '../utils/audioEngine.js'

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

export function generateBlock7Quiz() {
  const roots = ['C', 'D', 'E', 'G', 'A']
  const pickedRoot = roots[Math.floor(Math.random() * roots.length)]
  const qualities = [
    { suffix: '', label: 'Tríada Mayor (alegre y abierta)' },
    { suffix: 'm', label: 'Tríada Menor (melancólica)' },
    { suffix: '5', label: 'Power Chord (neutro y potente)' }
  ]
  const earQ = qualities[Math.floor(Math.random() * qualities.length)]
  const earNotes = buildChordVoicingNotes(Chord.get(`${pickedRoot}${earQ.suffix}`).notes, 3)

  const q1 = {
    id: 'b7-q1',
    type: 'choice',
    prompt: 'Escuchá el arpegio seguido del rasgueo. ¿Qué tipo de acorde está sonando?',
    audioLabel: '🔊 Escuchar acorde',
    playAudio: () => playArpeggioAndChord(earNotes, 250),
    options: shuffle(qualities.map(q => q.label)),
    correctAnswer: earQ.label,
    explanation: `Escuchaste ${pickedRoot}${earQ.suffix}: ${earQ.label.toLowerCase()}.`
  }

  const triadPool = ['C', 'G', 'D', 'Am', 'Em', 'Dm']
  const pickedTriad = triadPool[Math.floor(Math.random() * triadPool.length)]
  const formatTriadNotes = (sym) => Chord.get(sym).notes.map(toSpanishNote).join(' – ')
  const correctTriadNotes = formatTriadNotes(pickedTriad)
  const q2 = {
    id: 'b7-q2',
    type: 'choice',
    prompt: `Según la fórmula 1–3–5, ¿qué 3 notas forman la tríada de ${pickedTriad}?`,
    options: pickUniqueOptions(correctTriadNotes, triadPool.map(formatTriadNotes)),
    correctAnswer: correctTriadNotes,
    explanation: `La tríada de ${pickedTriad} se construye con ${correctTriadNotes}.`
  }

  const morphTargets = [
    {
      name: 'Am (La menor)',
      stringNumber: 2,
      fret: 1,
      note: 'C',
      label: 'Do',
      fixed: [
        { stringNumber: 5, fret: 0, variant: 'secondary', label: 'La' },
        { stringNumber: 4, fret: 2, variant: 'secondary', label: 'Mi' },
        { stringNumber: 3, fret: 2, variant: 'secondary', label: 'La' }
      ],
      hint: 'En A Mayor la 2ª cuerda pisa traste 2 (Do#). Para hacerlo menor, bajá esa 3ª exactamente 1 traste.'
    },
    {
      name: 'Em (Mi menor)',
      stringNumber: 3,
      fret: 0,
      note: 'G',
      label: 'Sol',
      fixed: [
        { stringNumber: 6, fret: 0, variant: 'secondary', label: 'Mi' },
        { stringNumber: 5, fret: 2, variant: 'secondary', label: 'Si' },
        { stringNumber: 4, fret: 2, variant: 'secondary', label: 'Mi' }
      ],
      hint: 'En E Mayor la 3ª cuerda pisa traste 1 (Sol#). Bajá 1 semitono (cuerda al aire) para obtener 3m.'
    },
    {
      name: 'Dm (Re menor)',
      stringNumber: 1,
      fret: 1,
      note: 'F',
      label: 'Fa',
      fixed: [
        { stringNumber: 4, fret: 0, variant: 'secondary', label: 'Re' },
        { stringNumber: 3, fret: 2, variant: 'secondary', label: 'La' },
        { stringNumber: 2, fret: 3, variant: 'secondary', label: 'Re' }
      ],
      hint: 'En D Mayor la 1ª cuerda pisa traste 2 (Fa#). Bajá 1 traste para convertirlo en Dm.'
    }
  ]
  const mTarget = morphTargets[Math.floor(Math.random() * morphTargets.length)]
  const q3 = {
    id: 'b7-q3',
    type: 'fretboard',
    maxFret: 5,
    prompt: `Hacé clic en la ${mTarget.stringNumber}ª cuerda sobre la Tercera Menor (3m) que completa el acorde ${mTarget.name}.`,
    targetStringNumber: mTarget.stringNumber,
    targetFret: mTarget.fret,
    targetNote: mTarget.note,
    targetLabel: mTarget.label,
    initialHighlights: mTarget.fixed,
    hint: mTarget.hint,
    explanation: `La 3m de ${mTarget.name} está en la ${mTarget.stringNumber}ª cuerda, ${mTarget.fret === 0 ? 'al aire (0)' : `traste ${mTarget.fret}`} (${mTarget.label}).`
  }

  const diagramOptions = [
    { symbol: 'E', label: 'E (Mi Mayor)' },
    { symbol: 'Em', label: 'Em (Mi menor)' },
    { symbol: 'A', label: 'A (La Mayor)' },
    { symbol: 'Am', label: 'Am (La menor)' },
    { symbol: 'D', label: 'D (Re Mayor)' },
    { symbol: 'Dm', label: 'Dm (Re menor)' }
  ]
  const pickedDiag = diagramOptions[Math.floor(Math.random() * diagramOptions.length)]
  const q4 = {
    id: 'b7-q4',
    type: 'choice',
    prompt: 'Mirá este diagrama de guitarra. ¿Qué acorde abierto representa?',
    chordDiagram: pickedDiag.symbol,
    options: pickUniqueOptions(pickedDiag.label, diagramOptions.map(d => d.label)),
    correctAnswer: pickedDiag.label,
    explanation: `Ese diagrama corresponde a ${pickedDiag.label}.`
  }

  return [q1, q2, q3, q4]
}

export function generateBlock8Quiz() {
  const roots = ['C', 'G', 'A', 'D']
  const r = roots[Math.floor(Math.random() * roots.length)]
  const sevenths = [
    { suffix: 'maj7', label: 'Mayor 7 (maj7 — cálido y soñador)' },
    { suffix: '7', label: 'Dominante (7 — tensión bluesera)' },
    { suffix: 'm7', label: 'Menor 7 (m7 — suave y moderno)' }
  ]
  const ear = sevenths[Math.floor(Math.random() * sevenths.length)]
  const earNotes = buildChordVoicingNotes(Chord.get(`${r}${ear.suffix}`).notes, 3)

  const q1 = {
    id: 'b8-q1',
    type: 'choice',
    prompt: 'Escuchá este acorde con séptima (arpegio + rasgueo). ¿Qué color armónico tiene?',
    audioLabel: '🔊 Escuchar acorde con séptima',
    playAudio: () => playArpeggioAndChord(earNotes, 240),
    options: shuffle(sevenths.map(s => s.label)),
    correctAnswer: ear.label,
    explanation: `Sonó ${r}${ear.suffix}: ${ear.label}.`
  }

  const q2 = {
    id: 'b8-q2',
    type: 'choice',
    prompt: '¿Qué combinación de intervalos forma un acorde Dominante (ej. G7 o E7)?',
    options: shuffle([
      'Tríada Mayor + Séptima Menor (1 – 3M – 5J – 7m)',
      'Tríada Mayor + Séptima Mayor (1 – 3M – 5J – 7M)',
      'Tríada Menor + Séptima Menor (1 – 3m – 5J – 7m)',
      'Solo Raíz + Quinta + Octava (1 – 5J – 8)'
    ]),
    correctAnswer: 'Tríada Mayor + Séptima Menor (1 – 3M – 5J – 7m)',
    explanation: 'El choque entre la 3ª Mayor y la 7ª menor crea el tritono responsable de la tensión del acorde Dominante (7).'
  }

  const barreDiagrams = [
    { symbol: 'F', label: 'F (Fa Mayor — forma E en traste 1)' },
    { symbol: 'Bm', label: 'Bm (Si menor — forma Am en traste 2)' },
    { symbol: 'Gm', label: 'Gm (Sol menor — forma Em en traste 3)' },
    { symbol: 'Cm', label: 'Cm (Do menor — forma Am en traste 3)' },
    { symbol: 'F#m', label: 'F#m (Fa# menor — forma Em en traste 2)' }
  ]
  const pickedBarre = barreDiagrams[Math.floor(Math.random() * barreDiagrams.length)]
  const q3 = {
    id: 'b8-q3',
    type: 'choice',
    prompt: 'Observá la barra de cejilla y el número de traste en este diagrama. ¿Qué acorde es?',
    chordDiagram: pickedBarre.symbol,
    options: pickUniqueOptions(pickedBarre.label, barreDiagrams.map(b => b.label)),
    correctAnswer: pickedBarre.label,
    explanation: `Al trasladar la forma base con cejilla, este acorde es ${pickedBarre.label}.`
  }

  const barreTargets = [
    { label: 'Sol Mayor (G) con forma E', stringNumber: 6, fret: 3, note: 'G', es: 'Sol' },
    { label: 'La menor (Am) con forma Em', stringNumber: 6, fret: 5, note: 'A', es: 'La' },
    { label: 'Si menor (Bm) con forma Am', stringNumber: 5, fret: 2, note: 'B', es: 'Si' },
    { label: 'Do menor (Cm) con forma Am', stringNumber: 5, fret: 3, note: 'C', es: 'Do' },
    { label: 'Fa Mayor (F) con forma E', stringNumber: 6, fret: 1, note: 'F', es: 'Fa' }
  ]
  const bTarget = barreTargets[Math.floor(Math.random() * barreTargets.length)]
  const q4 = {
    id: 'b8-q4',
    type: 'fretboard',
    maxFret: 10,
    prompt: `Ubicá en la ${bTarget.stringNumber}ª cuerda el traste donde debe ir tu dedo índice (raíz) para tocar ${bTarget.label}.`,
    targetStringNumber: bTarget.stringNumber,
    targetFret: bTarget.fret,
    targetNote: bTarget.note,
    targetLabel: bTarget.es,
    hint: `Buscá la nota ${bTarget.es} (${bTarget.note}) en la ${bTarget.stringNumber}ª cuerda.`,
    explanation: `${bTarget.es} en la ${bTarget.stringNumber}ª cuerda está en el traste ${bTarget.fret}; ahí apoyás la cejilla.`
  }

  return [q1, q2, q3, q4]
}

export function generateBlock9Quiz() {
  const q1 = {
    id: 'b9-q1',
    type: 'choice',
    prompt: '¿Cuál es la fórmula universal de Tonos (T) y Semitonos (S) de cualquier Escala Mayor?',
    options: shuffle([
      'T – T – S – T – T – T – S',
      'T – S – T – T – S – T – T',
      'T – T – T – S – T – T – S',
      'S – T – T – T – S – T – T'
    ]),
    correctAnswer: 'T – T – S – T – T – T – S',
    explanation: 'Toda Escala Mayor mantiene los semitonos entre los grados 3→4 y 7→8: T–T–S–T–T–T–S.'
  }

  const keyQuestions = [
    { key: 'Sol Mayor (G)', answer: 'Fa# (F#)', why: 'Para mantener 1 Tono entre 6º (Mi) y 7º grado, Fa sube a Fa#.' },
    { key: 'Fa Mayor (F)', answer: 'Sib (Bb)', why: 'Entre 3º (La) y 4º grado debe haber 1 Semitono, por eso Si baja a Sib (y no La#).' },
    { key: 'Re Mayor (D)', answer: 'Fa# y Do# (F#, C#)', why: 'Re Mayor ajusta su 3º grado (Fa#) y su 7º grado (Do#).' },
    { key: 'Sib Mayor (Bb)', answer: 'Sib y Mib (Bb, Eb)', why: 'Sib Mayor lleva dos bemoles: Sib (1º) y Mib (4º).' }
  ]
  const pickedKey = keyQuestions[Math.floor(Math.random() * keyQuestions.length)]
  const q2 = {
    id: 'b9-q2',
    type: 'choice',
    prompt: `Para conservar T–T–S–T–T–T–S sin repetir letras, ¿qué alteración(es) necesita ${pickedKey.key}?`,
    options: pickUniqueOptions(pickedKey.answer, keyQuestions.map(k => k.answer)),
    correctAnswer: pickedKey.answer,
    explanation: pickedKey.why
  }

  const fourthTargets = [
    {
      key: 'Sol Mayor (G)',
      given: [
        { stringNumber: 6, fret: 3, variant: 'secondary', label: 'Sol' },
        { stringNumber: 6, fret: 5, variant: 'secondary', label: 'La' },
        { stringNumber: 6, fret: 7, variant: 'secondary', label: 'Si' }
      ],
      targetFret: 8,
      targetNote: 'C',
      targetLabel: 'Do',
      explanation: 'Entre el 3º grado (Si, traste 7) y el 4º grado hay solo 1 Semitono → Do en traste 8.'
    },
    {
      key: 'Fa Mayor (F)',
      given: [
        { stringNumber: 6, fret: 1, variant: 'secondary', label: 'Fa' },
        { stringNumber: 6, fret: 3, variant: 'secondary', label: 'Sol' },
        { stringNumber: 6, fret: 5, variant: 'secondary', label: 'La' }
      ],
      targetFret: 6,
      targetNote: 'Bb',
      targetLabel: 'Sib',
      explanation: 'Entre el 3º grado (La, traste 5) y el 4º grado hay 1 Semitono → Sib en traste 6.'
    }
  ]
  const fTarget = fourthTargets[Math.floor(Math.random() * fourthTargets.length)]
  const q3 = {
    id: 'b9-q3',
    type: 'fretboard',
    prompt: `En la 6ª cuerda están marcados los grados 1º, 2º y 3º de ${fTarget.key}. Hacé clic en el 4º grado.`,
    targetStringNumber: 6,
    targetFret: fTarget.targetFret,
    targetNote: fTarget.targetNote,
    targetLabel: fTarget.targetLabel,
    initialHighlights: fTarget.given,
    hint: 'Recordá la fórmula T–T–S–T–T–T–S: del 3º al 4º grado hay 1 Semitono (1 traste).',
    explanation: fTarget.explanation
  }

  const isCorrectScale = Math.random() > 0.5
  const gMajorNotes = buildAscendingScaleNotes(Scale.get('G major').notes, 3, true)
  const gBrokenNotes = buildAscendingScaleNotes(['G', 'A', 'B', 'C', 'D', 'E', 'F'], 3, true)
  const q4Answer = isCorrectScale
    ? 'Escala Mayor correcta (T–T–S–T–T–T–S)'
    : 'Escala alterada (el 7º grado no respeta la fórmula Mayor)'
  const q4 = {
    id: 'b9-q4',
    type: 'choice',
    prompt: 'Escuchá esta escala ascendente desde Sol. ¿Respeta la fórmula de la Escala Mayor?',
    audioLabel: '🔊 Escuchar escala',
    playAudio: () => playSequence(isCorrectScale ? gMajorNotes : gBrokenNotes, 300),
    options: shuffle([
      'Escala Mayor correcta (T–T–S–T–T–T–S)',
      'Escala alterada (el 7º grado no respeta la fórmula Mayor)'
    ]),
    correctAnswer: q4Answer,
    explanation: isCorrectScale
      ? 'Sonó Sol Mayor con Fa# en el 7º grado, resolviendo por semitono hacia Sol.'
      : 'Sonó con Fa natural en vez de Fa#, rompiendo la sensible (7→8) de la Escala Mayor.'
  }

  return [q1, q2, q3, q4]
}

export function generateBlock10Quiz() {
  const roots = ['C', 'D', 'E', 'G', 'A']
  const pickedRoot = roots[Math.floor(Math.random() * roots.length)]
  const isMinor = Math.random() > 0.5
  const earScale = buildAscendingScaleNotes(
    Scale.get(`${pickedRoot} ${isMinor ? 'minor' : 'major'}`).notes,
    3,
    true
  )
  const earAnswer = isMinor ? 'Escala Menor Natural' : 'Escala Mayor'
  const q1 = {
    id: 'b10-q1',
    type: 'choice',
    prompt: `Escuchá esta escala desde ${formatBilingualNote(pickedRoot)}. ¿Es Mayor o Menor Natural?`,
    audioLabel: '🔊 Escuchar escala',
    playAudio: () => playSequence(earScale, 300),
    options: shuffle(['Escala Mayor', 'Escala Menor Natural']),
    correctAnswer: earAnswer,
    explanation: `Sonó ${toSpanishNote(pickedRoot)} ${isMinor ? 'menor natural (con 3b, 6b y 7b)' : 'Mayor (brillante)'}.`
  }

  const relPairs = [
    { major: 'Do Mayor (C)', minor: 'La menor (Am)' },
    { major: 'Sol Mayor (G)', minor: 'Mi menor (Em)' },
    { major: 'Re Mayor (D)', minor: 'Si menor (Bm)' },
    { major: 'Fa Mayor (F)', minor: 'Re menor (Dm)' },
    { major: 'La Mayor (A)', minor: 'Fa# menor (F#m)' }
  ]
  const pickedRel = relPairs[Math.floor(Math.random() * relPairs.length)]
  const q2 = {
    id: 'b10-q2',
    type: 'choice',
    prompt: `¿Cuál es la Relativa Menor de ${pickedRel.major} (mismas 7 notas, 6º grado)?`,
    options: pickUniqueOptions(pickedRel.minor, relPairs.map(p => p.minor)),
    correctAnswer: pickedRel.minor,
    explanation: `${pickedRel.major} y ${pickedRel.minor} comparten exactamente las mismas 7 notas.`
  }

  const q3 = {
    id: 'b10-q3',
    type: 'choice',
    prompt: 'Respecto a su Escala Mayor paralela, ¿qué 3 grados se bajan medio tono en la Escala Menor Natural?',
    options: shuffle([
      'Grados 3b, 6b y 7b',
      'Grados 2b, 4b y 5b',
      'Solo el grado 3b',
      'Grados 3b y 5b'
    ]),
    correctAnswer: 'Grados 3b, 6b y 7b',
    explanation: 'Al rebajar 3º, 6º y 7º grado de la Mayor obtenés la Escala Menor Natural (T–S–T–T–S–T–T).'
  }

  const relFretTargets = [
    { majorName: 'Do (C)', majorFret: 8, majorLabel: 'Do', targetFret: 5, targetNote: 'A', targetLabel: 'La' },
    { majorName: 'Sol (G)', majorFret: 3, majorLabel: 'Sol', targetFret: 0, targetNote: 'E', targetLabel: 'Mi' },
    { majorName: 'La (A)', majorFret: 5, majorLabel: 'La', targetFret: 2, targetNote: 'F#', targetLabel: 'Fa#' },
    { majorName: 'Si (B)', majorFret: 7, majorLabel: 'Si', targetFret: 4, targetNote: 'G#', targetLabel: 'Sol#' }
  ]
  const rt = relFretTargets[Math.floor(Math.random() * relFretTargets.length)]
  const q4 = {
    id: 'b10-q4',
    type: 'fretboard',
    prompt: `La tónica Mayor ${rt.majorName} está marcada en la 6ª cuerda. Hacé clic en su Relativa Menor (3 trastes atrás).`,
    targetStringNumber: 6,
    targetFret: rt.targetFret,
    targetNote: rt.targetNote,
    targetLabel: rt.targetLabel,
    initialHighlights: [{ stringNumber: 6, fret: rt.majorFret, variant: 'secondary', label: rt.majorLabel }],
    hint: `Retrocedé exactamente 3 trastes desde el traste ${rt.majorFret} en la 6ª cuerda.`,
    explanation: `${rt.majorFret} − 3 = traste ${rt.targetFret} (${rt.targetLabel} menor).`
  }

  return [q1, q2, q3, q4]
}

export function generateBlock11Quiz() {
  const q1 = {
    id: 'b11-q1',
    type: 'choice',
    prompt: '¿Cuál es la fórmula de intervalos de la Escala Pentatónica Menor (5 notas)?',
    options: shuffle([
      '1 – 3b – 4 – 5 – 7b',
      '1 – 2 – 3 – 5 – 6',
      '1 – 2 – 3b – 4 – 5 – 6b – 7b',
      '1 – 3 – 4 – 5 – 7'
    ]),
    correctAnswer: '1 – 3b – 4 – 5 – 7b',
    explanation: 'La Pentatónica Menor elimina el 2º y el 6º grado de la Escala Menor Natural, dejando 1–3b–4–5–7b.'
  }

  const intruderCases = [
    { key: 'La menor (Am)', scale: Scale.get('A minor pentatonic').notes, intruder: 'F', intruderLabel: 'Fa (F)' },
    { key: 'Mi menor (Em)', scale: Scale.get('E minor pentatonic').notes, intruder: 'C', intruderLabel: 'Do (C)' },
    { key: 'Sol menor (Gm)', scale: Scale.get('G minor pentatonic').notes, intruder: 'Eb', intruderLabel: 'Mib (Eb)' }
  ]
  const ic = intruderCases[Math.floor(Math.random() * intruderCases.length)]
  const validLabels = ic.scale.map(formatBilingualNote)
  const q2 = {
    id: 'b11-q2',
    type: 'choice',
    prompt: `¿Qué nota NO pertenece a la Pentatónica Menor de ${ic.key}?`,
    options: shuffle([ic.intruderLabel, ...shuffle(validLabels).slice(0, 3)]),
    correctAnswer: ic.intruderLabel,
    explanation: `La Pentatónica Menor de ${ic.key} tiene ${validLabels.join(' · ')}. ${ic.intruderLabel} es el 6º grado omitido.`
  }

  const box1Am = [
    { stringNumber: 6, fret: 5, label: 'La' },
    { stringNumber: 6, fret: 8, label: 'Do' },
    { stringNumber: 5, fret: 5, label: 'Re' },
    { stringNumber: 5, fret: 7, label: 'Mi' },
    { stringNumber: 4, fret: 5, label: 'Sol' },
    { stringNumber: 4, fret: 7, label: 'La' },
    { stringNumber: 3, fret: 5, label: 'Do' },
    { stringNumber: 3, fret: 7, label: 'Re' },
    { stringNumber: 2, fret: 5, label: 'Mi' },
    { stringNumber: 2, fret: 8, label: 'Sol' },
    { stringNumber: 1, fret: 5, label: 'La' },
    { stringNumber: 1, fret: 8, label: 'Do' }
  ]
  const missingCandidates = [1, 5, 9, 10]
  const missingIdx = missingCandidates[Math.floor(Math.random() * missingCandidates.length)]
  const missing = box1Am[missingIdx]
  const q3 = {
    id: 'b11-q3',
    type: 'fretboard',
    prompt: `Falta 1 nota para completar la Caja 1 de Am (trastes 5–8) en la ${missing.stringNumber}ª cuerda. Hacé clic en el traste faltante.`,
    targetStringNumber: missing.stringNumber,
    targetFret: missing.fret,
    targetLabel: missing.label,
    initialHighlights: box1Am
      .filter((_, idx) => idx !== missingIdx)
      .map(p => ({ ...p, variant: p.label === 'La' ? 'primary' : 'secondary' })),
    hint: 'En Caja 1 cada cuerda lleva 2 notas: 6ª/2ª/1ª abren 3 trastes (5–8) y 5ª/4ª/3ª abren 2 trastes (5–7).',
    explanation: `La nota faltante en la ${missing.stringNumber}ª cuerda es ${missing.label} en el traste ${missing.fret}.`
  }

  const shiftCases = [
    { key: 'Sol menor (Gm)', fret: 'Traste 3' },
    { key: 'Si menor (Bm)', fret: 'Traste 7' },
    { key: 'Do menor (Cm)', fret: 'Traste 8' }
  ]
  const sc = shiftCases[Math.floor(Math.random() * shiftCases.length)]
  const q4 = {
    id: 'b11-q4',
    type: 'choice',
    prompt: `Si la Caja 1 de Am empieza en el traste 5 de la 6ª cuerda, ¿en qué traste empieza la Caja 1 de ${sc.key}?`,
    options: pickUniqueOptions(sc.fret, ['Traste 1', 'Traste 3', 'Traste 5', 'Traste 7', 'Traste 8']),
    correctAnswer: sc.fret,
    explanation: `La Caja 1 siempre se ancla en la nota raíz de la 6ª cuerda: ${sc.key} arranca en ${sc.fret}.`
  }

  return [q1, q2, q3, q4]
}

export function generateBlock12Quiz() {
  const keys = ['C', 'G', 'D', 'A', 'F']
  const pickedKey = keys[Math.floor(Math.random() * keys.length)]
  const keyData = Key.majorKey(pickedKey)
  const degreeOpts = [
    { idx: 1, roman: 'ii' },
    { idx: 3, roman: 'IV' },
    { idx: 4, roman: 'V' },
    { idx: 5, roman: 'vi' }
  ]
  const deg = degreeOpts[Math.floor(Math.random() * degreeOpts.length)]
  const q1Answer = keyData.triads[deg.idx]
  const q1 = {
    id: 'b12-q1',
    type: 'choice',
    prompt: `En el Campo Armónico de ${toSpanishNote(pickedKey)} Mayor (${pickedKey}), ¿qué acorde corresponde al grado ${deg.roman}?`,
    options: pickUniqueOptions(q1Answer, keyData.triads.slice(0, 6)),
    correctAnswer: q1Answer,
    explanation: `En ${toSpanishNote(pickedKey)} Mayor, el campo es ${keyData.triads.slice(0, 6).join(' – ')} → grado ${deg.roman} = ${q1Answer}.`
  }

  const q2 = {
    id: 'b12-q2',
    type: 'choice',
    prompt: '¿Qué grado armónico cumple la función de Dominante (máxima tensión que pide volver al acorde I)?',
    options: shuffle([
      'Grado V (Dominante)',
      'Grado I (Tónica)',
      'Grado IV (Subdominante)',
      'Grado vi (Relativa menor)'
    ]),
    correctAnswer: 'Grado V (Dominante)',
    explanation: 'El grado V (Dominante) genera tensión armónica natural que resuelve con fuerza hacia el grado I (Tónica).'
  }

  const progCases = [
    { desc: 'G – D – Em – C (en Sol Mayor)', answer: 'I – V – vi – IV' },
    { desc: 'C – Am – F – G (en Do Mayor)', answer: 'I – vi – IV – V' },
    { desc: 'A – D – E (en La Mayor)', answer: 'I – IV – V' },
    { desc: 'Dm7 – G7 – Cmaj7 (en Do Mayor)', answer: 'ii – V – I' }
  ]
  const pc = progCases[Math.floor(Math.random() * progCases.length)]
  const q3 = {
    id: 'b12-q3',
    type: 'choice',
    prompt: `¿Qué progresión en números romanos representa ${pc.desc}?`,
    options: pickUniqueOptions(pc.answer, progCases.map(p => p.answer)),
    correctAnswer: pc.answer,
    explanation: `${pc.desc} corresponde a la progresión universal ${pc.answer}.`
  }

  const resolves = Math.random() > 0.5
  const cField = Key.majorKey('C').triads
  const cadenceIndices = resolves ? [0, 3, 4, 0] : [0, 3, 4]
  const cadenceAudio = cadenceIndices.map(i => buildChordVoicingNotes(Chord.get(cField[i]).notes, 3))
  const q4Answer = resolves
    ? 'Resuelve en reposo (Tónica I)'
    : 'Queda abierta en tensión (Dominante V)'
  const q4 = {
    id: 'b12-q4',
    type: 'choice',
    prompt: 'Escuchá esta progresión de acordes. ¿Cómo termina la frase?',
    audioLabel: '🔊 Escuchar progresión',
    playAudio: () => playProgression(cadenceAudio, 92, 2),
    options: shuffle([
      'Resuelve en reposo (Tónica I)',
      'Queda abierta en tensión (Dominante V)'
    ]),
    correctAnswer: q4Answer,
    explanation: resolves
      ? 'Sonó C → F → G → C (I–IV–V–I), cerrando en reposo sobre la Tónica.'
      : 'Sonó C → F → G (I–IV–V) y se detuvo en el Dominante G pidiendo resolver a C.'
  }

  return [q1, q2, q3, q4]
}

export function generateBlockExtraQuiz() {
  const tabTargets = [
    { stringNumber: 2, fret: 3, label: 'Re' },
    { stringNumber: 5, fret: 5, label: 'Re' },
    { stringNumber: 3, fret: 2, label: 'La' },
    { stringNumber: 6, fret: 3, label: 'Sol' }
  ]
  const tt = tabTargets[Math.floor(Math.random() * tabTargets.length)]
  const q1 = {
    id: 'b-extra-q1',
    type: 'fretboard',
    maxFret: 9,
    prompt: 'Leé este fragmento de TAB y hacé clic exactamente en la cuerda y traste que indica en el diapasón.',
    visualSnippet: { type: 'tab', stringNumber: tt.stringNumber, fret: tt.fret },
    targetStringNumber: tt.stringNumber,
    targetFret: tt.fret,
    targetLabel: tt.label,
    hint: 'Recordá que en una tablatura la línea superior es la 1ª cuerda (e aguda) y la inferior es la 6ª (E grave).',
    explanation: `El número ${tt.fret} está sobre la ${tt.stringNumber}ª cuerda → traste ${tt.fret} (${tt.label}).`
  }

  const techQuestions = [
    {
      symbol: '5h7',
      type: 'hammer',
      answer: 'Hammer-on: martillar del traste 5 al 7 sin volver a pulsar',
      noteA: 'C4',
      noteB: 'D4'
    },
    {
      symbol: '7p5',
      type: 'pull',
      answer: 'Pull-off: tirar del traste 7 al 5 para bajar la nota ligado',
      noteA: 'D4',
      noteB: 'C4'
    },
    {
      symbol: '5/7',
      type: 'slide',
      answer: 'Slide: deslizar el dedo del traste 5 al 7 manteniendo presión',
      noteA: 'C4',
      noteB: 'D4'
    },
    {
      symbol: '7b9',
      type: 'bend',
      answer: 'Bend: estirar la cuerda en el traste 7 hasta la altura del 9',
      noteA: 'D4',
      noteB: 'E4'
    }
  ]
  const tq = techQuestions[Math.floor(Math.random() * techQuestions.length)]
  const q2 = {
    id: 'b-extra-q2',
    type: 'choice',
    prompt: `En una tablatura aparece "${tq.symbol}". ¿Qué técnica indica?`,
    audioLabel: '🔊 Escuchar técnica',
    playAudio: () => playGuitarTechnique(tq.type, tq.noteA, tq.noteB),
    options: shuffle(techQuestions.map(t => t.answer)),
    correctAnswer: tq.answer,
    explanation: `El símbolo "${tq.symbol}" indica ${tq.answer.toLowerCase()}.`
  }

  const q3 = {
    id: 'b-extra-q3',
    type: 'choice',
    prompt: 'En una tablatura de guitarra, ¿qué cuerda representa la línea de más ARRIBA y qué significa el número "0"?',
    options: shuffle([
      'La 1ª cuerda (mi aguda) y "0" significa tocar la cuerda al aire',
      'La 6ª cuerda (MI grave) y "0" significa cuerda muda (no tocar)',
      'La 1ª cuerda (mi aguda) y "0" significa apoyar la cejilla',
      'La 3ª cuerda (SOL) y "0" significa silencio'
    ]),
    correctAnswer: 'La 1ª cuerda (mi aguda) y "0" significa tocar la cuerda al aire',
    explanation: 'La tablatura refleja las cuerdas vistas desde arriba: arriba la 1ª (e) y abajo la 6ª (E); "0" es al aire y "x" es muda.'
  }

  const staffTargets = [
    { noteId: 'G', answer: 'Sol (G) — 2ª línea' },
    { noteId: 'E', answer: 'Mi (E) — 1ª línea' },
    { noteId: 'B', answer: 'Si (B) — 3ª línea' },
    { noteId: 'A', answer: 'La (A) — 2º espacio' },
    { noteId: 'C2', answer: 'Do (C) — 3º espacio' },
    { noteId: 'E2', answer: 'Mi (E) — 4º espacio' }
  ]
  const st = staffTargets[Math.floor(Math.random() * staffTargets.length)]
  const q4 = {
    id: 'b-extra-q4',
    type: 'choice',
    prompt: 'Observá esta nota en el pentagrama en Clave de Sol. ¿Qué nota es?',
    visualSnippet: { type: 'staff', noteId: st.noteId },
    options: pickUniqueOptions(st.answer, staffTargets.map(s => s.answer)),
    correctAnswer: st.answer,
    explanation: `Líneas de abajo hacia arriba: Mi–Sol–Si–Re–Fa. Espacios: Fa–La–Do–Mi. Esta nota es ${st.answer}.`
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
    available: true,
    steps: [
      {
        id: 'b7-l1',
        type: 'lesson',
        title: 'Fórmula de la Tríada (1–3–5) vs Power Chord',
        widget: 'triad-builder',
        keyIdea: 'Un acorde se forma apilando 3 o más notas. La tríada es el bloque esencial de la armonía: Raíz (1) + Tercera (3) + Quinta Justa (5J). El Power Chord (1 + 5J) omite la 3ª y es neutro; al sumar 3M o 3m el acorde define su emoción.',
        bullets: [
          'Tríada Mayor (1 – 3M – 5J): Raíz + 4 semitonos + 3 semitonos adicionales (ej. C = Do – Mi – Sol). Brillante y abierta.',
          'Tríada Menor (1 – 3m – 5J): Raíz + 3 semitonos + 4 semitonos adicionales (ej. Cm = Do – Mib – Sol). Melancólica e introspectiva.',
          'Power Chord (1 – 5J): solo 2 notas distintas (Raíz + Quinta). Sin 3ª, funciona con distorsión en contextos mayores o menores.',
          'Aunque un acorde abierto suene en 5 o 6 cuerdas, solo repite esas mismas 3 notas en distintas octavas.'
        ],
        guitarChallenge: 'Tocá E5 (6ª al aire + 5ª traste 2 + 4ª traste 2), sumá la 3ª cuerda al aire (Sol = 3m → Em) y luego pisá la 3ª en traste 1 (Sol# = 3M → E). Sentí cómo 1 sola nota define el acorde.'
      },
      {
        id: 'b7-l2',
        type: 'lesson',
        title: 'Cambiar de Mayor a Menor en 1 Dedo',
        widget: 'major-minor-morph',
        keyIdea: 'La única diferencia entre una tríada Mayor y una Menor es exactamente 1 semitono (1 traste) en la Tercera. En los acordes abiertos clásicos (E↔Em, A↔Am, D↔Dm) alternás entre alegre y triste moviendo un solo dedo.',
        bullets: [
          'E → Em: en la 3ª cuerda (SOL), bajás de traste 1 (Sol#, 3M) a cuerda al aire (Sol, 3m).',
          'A → Am: en la 2ª cuerda (SI), bajás de traste 2 (Do#, 3M) a traste 1 (Do, 3m).',
          'D → Dm: en la 1ª cuerda (mi), bajás de traste 2 (Fa#, 3M) a traste 1 (Fa, 3m).',
          'Saber qué dedo pisa la Tercera te permite transformar acordes al vuelo sin memorizar diagramas aislados.'
        ],
        guitarChallenge: 'Alterná 4 veces A → Am, luego E → Em y luego D → Dm mirando exclusivamente el dedo de la Tercera bajando 1 traste.'
      },
      {
        id: 'b7-quiz',
        type: 'quiz',
        title: 'Desafío de Tríadas',
        generateQuestions: generateBlock7Quiz
      }
    ]
  },
  {
    id: 'b8',
    courseId: 'course-2',
    number: 4,
    title: 'Acordes con Séptima y Cejillas',
    subtitle: 'Color de maj7, 7 y m7 + cómo mover formas por todo el mástil',
    minutes: 15,
    prerequisites: ['b6', 'b7'],
    available: true,
    steps: [
      {
        id: 'b8-l1',
        type: 'lesson',
        title: 'Los 3 Colores con Séptima (maj7, 7, m7)',
        widget: 'seventh-chords-lab',
        keyIdea: 'Al agregar una cuarta nota a la tríada —la Séptima (7M o 7m)— creás un acorde con séptima. Con solo 3 fórmulas cubrís casi todo el pop, blues, rock, bossa nova y jazz.',
        bullets: [
          'Mayor 7 (maj7 = 1 – 3M – 5J – 7M): tríada mayor + 7ª mayor. Color cálido, soñador y cinematográfico (Cmaj7, Fmaj7).',
          'Dominante (7 = 1 – 3M – 5J – 7m): tríada mayor + 7ª menor. Tensión bluesera que pide resolver al acorde de reposo (G7 → C, E7 → A).',
          'Menor 7 (m7 = 1 – 3m – 5J – 7m): tríada menor + 7ª menor. Color suave y moderno, ideal para soul, funk y pop (Am7, Em7, Dm7).',
          'Atajo guitarrístico: Cmaj7, Am7, E7, Em7 y A7 nacen levantando un solo dedo de los acordes abiertos.'
        ],
        guitarChallenge: 'Tocá C y levantá el índice (Cmaj7). Luego tocá Am y levantá el anular (Am7). Por último tocá E y levantá el anular (E7).'
      },
      {
        id: 'b8-l2',
        type: 'lesson',
        title: 'Cejillas Móviles (Tu Índice como Cejuela)',
        widget: 'barre-mover',
        keyIdea: 'En un acorde abierto (E, Em, A, Am), la cejuela (traste 0) pisa las cuerdas al aire. Al cruzar el índice como cejilla, llevás la cejuela por todo el mástil y multiplicás 4 formas simples en 48 acordes.',
        bullets: [
          'Familia de 6ª cuerda (formas E y Em): cejilla en traste 1 = F / Fm; traste 3 = G / Gm; traste 5 = A / Am.',
          'Familia de 5ª cuerda (formas A y Am): cejilla en traste 2 = B / Bm; traste 3 = C / Cm; traste 5 = D / Dm (6ª muda X).',
          'Todo conecta: las notas de 6ª y 5ª cuerda (Curso 1) + la regla SOL → SI (Módulo 2) te ubican cualquier cejilla al instante.',
          'Ergonomía: usá el borde lateral del índice justo detrás de la barra del traste y apoyá el pulgar detrás del centro del mástil.'
        ],
        guitarChallenge: 'Armá un E abierto usando dedos 2, 3 y 4 (índice libre). Deslizalo al traste 3 con cejilla para tocar G (menos tensión) y luego probá F en traste 1.'
      },
      {
        id: 'b8-quiz',
        type: 'quiz',
        title: 'Desafío de Séptimas y Cejillas',
        generateQuestions: generateBlock8Quiz
      }
    ]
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
    available: true,
    steps: [
      {
        id: 'b9-l1',
        type: 'lesson',
        title: 'La Fórmula Madre (T–T–S–T–T–T–S)',
        widget: 'major-scale-formula',
        keyIdea: 'La Escala Mayor es la regla de referencia de la música occidental. Sin importar en qué nota empieces, siempre respeta la misma escalera: Tono – Tono – Semitono – Tono – Tono – Tono – Semitono (2–2–1–2–2–2–1 trastes).',
        bullets: [
          'En Do Mayor (C): Do – Re – Mi – Fa – Sol – La – Si – Do. No lleva # ni b porque Mi–Fa y Si–Do caen justo en 3→4 y 7→8.',
          'Los 7 sonidos se numeran como grados (1 a 7). El grado 1 es la tónica y el semitono 7→8 (sensible) empuja hacia casa.',
          'En una sola cuerda, aplicar +2, +2, +1, +2, +2, +2, +1 trastes te lleva exactamente 12 trastes arriba (1 octava).'
        ],
        guitarChallenge: 'Tocá La Mayor en una sola cuerda (5ª LA) siguiendo 2–2–1–2–2–2–1: trastes 0 – 2 – 4 – 5 – 7 – 9 – 11 – 12.'
      },
      {
        id: 'b9-l2',
        type: 'lesson',
        title: 'Por Qué Nacen los Sostenidos (#) y Bemoles (b)',
        widget: 'key-signature-explorer',
        keyIdea: 'Los sostenidos y bemoles no son caprichos: son ajustes obligatorios para conservar T–T–S–T–T–T–S al cambiar de tónica, usando exactamente una vez cada nombre de nota (Do, Re, Mi, Fa, Sol, La, Si).',
        bullets: [
          'Sol Mayor (G): entre Mi (6º) y Fa (7º) solo hay 1 semitono, pero la fórmula pide 1 Tono → subimos Fa a Fa# (1#).',
          'Fa Mayor (F): entre La (3º) y Si (4º) hay 1 Tono, pero la fórmula pide 1 Semitono → bajamos Si a Sib (1b, nunca La#).',
          'Tonalidades más usadas en guitarra: C (0), G (Fa#), D (Fa#, Do#), A (Fa#, Do#, Sol#), E (4#) y F (Sib).'
        ],
        guitarChallenge: 'Tocá Sol Mayor desde 6ª traste 3 (3–5 en 6ª, 2–3–5 en 5ª, 2–4–5 en 4ª). Luego reemplazá traste 4 de 4ª cuerda (Fa#) por traste 3 (Fa natural) y compará cómo suena.'
      },
      {
        id: 'b9-quiz',
        type: 'quiz',
        title: 'Desafío de la Escala Mayor',
        generateQuestions: generateBlock9Quiz
      }
    ]
  },
  {
    id: 'b10',
    courseId: 'course-3',
    number: 2,
    title: 'Escala Menor y Relativa Menor',
    subtitle: 'Escala Menor Natural y el atajo Do Mayor ↔ La menor',
    minutes: 12,
    prerequisites: ['b9'],
    available: true,
    steps: [
      {
        id: 'b10-l1',
        type: 'lesson',
        title: 'Escala Menor Natural (T–S–T–T–S–T–T)',
        widget: 'minor-scale-compare',
        keyIdea: 'La Escala Menor Natural reorganiza las distancias en T – S – T – T – S – T – T. Comparada con la Escala Mayor sobre la misma tónica (escalas paralelas), baja medio tono los grados 3 (3b), 6 (6b) y 7 (7b).',
        bullets: [
          'Los semitonos caen ahora entre los grados 2→3 y 5→6.',
          'La menor natural (Am): La – Si – Do – Re – Mi – Fa – Sol – La (sin alteraciones).',
          'Paralelas (C vs Cm): Do Mayor tiene Mi, La, Si; Do menor tiene Mib (3b), Lab (6b) y Sib (7b).'
        ],
        guitarChallenge: 'Tocá Mi menor natural en la 6ª cuerda siguiendo T–S–T–T–S–T–T: trastes 0 – 2 – 3 – 5 – 7 – 8 – 10 – 12.'
      },
      {
        id: 'b10-l2',
        type: 'lesson',
        title: 'El Atajo de la Relativa Menor (Do Mayor ↔ La menor)',
        widget: 'relative-minor-wheel',
        keyIdea: 'Toda Escala Mayor comparte exactamente las mismas 7 notas con su Relativa Menor, que empieza en el 6º grado (3 trastes hacia atrás). Solo cambia qué nota actúa como hogar.',
        bullets: [
          'Do Mayor y La menor usan idénticas notas (Do, Re, Mi, Fa, Sol, La, Si); cambia el acorde y la tónica donde descansa la música.',
          'Atajo físico en guitarra: desde cualquier tónica Mayor en 6ª o 5ª cuerda, retrocedé 3 trastes → encontraste su Relativa Menor.',
          'Parejas imprescindibles: C ↔ Am, G ↔ Em, D ↔ Bm, A ↔ F#m y F ↔ Dm.'
        ],
        guitarChallenge: 'En 6ª cuerda, tocá Sol (traste 3) → bajá 3 trastes a Mi (0); luego Do (traste 8) → bajá 3 trastes a La (5). Repetilo en 5ª cuerda (Do 3 → La 0).'
      },
      {
        id: 'b10-quiz',
        type: 'quiz',
        title: 'Desafío de Escala Menor y Relativa',
        generateQuestions: generateBlock10Quiz
      }
    ]
  },
  {
    id: 'b11',
    courseId: 'course-3',
    number: 3,
    title: 'Pentatónica Menor y sus Cajas',
    subtitle: 'Las 5 notas mágicas del Rock/Blues y puente al Gimnasio',
    minutes: 15,
    prerequisites: ['b2', 'b10'],
    available: true,
    steps: [
      {
        id: 'b11-l1',
        type: 'lesson',
        title: 'Las 5 Notas Mágicas y la Caja 1',
        widget: 'pentatonic-box1',
        keyIdea: 'La Pentatónica Menor toma la Escala Menor Natural y quita los dos grados que generan semitonos tensos (2º y 6º). Las 5 notas restantes (1 – 3b – 4 – 5 – 7b) son el lenguaje universal de los solos de rock, blues y pop.',
        bullets: [
          'En La menor (Am): La – Do – Re – Mi – Sol. En guitarra cada cuerda lleva exactamente 2 notas.',
          'Caja 1 en Am (trastes 5–8): 6ª 5–8 · 5ª 5–7 · 4ª 5–7 · 3ª 5–7 · 2ª 5–8 · 1ª 5–8.',
          'Las 3 raíces de la Caja 1 (6ª traste 5, 4ª traste 7 y 1ª traste 5) son tus puntos seguros de aterrizaje.',
          '100% móvil: traste 0/12 = Em · traste 3 = Gm · traste 5 = Am · traste 7 = Bm.'
        ],
        guitarChallenge: 'Tocá la Caja 1 de Am (traste 5) de 6ª a 1ª con púa alternada e improvisá una frase corta usando solo 4ª y 3ª cuerda (trastes 5 y 7) terminando en La (4ª traste 7).'
      },
      {
        id: 'b11-l2',
        type: 'lesson',
        title: 'Las 5 Cajas Conectadas y Puente al Gimnasio',
        widget: 'pentatonic-boxes-map',
        keyIdea: 'Como la pentatónica tiene 5 notas, el mástil se divide en 5 Cajas encadenadas: el borde derecho de una caja coincide exactamente con el borde izquierdo de la siguiente.',
        bullets: [
          'Mapa en Em (trastes 0–12): Caja 1 (0–3), Caja 2 (2–5), Caja 3 (4–8), Caja 4 (7–10) y Caja 5 (9–12).',
          'Mapa en Am (trastes 0–15): Caja 1 (5–8), Caja 2 (7–10), Caja 3 (9–13), Caja 4 (12–15) y Caja 5 (2–5).',
          'Blue Note (b5): agregar 1 traste entre 4º y 5º grado (Sib en Em, Mib en Am) crea la Escala de Blues.',
          'Practicá saltos entre cajas con metrónomo usando el acceso directo al Gimnasio debajo del diapasón.'
        ],
        guitarChallenge: 'En Em, tocá Caja 1 (0–3) y conectala con Caja 2 (2–5) deslizando en la 3ª cuerda del traste 2 al 4. Después probá Cajas Pentatónicas en el Gimnasio a 60 BPM.'
      },
      {
        id: 'b11-quiz',
        type: 'quiz',
        title: 'Desafío de Pentatónica Menor',
        generateQuestions: generateBlock11Quiz
      }
    ]
  },
  {
    id: 'b12',
    courseId: 'course-3',
    number: 4,
    title: 'Armonía Funcional y Progresiones',
    subtitle: 'Campo armónico (I–vi–IV–V) y cómo analizar temas de tu Biblioteca',
    minutes: 15,
    prerequisites: ['b7', 'b9'],
    available: true,
    steps: [
      {
        id: 'b12-l1',
        type: 'lesson',
        title: 'El Campo Armónico y los Números Romanos',
        widget: 'diatonic-field',
        keyIdea: 'Si armás una tríada sobre cada grado de la Escala Mayor usando solo sus 7 notas, siempre surge el mismo mapa: I – ii – iii – IV – V – vi – vii°. Esa familia de acordes es el Campo Armónico de una tonalidad.',
        bullets: [
          'Mayúsculas = Mayores (I, IV, V) · Minúsculas = menores (ii, iii, vi) · ° = disminuido (vii°).',
          'En Do Mayor: C (I) · Dm (ii) · Em (iii) · F (IV) · G (V) · Am (vi) · B° (vii°).',
          '3 funciones emocionales: Tónica (I, vi, iii = reposo), Subdominante (IV, ii = movimiento) y Dominante (V, vii° = tensión hacia el I).'
        ],
        guitarChallenge: 'En Sol Mayor (G), tocá G (I) → C (IV) → D (V) y frená en D. Escuchá cómo el oído pide volver a G.'
      },
      {
        id: 'b12-l2',
        type: 'lesson',
        title: 'Progresiones Universales y Análisis de Canciones',
        widget: 'progression-player',
        keyIdea: 'Leer acordes en números romanos te permite transportar cualquier canción a otra tonalidad y reconocer al instante el esqueleto armónico de los temas de tu Biblioteca.',
        bullets: [
          'I – V – vi – IV (Pop/Rock moderno): C–G–Am–F o G–D–Em–C.',
          'I – vi – IV – V (Balada clásica): C–Am–F–G o G–Em–C–D.',
          'I – IV – V (Rock clásico / Blues): A–D–E, G–C–D, C–F–G.',
          'ii – V – I (Jazz / Pop sofisticado): Dm7–G7–Cmaj7.'
        ],
        guitarChallenge: 'Tocá I – V – vi – IV en Do (C–G–Am–F) y enseguida en Sol (G–D–Em–C) comprobando cómo mantiene la misma emoción en otra altura.'
      },
      {
        id: 'b12-quiz',
        type: 'quiz',
        title: 'Desafío de Armonía Funcional',
        generateQuestions: generateBlock12Quiz
      }
    ]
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
    available: true,
    steps: [
      {
        id: 'b-extra-l1',
        type: 'lesson',
        title: 'Tablaturas (TAB) y Símbolos Técnicos',
        widget: 'tab-reader',
        keyIdea: 'Una tablatura representa las 6 cuerdas vistas desde arriba cuando sostenés tu guitarra: la línea superior es la 1ª cuerda aguda (mi / e) y la inferior es la 6ª grave (MI / E). Los números indican el traste (0 = al aire).',
        bullets: [
          'Horizontal (izquierda → derecha): melodía/riff nota por nota. Vertical (apilados): acordes que suenan juntos.',
          'h (Hammer-on): martillar un traste más agudo sin volver a usar púa (5h7). p (Pull-off): tirar para bajar ligado (7p5).',
          '/ y \\ (Slide): deslizar manteniendo presión (5/7). b (Bend): estirar la cuerda. x: cuerda muteada percusiva.'
        ],
        guitarChallenge: 'Tocá en la 3ª cuerda (SOL) la secuencia 0 — 2h4 — 4p2 — 0 buscando que el hammer-on y el pull-off suenen parejos.'
      },
      {
        id: 'b-extra-l2',
        type: 'lesson',
        title: 'Nociones Clave de Pentagrama (Clave de Sol)',
        widget: 'staff-explorer',
        keyIdea: 'El pentagrama (5 líneas y 4 espacios) indica altura exacta y ritmo en el idioma universal de la música. La guitarra se escribe en Clave de Sol (sonando una octava más grave de lo escrito).',
        bullets: [
          'Clave de Sol: su espiral marca la 2ª línea desde abajo = Sol (G).',
          '5 líneas (de abajo hacia arriba): Mi – Sol – Si – Re – Fa.',
          '4 espacios (de abajo hacia arriba): Fa – La – Do – Mi (regla mnemotécnica F–A–C–E).',
          '1ª posición (trastes 0–3): de Do (1ª línea adicional inferior) a Fa (5ª línea) cubrís de 5ª traste 3 a 1ª traste 1.'
        ],
        guitarChallenge: 'Identificá y tocá las 3 cuerdas al aire del pentagrama: Sol (2ª línea → 3ª al aire), Si (3ª línea → 2ª al aire) y Mi (4º espacio → 1ª al aire).'
      },
      {
        id: 'b-extra-quiz',
        type: 'quiz',
        title: 'Desafío de Tablaturas y Pentagrama',
        generateQuestions: generateBlockExtraQuiz
      }
    ]
  }
]
