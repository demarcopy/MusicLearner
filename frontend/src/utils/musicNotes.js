import { Note } from '@tonaljs/tonal'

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
  const pc = Note.pitchClass(noteName) || noteName
  return EN_TO_ES[pc] || pc
}

export function formatBilingualNote(noteName) {
  const pc = Note.pitchClass(noteName) || noteName
  return `${toSpanishNote(pc)} (${pc})`
}

export function getNoteAtFret(openNote, fret) {
  const baseMidi = Note.midi(openNote)
  const midi = baseMidi + fret
  const fullNote = Note.fromMidiSharps(midi)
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
