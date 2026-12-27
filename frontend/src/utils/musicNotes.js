import { Note } from '@tonaljs/tonal'

const BASE_EN_TO_ES = {
  C: 'Do',
  D: 'Re',
  E: 'Mi',
  F: 'Fa',
  G: 'Sol',
  A: 'La',
  B: 'Si'
}

export const EN_TO_ES = {
  'C': 'Do', 'C#': 'Do#', 'Db': 'Reb',
  'D': 'Re', 'D#': 'Re#', 'Eb': 'Mib',
  'E': 'Mi', 'Fb': 'Fab', 'E#': 'Mi#',
  'F': 'Fa', 'F#': 'Fa#', 'Gb': 'Solb',
  'G': 'Sol', 'G#': 'Sol#', 'Ab': 'Lab',
  'A': 'La', 'A#': 'La#', 'Bb': 'Sib',
  'B': 'Si', 'Cb': 'Dob', 'B#': 'Si#'
}

export const CHROMATIC_NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']

// Tonalidades prácticas que evitan dobles alteraciones innecesarias
export const PRACTICAL_KEYS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']

// Orden visual de diapasón horizontal / tablatura: arriba 1ª cuerda (aguda) -> abajo 6ª cuerda (grave)
export const GUITAR_STRINGS = [
  { number: 1, label: '1ª mi', short: 'mi', openNote: 'E4', thickness: 1.4 },
  { number: 2, label: '2ª SI', short: 'SI', openNote: 'B3', thickness: 1.8 },
  { number: 3, label: '3ª SOL', short: 'SOL', openNote: 'G3', thickness: 2.2 },
  { number: 4, label: '4ª RE', short: 'RE', openNote: 'D3', thickness: 2.7 },
  { number: 5, label: '5ª LA', short: 'LA', openNote: 'A2', thickness: 3.2 },
  { number: 6, label: '6ª MI', short: 'MI', openNote: 'E2', thickness: 3.8 }
]

export function toSpanishNote(noteName) {
  if (!noteName) return ''
  const raw = Note.pitchClass(noteName) || String(noteName).trim()
  if (EN_TO_ES[raw]) return EN_TO_ES[raw]

  const match = raw.match(/^([A-Ga-g])(#{1,2}|b{1,2})?$/)
  if (match) {
    const base = BASE_EN_TO_ES[match[1].toUpperCase()]
    const acc = match[2] || ''
    if (base) return `${base}${acc}`
  }
  return raw
}

export function formatBilingualNote(noteName) {
  const pc = Note.pitchClass(noteName) || String(noteName).trim()
  return `${toSpanishNote(pc)} (${pc})`
}

export function getNoteAtFret(openNote, fret, preferFlats = false) {
  const baseMidi = Note.midi(openNote)
  const midi = baseMidi + fret
  const fullNote = preferFlats ? Note.fromMidi(midi) : Note.fromMidiSharps(midi)
  const pitchClass = Note.pitchClass(fullNote)
  return {
    fullNote,
    pitchClass,
    esName: toSpanishNote(pitchClass),
    chroma: Note.chroma(fullNote),
    midi
  }
}

export function samePitchClass(noteA, noteB) {
  const cA = Note.chroma(noteA)
  const cB = Note.chroma(noteB)
  return cA !== undefined && cA === cB
}

// Garantiza secuencia estrictamente ascendente en MIDI (sin saltos de octava)
export function buildAscendingScaleNotes(pitchClasses, startOctave = 3, includeOctave = true) {
  if (!Array.isArray(pitchClasses) || pitchClasses.length === 0) return []

  const result = []
  let prevMidi = null
  let currentOctave = startOctave

  for (const pc of pitchClasses) {
    let candidate = `${pc}${currentOctave}`
    let midi = Note.midi(candidate)
    if (midi === null) continue

    while (prevMidi !== null && midi <= prevMidi) {
      currentOctave += 1
      candidate = `${pc}${currentOctave}`
      midi = Note.midi(candidate)
    }

    result.push(candidate)
    prevMidi = midi
  }

  if (includeOctave && result.length > 0) {
    const firstMidi = Note.midi(result[0])
    if (firstMidi !== null) {
      const octaveNote = Note.fromMidi(firstMidi + 12)
      if (octaveNote) result.push(octaveNote)
    }
  }

  return result
}

export function buildChordVoicingNotes(pitchClasses, startOctave = 3) {
  return buildAscendingScaleNotes(pitchClasses, startOctave, false)
}
