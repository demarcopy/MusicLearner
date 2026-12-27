import { useState, useEffect } from 'react'
import { Chord } from '@tonaljs/tonal'
import Fretboard from '../Fretboard'
import ChordDiagram from '../ChordDiagram'
import {
  GUITAR_STRINGS,
  toSpanishNote,
  formatBilingualNote,
  getNoteAtFret,
  buildChordVoicingNotes
} from '../../utils/musicNotes'
import { playChord, playArpeggioAndChord, playProgression, stopPlayback } from '../../utils/audioEngine'

// ---------------- B7-L1: FÓRMULA DE TRÍADAS VS POWER CHORD ----------------
const TRIAD_ROOTS = ['C', 'D', 'E', 'G', 'A']
const TRIAD_QUALITIES = [
  { id: 'major', suffix: '', label: 'Mayor (1–3M–5J)', roles: ['1 (Raíz)', '3M (Alegre)', '5J (Estable)'], mood: 'Brillante, abierta y estable.' },
  { id: 'minor', suffix: 'm', label: 'Menor (1–3m–5J)', roles: ['1 (Raíz)', '3m (Triste)', '5J (Estable)'], mood: 'Melancólica e introspectiva.' },
  { id: '5', suffix: '5', label: 'Power Chord (1–5J)', roles: ['1 (Raíz)', '5J (Potente)'], mood: 'Neutra y contundente: sin 3ª.' }
]

export function TriadBuilderWidget() {
  const [root, setRoot] = useState('C')
  const [qualityId, setQualityId] = useState('major')
  const [activeIdx, setActiveIdx] = useState(-1)

  useEffect(() => () => stopPlayback(), [])

  const quality = TRIAD_QUALITIES.find(q => q.id === qualityId) || TRIAD_QUALITIES[0]
  const chordName = `${root}${quality.suffix}`
  const chordData = Chord.get(chordName)
  const audioNotes = buildChordVoicingNotes(chordData.notes, 3)

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-toggle-row">
          {TRIAD_ROOTS.map(r => (
            <button
              key={r}
              type="button"
              className={root === r ? 'pill-btn active' : 'pill-btn'}
              onClick={() => { stopPlayback(); setActiveIdx(-1); setRoot(r) }}
            >
              {toSpanishNote(r)} ({r})
            </button>
          ))}
        </div>
        <div className="widget-toggle-row">
          {TRIAD_QUALITIES.map(q => (
            <button
              key={q.id}
              type="button"
              className={qualityId === q.id ? 'pill-btn active' : 'pill-btn'}
              onClick={() => { stopPlayback(); setActiveIdx(-1); setQualityId(q.id) }}
            >
              {q.label}
            </button>
          ))}
          <button
            type="button"
            className="audio-action-btn"
            onClick={() => playArpeggioAndChord(audioNotes, 270, setActiveIdx)}
          >
            🔊 Arpegiar y rasguear
          </button>
          <button
            type="button"
            className="btn-quiet"
            onClick={() => playChord(audioNotes)}
          >
            🔊 Solo rasguear
          </button>
        </div>
      </div>

      <div className="theory-chord-split">
        <div className="theory-chord-meta">
          <div className="degree-badges-row">
            {chordData.notes.map((n, idx) => (
              <span
                key={`${n}-${idx}`}
                className={`degree-badge ${idx === 0 ? 'root' : ''} ${activeIdx === idx || activeIdx === chordData.notes.length ? 'lit' : ''}`}
              >
                <small>{quality.roles[idx] || ''}</small>
                <strong>{formatBilingualNote(n)}</strong>
              </span>
            ))}
          </div>
          <p className="widget-summary">
            <strong>{chordName}:</strong> {quality.mood}
          </p>
        </div>
        <ChordDiagram chordName={chordName} />
      </div>

      <Fretboard
        maxFret={12}
        highlightedNotes={chordData.notes.map((n, idx) => ({
          note: n,
          label: toSpanishNote(n),
          variant: idx === 0 ? 'primary' : 'secondary'
        }))}
      />
    </div>
  )
}

// ---------------- B7-L2: CAMBIAR DE MAYOR A MENOR EN 1 DEDO ----------------
const MORPH_PAIRS = [
  {
    id: 'E',
    label: 'E ↔ Em',
    major: {
      name: 'E',
      title: 'Mi Mayor (E)',
      audio: ['E2', 'B2', 'E3', 'G#3', 'B3', 'E4'],
      third: { stringNumber: 3, fret: 1, label: 'Sol# (3M)' },
      fixed: [
        { stringNumber: 6, fret: 0, label: 'Mi' },
        { stringNumber: 5, fret: 2, label: 'Si' },
        { stringNumber: 4, fret: 2, label: 'Mi' },
        { stringNumber: 2, fret: 0, label: 'Si' },
        { stringNumber: 1, fret: 0, label: 'Mi' }
      ],
      hint: '3ª cuerda (SOL) en traste 1 = Sol# (Tercera Mayor).'
    },
    minor: {
      name: 'Em',
      title: 'Mi menor (Em)',
      audio: ['E2', 'B2', 'E3', 'G3', 'B3', 'E4'],
      third: { stringNumber: 3, fret: 0, label: 'Sol (3m)' },
      fixed: [
        { stringNumber: 6, fret: 0, label: 'Mi' },
        { stringNumber: 5, fret: 2, label: 'Si' },
        { stringNumber: 4, fret: 2, label: 'Mi' },
        { stringNumber: 2, fret: 0, label: 'Si' },
        { stringNumber: 1, fret: 0, label: 'Mi' }
      ],
      hint: 'Levantás el índice de la 3ª cuerda → traste 0 = Sol (Tercera menor).'
    }
  },
  {
    id: 'A',
    label: 'A ↔ Am',
    major: {
      name: 'A',
      title: 'La Mayor (A)',
      audio: ['A2', 'E3', 'A3', 'C#4', 'E4'],
      third: { stringNumber: 2, fret: 2, label: 'Do# (3M)' },
      fixed: [
        { stringNumber: 5, fret: 0, label: 'La' },
        { stringNumber: 4, fret: 2, label: 'Mi' },
        { stringNumber: 3, fret: 2, label: 'La' },
        { stringNumber: 1, fret: 0, label: 'Mi' }
      ],
      hint: '2ª cuerda (SI) en traste 2 = Do# (Tercera Mayor).'
    },
    minor: {
      name: 'Am',
      title: 'La menor (Am)',
      audio: ['A2', 'E3', 'A3', 'C4', 'E4'],
      third: { stringNumber: 2, fret: 1, label: 'Do (3m)' },
      fixed: [
        { stringNumber: 5, fret: 0, label: 'La' },
        { stringNumber: 4, fret: 2, label: 'Mi' },
        { stringNumber: 3, fret: 2, label: 'La' },
        { stringNumber: 1, fret: 0, label: 'Mi' }
      ],
      hint: '2ª cuerda (SI) baja 1 traste al 1 = Do (Tercera menor).'
    }
  },
  {
    id: 'D',
    label: 'D ↔ Dm',
    major: {
      name: 'D',
      title: 'Re Mayor (D)',
      audio: ['D3', 'A3', 'D4', 'F#4'],
      third: { stringNumber: 1, fret: 2, label: 'Fa# (3M)' },
      fixed: [
        { stringNumber: 4, fret: 0, label: 'Re' },
        { stringNumber: 3, fret: 2, label: 'La' },
        { stringNumber: 2, fret: 3, label: 'Re' }
      ],
      hint: '1ª cuerda (mi) en traste 2 = Fa# (Tercera Mayor).'
    },
    minor: {
      name: 'Dm',
      title: 'Re menor (Dm)',
      audio: ['D3', 'A3', 'D4', 'F4'],
      third: { stringNumber: 1, fret: 1, label: 'Fa (3m)' },
      fixed: [
        { stringNumber: 4, fret: 0, label: 'Re' },
        { stringNumber: 3, fret: 2, label: 'La' },
        { stringNumber: 2, fret: 3, label: 'Re' }
      ],
      hint: '1ª cuerda (mi) baja 1 traste al 1 = Fa (Tercera menor).'
    }
  }
]

export function MajorMinorMorphWidget() {
  const [pairId, setPairId] = useState('A')
  const [isMinor, setIsMinor] = useState(false)

  useEffect(() => () => stopPlayback(), [])

  const pair = MORPH_PAIRS.find(p => p.id === pairId) || MORPH_PAIRS[0]
  const current = isMinor ? pair.minor : pair.major

  const handleToggle = (nextMinor) => {
    setIsMinor(nextMinor)
    playChord(nextMinor ? pair.minor.audio : pair.major.audio)
  }

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-toggle-row">
          {MORPH_PAIRS.map(p => (
            <button
              key={p.id}
              type="button"
              className={pairId === p.id ? 'pill-btn active' : 'pill-btn'}
              onClick={() => {
                setPairId(p.id)
                setIsMinor(false)
                playChord(p.major.audio)
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="widget-toggle-row">
          <button type="button" className={!isMinor ? 'pill-btn active' : 'pill-btn'} onClick={() => handleToggle(false)}>
            Mayor (3M)
          </button>
          <button type="button" className={isMinor ? 'pill-btn active' : 'pill-btn'} onClick={() => handleToggle(true)}>
            Menor (3m)
          </button>
          <button
            type="button"
            className="audio-action-btn"
            onClick={() => playProgression([pair.major.audio, pair.minor.audio], 72, 2, (idx) => {
              if (idx === 0) setIsMinor(false)
              if (idx === 1) setIsMinor(true)
            })}
          >
            🔊 Comparar Mayor → Menor
          </button>
        </div>
      </div>

      <div className="theory-chord-split">
        <div className="theory-chord-meta">
          <p className="widget-summary">
            <strong>{current.title}:</strong> {current.hint}
          </p>
          <p className="widget-inline-caption">
            En verde ves la única nota que cambia (la 3ª); las demás quedan quietas.
          </p>
        </div>
        <ChordDiagram chordName={current.name} />
      </div>

      <Fretboard
        maxFret={5}
        highlightedPositions={[
          ...current.fixed.map(pos => ({ ...pos, variant: 'secondary' })),
          { ...current.third, variant: 'primary' }
        ]}
      />
    </div>
  )
}

// ---------------- B8-L1: LOS 3 COLORES CON SÉPTIMA ----------------
const SEVENTH_ROOTS = [
  { root: 'C', resolvesTo: 'F' },
  { root: 'G', resolvesTo: 'C' },
  { root: 'A', resolvesTo: 'D' },
  { root: 'E', resolvesTo: 'A' },
  { root: 'D', resolvesTo: 'G' },
  { root: 'F', resolvesTo: 'Bb' }
]

const SEVENTH_TYPES = [
  { id: 'major', suffix: '', label: 'Tríada Mayor', formula: '1 – 3M – 5J', mood: 'Base estable de 3 notas.' },
  { id: 'maj7', suffix: 'maj7', label: 'Mayor 7 (maj7)', formula: '1 – 3M – 5J – 7M', mood: 'Cálido, soñador y cinematográfico.' },
  { id: '7', suffix: '7', label: 'Dominante (7)', formula: '1 – 3M – 5J – 7m', mood: 'Tensión bluesera que pide resolver a la tónica.' },
  { id: 'm7', suffix: 'm7', label: 'Menor 7 (m7)', formula: '1 – 3m – 5J – 7m', mood: 'Suave, moderno y aterciopelado (pop/soul/funk).' }
]

export function SeventhChordsLabWidget() {
  const [root, setRoot] = useState('C')
  const [typeId, setTypeId] = useState('maj7')
  const [activeIdx, setActiveIdx] = useState(-1)

  useEffect(() => () => stopPlayback(), [])

  const rootCfg = SEVENTH_ROOTS.find(r => r.root === root) || SEVENTH_ROOTS[0]
  const typeCfg = SEVENTH_TYPES.find(t => t.id === typeId) || SEVENTH_TYPES[1]
  const chordName = `${root}${typeCfg.suffix}`
  const chordData = Chord.get(chordName)
  const audioNotes = buildChordVoicingNotes(chordData.notes, 3)

  const handleResolution = () => {
    const targetData = Chord.get(rootCfg.resolvesTo)
    const targetNotes = buildChordVoicingNotes(targetData.notes, 3)
    playProgression([audioNotes, targetNotes], 76, 2)
  }

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-toggle-row">
          {SEVENTH_ROOTS.map(r => (
            <button
              key={r.root}
              type="button"
              className={root === r.root ? 'pill-btn active' : 'pill-btn'}
              onClick={() => { stopPlayback(); setActiveIdx(-1); setRoot(r.root) }}
            >
              {toSpanishNote(r.root)} ({r.root})
            </button>
          ))}
        </div>
        <div className="widget-toggle-row">
          {SEVENTH_TYPES.map(t => (
            <button
              key={t.id}
              type="button"
              className={typeId === t.id ? 'pill-btn active' : 'pill-btn'}
              onClick={() => { stopPlayback(); setActiveIdx(-1); setTypeId(t.id) }}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="widget-toggle-row">
          <button
            type="button"
            className="audio-action-btn"
            onClick={() => playArpeggioAndChord(audioNotes, 250, setActiveIdx)}
          >
            🔊 Arpegiar + Rasguear
          </button>
          <button type="button" className="btn-quiet" onClick={() => playChord(audioNotes)}>
            🔊 Rasguear
          </button>
          {typeId === '7' && (
            <button type="button" className="btn-quiet" onClick={handleResolution}>
              🔊 Tensión → Resolución ({chordName} → {rootCfg.resolvesTo})
            </button>
          )}
        </div>
      </div>

      <div className="theory-chord-split">
        <div className="theory-chord-meta">
          <div className="degree-badges-row">
            {chordData.notes.map((n, idx) => (
              <span
                key={`${n}-${idx}`}
                className={`degree-badge ${idx === 3 ? 'root' : ''} ${activeIdx === idx || activeIdx === chordData.notes.length ? 'lit' : ''}`}
              >
                <small>{chordData.intervals[idx] || ''}</small>
                <strong>{formatBilingualNote(n)}</strong>
              </span>
            ))}
          </div>
          <p className="widget-summary">
            <strong>{chordName}</strong> ({typeCfg.formula}): {typeCfg.mood}
          </p>
        </div>
        <ChordDiagram chordName={chordName} showFallback />
      </div>

      <Fretboard
        maxFret={12}
        highlightedNotes={chordData.notes.map((n, idx) => ({
          note: n,
          label: toSpanishNote(n),
          variant: idx === 0 || idx === 3 ? 'primary' : 'secondary'
        }))}
      />
    </div>
  )
}

// ---------------- B8-L2: CEJILLAS MÓVILES ----------------
const BARRE_FORMS = [
  { id: 'E', label: 'Forma E · Mayor (6ª)', rootString: 6, suffix: '', qualityEs: 'Mayor', baseShape: [0, 2, 2, 1, 0, 0] },
  { id: 'Em', label: 'Forma Em · Menor (6ª)', rootString: 6, suffix: 'm', qualityEs: 'menor', baseShape: [0, 2, 2, 0, 0, 0] },
  { id: 'A', label: 'Forma A · Mayor (5ª)', rootString: 5, suffix: '', qualityEs: 'Mayor', baseShape: [-1, 0, 2, 2, 2, 0] },
  { id: 'Am', label: 'Forma Am · Menor (5ª)', rootString: 5, suffix: 'm', qualityEs: 'menor', baseShape: [-1, 0, 2, 2, 1, 0] }
]
const BARRE_FRETS = [0, 1, 2, 3, 5, 7]

export function BarreMoverWidget() {
  const [formId, setFormId] = useState('E')
  const [barreFret, setBarreFret] = useState(1)

  useEffect(() => () => stopPlayback(), [])

  const form = BARRE_FORMS.find(f => f.id === formId) || BARRE_FORMS[0]
  const customShape = form.baseShape.map(f => (f === -1 ? -1 : f + barreFret))

  const rootStrObj = GUITAR_STRINGS.find(s => s.number === form.rootString)
  const rootInfo = getNoteAtFret(rootStrObj.openNote, barreFret)
  const chordSymbol = `${rootInfo.pitchClass}${form.suffix}`

  // Calcular notas reales de las 5/6 cuerdas para audio y Fretboard
  const boardPositions = []
  const audioNotes = []
  customShape.forEach((fret, idx) => {
    if (fret < 0) return
    const stringNumber = 6 - idx
    const strObj = GUITAR_STRINGS.find(s => s.number === stringNumber)
    const info = getNoteAtFret(strObj.openNote, fret)
    audioNotes.push(info.fullNote)
    boardPositions.push({
      stringNumber,
      fret,
      label: info.esName,
      variant: stringNumber === form.rootString ? 'primary' : 'secondary'
    })
  })

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-toggle-row">
          {BARRE_FORMS.map(f => (
            <button
              key={f.id}
              type="button"
              className={formId === f.id ? 'pill-btn active' : 'pill-btn'}
              onClick={() => setFormId(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="widget-toggle-row">
          <span className="widget-inline-caption">Cejilla en:</span>
          {BARRE_FRETS.map(fr => (
            <button
              key={fr}
              type="button"
              className={barreFret === fr ? 'pill-btn active' : 'pill-btn'}
              onClick={() => setBarreFret(fr)}
            >
              {fr === 0 ? 'Abierto (0)' : `Traste ${fr}`}
            </button>
          ))}
          <button type="button" className="audio-action-btn" onClick={() => playChord(audioNotes)}>
            🔊 Rasguear {chordSymbol}
          </button>
        </div>
      </div>

      <div className="theory-chord-split">
        <div className="theory-chord-meta">
          <p className="widget-summary">
            <strong>{form.label}</strong> en {barreFret === 0 ? 'posición abierta' : `traste ${barreFret}`} →{' '}
            <strong>{rootInfo.esName} {form.qualityEs} ({chordSymbol})</strong>
          </p>
          <p className="widget-inline-caption">
            Tu dedo índice actúa como cejuela en el traste {barreFret}; la {form.rootString}ª cuerda fija el nombre del acorde.
          </p>
        </div>
        <ChordDiagram
          chordName={chordSymbol}
          customShape={customShape}
          barreFret={barreFret > 0 ? barreFret : null}
        />
      </div>

      <Fretboard maxFret={10} highlightedPositions={boardPositions} />
    </div>
  )
}
