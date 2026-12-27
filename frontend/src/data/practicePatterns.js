import { GUITAR_STRINGS, getNoteAtFret, samePitchClass } from '../utils/musicNotes.js'

export const SPIDER_PATTERNS = [
  { id: '1-2-3-4', label: '1-2-3-4', fingers: [1, 2, 3, 4] },
  { id: '1-3-2-4', label: '1-3-2-4', fingers: [1, 3, 2, 4] },
  { id: '1-4-3-2', label: '1-4-3-2', fingers: [1, 4, 3, 2] },
  { id: '1-2-4-3', label: '1-2-4-3', fingers: [1, 2, 4, 3] },
  { id: '4-3-2-1', label: '4-3-2-1', fingers: [4, 3, 2, 1] },
  { id: '4-2-3-1', label: '4-2-3-1', fingers: [4, 2, 3, 1] },
  { id: '2-1-3-4', label: '2-1-3-4', fingers: [2, 1, 3, 4] },
  { id: '3-1-2-4', label: '3-1-2-4', fingers: [3, 1, 2, 4] }
]

export const SPIDER_START_FRETS = [1, 5, 7]
export const SPIDER_BAR_OPTIONS = [1, 2, 4]

export const PENTATONIC_KEYS = [
  { id: 'Em', root: 'E', label: 'Mi menor (Em)', offset: 0, preferFlats: false },
  { id: 'Gm', root: 'G', label: 'Sol menor (Gm)', offset: 3, preferFlats: true },
  { id: 'Am', root: 'A', label: 'La menor (Am)', offset: 5, preferFlats: false },
  { id: 'Bm', root: 'B', label: 'Si menor (Bm)', offset: 7, preferFlats: false },
  { id: 'Dm', root: 'D', label: 'Re menor (Dm)', offset: 10, preferFlats: true }
]

// 5 cajas de 2 notas por cuerda en Em (trastes 0-12), indexadas por número de cuerda (6 -> 1)
export const PENTATONIC_BOXES = [
  {
    id: 'Caja 1',
    title: 'Caja 1 (Raíz)',
    baseFrets: { 6: [0, 3], 5: [0, 2], 4: [0, 2], 3: [0, 2], 2: [0, 3], 1: [0, 3] }
  },
  {
    id: 'Caja 2',
    title: 'Caja 2',
    baseFrets: { 6: [3, 5], 5: [2, 5], 4: [2, 5], 3: [2, 4], 2: [3, 5], 1: [3, 5] }
  },
  {
    id: 'Caja 3',
    title: 'Caja 3',
    baseFrets: { 6: [5, 7], 5: [5, 7], 4: [5, 7], 3: [4, 7], 2: [5, 8], 1: [5, 7] }
  },
  {
    id: 'Caja 4',
    title: 'Caja 4',
    baseFrets: { 6: [7, 10], 5: [7, 10], 4: [7, 9], 3: [7, 9], 2: [8, 10], 1: [7, 10] }
  },
  {
    id: 'Caja 5',
    title: 'Caja 5',
    baseFrets: { 6: [10, 12], 5: [10, 12], 4: [9, 12], 3: [9, 12], 2: [10, 12], 1: [10, 12] }
  }
]

export function buildSpiderPositions(patternId, startFret = 5, stringNumber = 6, activeStepIndex = 0) {
  const pattern = SPIDER_PATTERNS.find(p => p.id === patternId)
  if (!pattern) return null

  const stringInfo = GUITAR_STRINGS.find(s => s.number === stringNumber) || GUITAR_STRINGS[5]
  const safeStep = activeStepIndex >= 0 && activeStepIndex < pattern.fingers.length ? activeStepIndex : 0
  const activeFinger = pattern.fingers[safeStep]

  const positions = pattern.fingers.map((finger, idx) => ({
    stringNumber: stringInfo.number,
    fret: startFret + (finger - 1),
    label: String(finger),
    variant: idx === safeStep ? 'primary' : 'secondary'
  }))

  return {
    fingers: pattern.fingers,
    positions,
    stringNumber: stringInfo.number,
    stringLabel: stringInfo.label,
    activeStepIndex: safeStep,
    activeFinger,
    activeFret: startFret + (activeFinger - 1),
    rangeLabel: `Trastes ${startFret}–${startFret + 3}`,
    orderLabel: pattern.fingers.join(' → ')
  }
}

export function buildPentatonicBoxPositions(boxId, keyId = 'Em') {
  const box = PENTATONIC_BOXES.find(b => b.id === boxId)
  const keyCfg = PENTATONIC_KEYS.find(k => k.id === keyId) || PENTATONIC_KEYS[0]
  if (!box) return { positions: [], minFret: 0, maxFret: 12, boardMaxFret: 12 }

  let rawEntries = []
  for (const str of GUITAR_STRINGS) {
    const frets = box.baseFrets[str.number] || []
    for (const f of frets) {
      rawEntries.push({ str, fret: f + keyCfg.offset })
    }
  }

  let maxVal = Math.max(...rawEntries.map(e => e.fret))
  let minVal = Math.min(...rawEntries.map(e => e.fret))
  if (maxVal > 15 && minVal >= 12) {
    rawEntries = rawEntries.map(e => ({ ...e, fret: e.fret - 12 }))
    maxVal -= 12
    minVal -= 12
  }

  const positions = rawEntries.map(({ str, fret }) => {
    const noteInfo = getNoteAtFret(str.openNote, fret, keyCfg.preferFlats)
    const isRoot = samePitchClass(noteInfo.pitchClass, keyCfg.root)
    return {
      stringNumber: str.number,
      fret,
      label: noteInfo.esName,
      pitchClass: noteInfo.pitchClass,
      variant: isRoot ? 'primary' : 'secondary'
    }
  })

  return {
    positions,
    minFret: minVal,
    maxFret: maxVal,
    boardMaxFret: maxVal > 12 ? 15 : 12,
    keyLabel: keyCfg.label
  }
}
