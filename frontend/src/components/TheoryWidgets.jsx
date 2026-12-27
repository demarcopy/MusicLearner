import { useState, useEffect } from 'react'
import { Note } from '@tonaljs/tonal'
import Fretboard from './Fretboard'
import ChordDiagram from './ChordDiagram'
import { GUITAR_STRINGS, getNoteAtFret, formatBilingualNote } from '../utils/musicNotes'
import {
  playNote,
  playSequence,
  playChord,
  playHarmonicInterval,
  playBeatPattern,
  playRhythmFigure,
  playStrumPattern,
  stopPlayback
} from '../utils/audioEngine'
import {
  TriadBuilderWidget,
  MajorMinorMorphWidget,
  SeventhChordsLabWidget,
  BarreMoverWidget
} from './widgets/ChordsWidgets'
import {
  MajorScaleFormulaWidget,
  KeySignatureExplorerWidget,
  MinorScaleCompareWidget,
  RelativeMinorWheelWidget,
  PentatonicBox1Widget,
  PentatonicBoxesMapWidget,
  DiatonicFieldWidget,
  ProgressionPlayerWidget
} from './widgets/ScalesHarmonyWidgets'
import {
  TabReaderWidget,
  StaffExplorerWidget
} from './widgets/ReadingWidgets'

const CHROMATIC_CARDS = [
  { en: 'C', es: 'Do', natural: true },
  { en: 'C#', es: 'Do# / Reb', natural: false },
  { en: 'D', es: 'Re', natural: true },
  { en: 'D#', es: 'Re# / Mib', natural: false },
  { en: 'E', es: 'Mi', natural: true, halfStepAfter: true },
  { en: 'F', es: 'Fa', natural: true },
  { en: 'F#', es: 'Fa# / Solb', natural: false },
  { en: 'G', es: 'Sol', natural: true },
  { en: 'G#', es: 'Sol# / Lab', natural: false },
  { en: 'A', es: 'La', natural: true },
  { en: 'A#', es: 'La# / Sib', natural: false },
  { en: 'B', es: 'Si', natural: true, halfStepAfter: true }
]

const OCTAVE_EXAMPLES = [
  { note: 'F', label: 'Fa (F)', lowFret: 1, highFret: 3 },
  { note: 'G', label: 'Sol (G)', lowFret: 3, highFret: 5 },
  { note: 'A', label: 'La (A)', lowFret: 5, highFret: 7 },
  { note: 'B', label: 'Si (B)', lowFret: 7, highFret: 9 },
  { note: 'C', label: 'Do (C)', lowFret: 8, highFret: 10 }
]

const RHYTHM_FIGURES = [
  { id: 'whole', name: 'Redonda', beats: '4 pulsos', slots: [{ span: 8, label: 'Redonda (4 tiempos)', startSub: 0 }] },
  {
    id: 'half',
    name: 'Blanca',
    beats: '2 pulsos',
    slots: [
      { span: 4, label: 'Blanca (2)', startSub: 0 },
      { span: 4, label: 'Blanca (2)', startSub: 4 }
    ]
  },
  {
    id: 'quarter',
    name: 'Negra',
    beats: '1 pulso',
    slots: [
      { span: 2, label: 'Negra', startSub: 0 },
      { span: 2, label: 'Negra', startSub: 2 },
      { span: 2, label: 'Negra', startSub: 4 },
      { span: 2, label: 'Negra', startSub: 6 }
    ]
  },
  {
    id: 'eighth',
    name: 'Corchea',
    beats: '1/2 pulso',
    slots: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ({ span: 1, label: '♪', startSub: i }))
  }
]

const STRUM_PRESETS = [
  {
    id: 'rock',
    name: 'Rock Básico (Negras)',
    desc: 'Un golpe hacia abajo firme en cada pulso.',
    steps: ['D', '-', 'D', '-', 'D', '-', 'D', '-']
  },
  {
    id: 'pop',
    name: 'Pop / Fogón (Universal)',
    desc: 'El rasgueo más usado en guitarra acústica: saltea el tiempo 3 en el aire.',
    steps: ['D', '-', 'D', 'U', '-', 'U', 'D', 'U']
  },
  {
    id: 'reggae',
    name: 'Contratiempo / Muteo',
    desc: 'Apagás cuerdas (✕) en 1 y 3 y dejás sonar el acorde en 2 y 4.',
    steps: ['X', '-', 'D', '-', 'X', '-', 'D', '-']
  }
]

const POWER_CHORD_ITEMS = [
  { name: 'E5', rootFret: 0, fifthFret: 2, notes: ['E2', 'B2', 'E3'] },
  { name: 'F5', rootFret: 1, fifthFret: 3, notes: ['F2', 'C3', 'F3'] },
  { name: 'G5', rootFret: 3, fifthFret: 5, notes: ['G2', 'D3', 'G3'] },
  { name: 'A5', rootFret: 5, fifthFret: 7, notes: ['A2', 'E3', 'A3'] },
  { name: 'B5', rootFret: 7, fifthFret: 9, notes: ['B2', 'F#3', 'B3'] },
  { name: 'C5', rootFret: 8, fifthFret: 10, notes: ['C3', 'G3', 'C4'] }
]

function SemitoneToneWidget() {
  const [startFret, setStartFret] = useState(3)
  const [jumpType, setJumpType] = useState('tone')

  const jumpFrets = jumpType === 'semitone' ? 1 : 2
  const startInfo = getNoteAtFret('E2', startFret)
  const endInfo = getNoteAtFret('E2', startFret + jumpFrets)

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-group">
          <label>Traste inicial (6ª cuerda MI):</label>
          <select value={startFret} onChange={e => setStartFret(Number(e.target.value))}>
            <option value={0}>Traste 0 — Mi (E)</option>
            <option value={1}>Traste 1 — Fa (F)</option>
            <option value={3}>Traste 3 — Sol (G)</option>
            <option value={5}>Traste 5 — La (A)</option>
            <option value={7}>Traste 7 — Si (B)</option>
          </select>
        </div>

        <div className="widget-toggle-row">
          <button
            type="button"
            className={jumpType === 'semitone' ? 'pill-btn active' : 'pill-btn'}
            onClick={() => setJumpType('semitone')}
          >
            Semitono (+1 traste)
          </button>
          <button
            type="button"
            className={jumpType === 'tone' ? 'pill-btn active' : 'pill-btn'}
            onClick={() => setJumpType('tone')}
          >
            Tono (+2 trastes)
          </button>
          <button
            type="button"
            className="audio-action-btn"
            onClick={() => playSequence([startInfo.fullNote, endInfo.fullNote], 450)}
          >
            🔊 Escuchar salto
          </button>
        </div>
      </div>

      <p className="widget-summary">
        De <strong style={{ color: 'var(--primary-color)' }}>{formatBilingualNote(startInfo.pitchClass)}</strong> (traste {startFret}) a{' '}
        <strong>{formatBilingualNote(endInfo.pitchClass)}</strong> (traste {startFret + jumpFrets}) ={' '}
        <strong>{jumpType === 'semitone' ? '1 Semitono (1 traste)' : '1 Tono (2 trastes)'}</strong>
      </p>

      <Fretboard
        maxFret={10}
        targetStringNumber={6}
        highlightedPositions={[
          { stringNumber: 6, fret: startFret, variant: 'primary', label: startInfo.esName },
          { stringNumber: 6, fret: startFret + jumpFrets, variant: 'secondary', label: endInfo.esName }
        ]}
      />
    </div>
  )
}

function ChromaticStripWidget() {
  const [activeNote, setActiveNote] = useState(CHROMATIC_CARDS[0])

  const handleSelect = (card) => {
    setActiveNote(card)
    playNote(`${card.en}4`, 0.75)
  }

  return (
    <div className="widget-box">
      <p className="widget-summary" style={{ marginTop: 0 }}>
        Hacé clic en cualquiera de las <strong>12 notas</strong> para escucharla y ver su cifrado americano:
      </p>

      <div className="chromatic-grid">
        {CHROMATIC_CARDS.map(card => (
          <button
            key={card.en}
            type="button"
            className={`chromatic-tile ${card.natural ? 'natural' : 'accidental'} ${activeNote.en === card.en ? 'selected' : ''}`}
            onClick={() => handleSelect(card)}
          >
            <span className="tile-en">{card.en}</span>
            <span className="tile-es">{card.es.split(' ')[0]}</span>
          </button>
        ))}
      </div>

      <div className="chromatic-detail">
        <span>
          🔊 Nota activa: <strong>{activeNote.es}</strong> · Cifrado americano: <strong>{activeNote.en}</strong>
          {activeNote.halfStepAfter ? ' · ⚡ La siguiente nota natural está a solo 1 semitono (sin sostenido en medio).' : ''}
        </span>
      </div>
    </div>
  )
}

function OpenStringsWidget() {
  const [activeString, setActiveString] = useState(null)

  useEffect(() => () => stopPlayback(), [])

  const openOrderLowToHigh = [...GUITAR_STRINGS].reverse()

  const playAllOpen = () => {
    const notes = openOrderLowToHigh.map(s => s.openNote)
    playSequence(notes, 420, (idx) => {
      setActiveString(idx >= 0 ? openOrderLowToHigh[idx].number : null)
    })
  }

  return (
    <div className="widget-box">
      <div className="widget-toggle-row" style={{ marginBottom: '10px' }}>
        <button type="button" className="audio-action-btn" onClick={playAllOpen}>
          🔊 Tocar las 6 cuerdas (6ª → 1ª)
        </button>
        {openOrderLowToHigh.map(str => (
          <button
            key={str.number}
            type="button"
            className={activeString === str.number ? 'pill-btn active' : 'pill-btn'}
            onClick={() => {
              setActiveString(str.number)
              playNote(str.openNote, 1.0)
            }}
          >
            {str.label}
          </button>
        ))}
      </div>

      <Fretboard
        maxFret={12}
        targetStringNumber={activeString}
        highlightedPositions={GUITAR_STRINGS.map(s => ({
          stringNumber: s.number,
          fret: 0,
          variant: activeString === s.number ? 'primary' : 'secondary',
          label: s.short
        }))}
      />
    </div>
  )
}

function OctaveFinderWidget() {
  const [selectedIdx, setSelectedIdx] = useState(1)
  const [showAllMatches, setShowAllMatches] = useState(false)

  const example = OCTAVE_EXAMPLES[selectedIdx]
  const lowNote = getNoteAtFret('E2', example.lowFret)
  const highNote = getNoteAtFret('D3', example.highFret)

  return (
    <div className="widget-box">
      <div className="widget-toggle-row" style={{ marginBottom: '10px' }}>
        {OCTAVE_EXAMPLES.map((item, idx) => (
          <button
            key={item.note}
            type="button"
            className={selectedIdx === idx ? 'pill-btn active' : 'pill-btn'}
            onClick={() => setSelectedIdx(idx)}
          >
            {item.label}
          </button>
        ))}
        <button
          type="button"
          className="audio-action-btn"
          onClick={() => playSequence([lowNote.fullNote, highNote.fullNote], 450)}
        >
          🔊 Escuchar octava
        </button>
        <label className="inline-toggle">
          <input
            type="checkbox"
            checked={showAllMatches}
            onChange={e => setShowAllMatches(e.target.checked)}
          />
          Ver todas en el mástil
        </label>
      </div>

      <p className="widget-summary">
        Patrón de octava: <strong style={{ color: 'var(--primary-color)' }}>{example.label}</strong> en 6ª cuerda (traste {example.lowFret}) → bajás 2 cuerdas y avanzás 2 trastes →{' '}
        <strong>{example.label}</strong> en 4ª cuerda (traste {example.highFret}).
      </p>

      <Fretboard
        maxFret={12}
        highlightedNotes={showAllMatches ? [{ note: example.note, variant: 'secondary' }] : []}
        highlightedPositions={[
          { stringNumber: 6, fret: example.lowFret, variant: 'primary', label: lowNote.esName },
          { stringNumber: 4, fret: example.highFret, variant: 'primary', label: highNote.esName }
        ]}
      />
    </div>
  )
}

function BpmExplorerWidget() {
  const [bpm, setBpm] = useState(90)
  const [activeBeat, setActiveBeat] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => () => stopPlayback(), [])

  const presets = [
    { bpm: 60, label: '60 BPM · Balada' },
    { bpm: 90, label: '90 BPM · Rock medio' },
    { bpm: 120, label: '120 BPM · Pop/Rock' },
    { bpm: 140, label: '140 BPM · Punk' }
  ]

  const startDemo = (targetBpm) => {
    setBpm(targetBpm)
    setIsPlaying(true)
    playBeatPattern('4/4', targetBpm, setActiveBeat, () => setIsPlaying(false))
  }

  const handleStop = () => {
    stopPlayback()
    setActiveBeat(-1)
    setIsPlaying(false)
  }

  return (
    <div className="widget-box">
      <div className="widget-toggle-row" style={{ marginBottom: '12px' }}>
        {presets.map(p => (
          <button
            key={p.bpm}
            type="button"
            className={bpm === p.bpm ? 'pill-btn active' : 'pill-btn'}
            onClick={() => startDemo(p.bpm)}
          >
            🔊 {p.label}
          </button>
        ))}
        {isPlaying && (
          <button type="button" className="btn-quiet" onClick={handleStop}>
            ⏹ Detener
          </button>
        )}
      </div>

      <div className="beat-visualizer">
        {[0, 1, 2, 3].map(beat => (
          <div
            key={beat}
            className={`beat-circle ${beat === 0 ? 'accent' : ''} ${activeBeat === beat ? 'lit' : ''}`}
          >
            {beat + 1}
          </div>
        ))}
      </div>
      <p className="widget-summary" style={{ textAlign: 'center', marginBottom: 0 }}>
        Velocidad actual: <strong>{bpm} BPM</strong> ({(bpm / 60).toFixed(2)} pulsos por segundo)
      </p>
    </div>
  )
}

function TimeSignaturesWidget() {
  const [sig, setSig] = useState('4/4')
  const [activeBeat, setActiveBeat] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => () => stopPlayback(), [])

  const meta = {
    '4/4': {
      beats: [1, 2, 3, 4],
      accents: [0],
      medium: [],
      desc: 'Estándar del Rock y Pop: 1 golpe fuerte seguido de 3 débiles (UN-dos-tres-cuatro).'
    },
    '3/4': {
      beats: [1, 2, 3],
      accents: [0],
      medium: [],
      desc: 'Ritmo de vals o balada acústica: 1 golpe fuerte y 2 débiles (UN-dos-tres).'
    },
    '6/8': {
      beats: [1, 2, 3, 4, 5, 6],
      accents: [0],
      medium: [3],
      desc: 'Dos pulsos grandes divididos en 3: golpe fuerte en 1 y acento secundario en 4 (ej. "Nothing Else Matters").'
    }
  }

  const current = meta[sig]

  const playSig = (nextSig) => {
    setSig(nextSig)
    setIsPlaying(true)
    playBeatPattern(nextSig, 92, setActiveBeat, () => setIsPlaying(false))
  }

  const handleStop = () => {
    stopPlayback()
    setActiveBeat(-1)
    setIsPlaying(false)
  }

  return (
    <div className="widget-box">
      <div className="widget-toggle-row" style={{ marginBottom: '12px' }}>
        {['4/4', '3/4', '6/8'].map(item => (
          <button
            key={item}
            type="button"
            className={sig === item ? 'pill-btn active' : 'pill-btn'}
            onClick={() => playSig(item)}
          >
            🔊 Compás {item}
          </button>
        ))}
        {isPlaying && (
          <button type="button" className="btn-quiet" onClick={handleStop}>
            ⏹ Detener
          </button>
        )}
      </div>

      <div className="beat-visualizer">
        {current.beats.map((num, idx) => (
          <div
            key={num}
            className={`beat-circle ${current.accents.includes(idx) ? 'accent' : current.medium.includes(idx) ? 'medium' : ''} ${activeBeat === idx ? 'lit' : ''}`}
          >
            {num}
          </div>
        ))}
      </div>

      <p className="widget-summary" style={{ textAlign: 'center', marginBottom: 0 }}>
        <strong>{sig}:</strong> {current.desc}
      </p>
    </div>
  )
}

// --- NUEVOS WIDGETS FASE 2 (MÓDULOS 4, 5 Y 6) ---

function RhythmFiguresWidget() {
  const [selectedId, setSelectedId] = useState('quarter')
  const [activeSub, setActiveSub] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => () => stopPlayback(), [])

  const current = RHYTHM_FIGURES.find(f => f.id === selectedId) || RHYTHM_FIGURES[2]

  const handlePlay = (figId) => {
    setSelectedId(figId)
    setIsPlaying(true)
    playRhythmFigure(figId, 84, setActiveSub, () => setIsPlaying(false))
  }

  const handleStop = () => {
    stopPlayback()
    setActiveSub(-1)
    setIsPlaying(false)
  }

  return (
    <div className="widget-box">
      <div className="widget-toggle-row" style={{ marginBottom: '12px' }}>
        {RHYTHM_FIGURES.map(fig => (
          <button
            key={fig.id}
            type="button"
            className={selectedId === fig.id ? 'pill-btn active' : 'pill-btn'}
            onClick={() => handlePlay(fig.id)}
          >
            🔊 {fig.name} ({fig.beats})
          </button>
        ))}
        {isPlaying && (
          <button type="button" className="btn-quiet" onClick={handleStop}>
            ⏹ Detener
          </button>
        )}
      </div>

      <div className="rhythm-bar-headers">
        <span>Pulso 1</span>
        <span>Pulso 2</span>
        <span>Pulso 3</span>
        <span>Pulso 4</span>
      </div>

      <div className="rhythm-bar-grid">
        {current.slots.map((slot, idx) => {
          const isLit = activeSub >= slot.startSub && activeSub < slot.startSub + slot.span
          return (
            <div
              key={idx}
              className={`rhythm-slot ${isLit ? 'lit' : ''}`}
              style={{ gridColumn: `span ${slot.span}` }}
            >
              {slot.label}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function StrumPatternsWidget() {
  const [presetId, setPresetId] = useState('pop')
  const [activeSub, setActiveSub] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => () => stopPlayback(), [])

  const current = STRUM_PRESETS.find(p => p.id === presetId) || STRUM_PRESETS[1]
  const counts = ['1', 'y', '2', 'y', '3', 'y', '4', 'y']
  const symbols = { D: '↓', U: '↑', X: '✕', '-': '·' }

  const handlePlay = (preset) => {
    setPresetId(preset.id)
    setIsPlaying(true)
    playStrumPattern(preset.steps, 86, setActiveSub, () => setIsPlaying(false))
  }

  const handleStop = () => {
    stopPlayback()
    setActiveSub(-1)
    setIsPlaying(false)
  }

  return (
    <div className="widget-box">
      <div className="widget-toggle-row" style={{ marginBottom: '12px' }}>
        {STRUM_PRESETS.map(p => (
          <button
            key={p.id}
            type="button"
            className={presetId === p.id ? 'pill-btn active' : 'pill-btn'}
            onClick={() => handlePlay(p)}
          >
            🔊 {p.name}
          </button>
        ))}
        {isPlaying && (
          <button type="button" className="btn-quiet" onClick={handleStop}>
            ⏹ Detener
          </button>
        )}
      </div>

      <div className="strum-grid">
        {current.steps.map((step, idx) => (
          <div
            key={idx}
            className={`strum-cell ${step === '-' ? 'rest' : ''} ${activeSub === idx ? 'lit' : ''}`}
          >
            <span className="strum-count">{counts[idx]}</span>
            <span className="strum-symbol">{symbols[step]}</span>
          </div>
        ))}
      </div>

      <p className="widget-summary" style={{ textAlign: 'center', marginBottom: 0 }}>
        {current.desc}
      </p>
    </div>
  )
}

function IntervalExplorerWidget() {
  const [rootFret, setRootFret] = useState(3) // Sol en 6ª cuerda
  const [intervalKey, setIntervalKey] = useState('3M')

  const intervalMeta = {
    '3m': { name: 'Tercera Menor (3m)', semitones: 3, mood: 'Melancólica / profunda' },
    '3M': { name: 'Tercera Mayor (3M)', semitones: 4, mood: 'Alegre / brillante' },
    '5P': { name: 'Quinta Justa (5J)', semitones: 7, mood: 'Estable / poder (Power Chord)' }
  }

  const current = intervalMeta[intervalKey]
  const rootInfo = getNoteAtFret('E2', rootFret)
  const targetNoteFull = Note.fromMidiSharps(rootInfo.midi + current.semitones)
  const targetPitch = Note.pitchClass(targetNoteFull)

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-group">
          <label>Nota raíz (6ª cuerda):</label>
          <select value={rootFret} onChange={e => setRootFret(Number(e.target.value))}>
            <option value={0}>Mi (E) — Traste 0</option>
            <option value={1}>Fa (F) — Traste 1</option>
            <option value={3}>Sol (G) — Traste 3</option>
            <option value={5}>La (A) — Traste 5</option>
          </select>
        </div>

        <div className="widget-toggle-row">
          {Object.entries(intervalMeta).map(([key, item]) => (
            <button
              key={key}
              type="button"
              className={intervalKey === key ? 'pill-btn active' : 'pill-btn'}
              onClick={() => setIntervalKey(key)}
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="widget-toggle-row">
          <button
            type="button"
            className="audio-action-btn"
            onClick={() => playSequence([rootInfo.fullNote, targetNoteFull], 420)}
          >
            🔊 Melódico (separadas)
          </button>
          <button
            type="button"
            className="audio-action-btn"
            onClick={() => playHarmonicInterval(rootInfo.fullNote, targetNoteFull)}
          >
            🔊 Armónico (juntas)
          </button>
        </div>
      </div>

      <p className="widget-summary">
        <strong style={{ color: 'var(--primary-color)' }}>{formatBilingualNote(rootInfo.pitchClass)}</strong> +{' '}
        <strong>{current.semitones} semitonos</strong> → <strong>{formatBilingualNote(targetPitch)}</strong> · Carácter: <em>{current.mood}</em>
      </p>

      <Fretboard
        maxFret={12}
        targetStringNumber={6}
        highlightedPositions={[
          { stringNumber: 6, fret: rootFret, variant: 'primary', label: rootInfo.esName },
          { stringNumber: 6, fret: rootFret + current.semitones, variant: 'secondary', label: formatBilingualNote(targetPitch).split(' ')[0] }
        ]}
      />
    </div>
  )
}

function PowerChordBuilderWidget() {
  const [selectedIdx, setSelectedIdx] = useState(2) // G5
  const current = POWER_CHORD_ITEMS[selectedIdx]
  const rootInfo = getNoteAtFret('E2', current.rootFret)
  const fifthInfo = getNoteAtFret('A2', current.fifthFret)

  return (
    <div className="widget-box">
      <div className="widget-toggle-row" style={{ marginBottom: '12px' }}>
        {POWER_CHORD_ITEMS.map((item, idx) => (
          <button
            key={item.name}
            type="button"
            className={selectedIdx === idx ? 'pill-btn active' : 'pill-btn'}
            onClick={() => {
              setSelectedIdx(idx)
              playChord(item.notes)
            }}
          >
            {item.name}
          </button>
        ))}
        <button
          type="button"
          className="audio-action-btn"
          onClick={() => playChord(current.notes)}
        >
          🔊 Tocar {current.name}
        </button>
      </div>

      <div className="lab-chord-split">
        <div style={{ flex: 1, minWidth: '220px' }}>
          <p className="widget-summary" style={{ marginTop: 0 }}>
            <strong>{current.name}</strong> = Raíz <strong style={{ color: 'var(--primary-color)' }}>{rootInfo.esName}</strong> (6ª, traste {current.rootFret}) + Quinta Justa <strong>{fifthInfo.esName}</strong> (5ª, traste {current.fifthFret}).
          </p>
          <Fretboard
            maxFret={12}
            highlightedPositions={[
              { stringNumber: 6, fret: current.rootFret, variant: 'primary', label: rootInfo.esName },
              { stringNumber: 5, fret: current.fifthFret, variant: 'secondary', label: fifthInfo.esName }
            ]}
          />
        </div>
        <ChordDiagram chordName={current.name} />
      </div>
    </div>
  )
}

function ShapeMoverWidget() {
  const [rootFret, setRootFret] = useState(3)
  const [shapeKey, setShapeKey] = useState('5P')

  const rootInfo = getNoteAtFret('E2', rootFret)
  const shapes = {
    '5P': {
      label: 'Quinta Justa (5J)',
      targetString: 5,
      targetFret: rootFret + 2,
      desc: '1 cuerda abajo, +2 trastes a la derecha.'
    },
    '3M': {
      label: 'Tercera Mayor (3M)',
      targetString: 5,
      targetFret: rootFret - 1,
      desc: '1 cuerda abajo, 1 traste a la izquierda.'
    },
    '3m': {
      label: 'Tercera Menor (3m)',
      targetString: 6,
      targetFret: rootFret + 3,
      desc: 'Misma cuerda, +3 trastes a la derecha.'
    }
  }

  const current = shapes[shapeKey]
  const targetOpen = current.targetString === 5 ? 'A2' : 'E2'
  const targetInfo = getNoteAtFret(targetOpen, current.targetFret)

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-toggle-row">
          {[3, 5, 7].map(f => (
            <button
              key={f}
              type="button"
              className={rootFret === f ? 'pill-btn active' : 'pill-btn'}
              onClick={() => setRootFret(f)}
            >
              Traste {f} ({getNoteAtFret('E2', f).esName})
            </button>
          ))}
        </div>

        <div className="widget-toggle-row">
          {Object.entries(shapes).map(([k, s]) => (
            <button
              key={k}
              type="button"
              className={shapeKey === k ? 'pill-btn active' : 'pill-btn'}
              onClick={() => setShapeKey(k)}
            >
              {s.label}
            </button>
          ))}
          <button
            type="button"
            className="audio-action-btn"
            onClick={() => playSequence([rootInfo.fullNote, targetInfo.fullNote], 400)}
          >
            🔊 Escuchar molde
          </button>
        </div>
      </div>

      <p className="widget-summary">
        <strong>{current.label}:</strong> {current.desc} ({formatBilingualNote(rootInfo.pitchClass)} → {formatBilingualNote(targetInfo.pitchClass)}).
      </p>

      <Fretboard
        maxFret={12}
        highlightedPositions={[
          { stringNumber: 6, fret: rootFret, variant: 'primary', label: rootInfo.esName },
          { stringNumber: current.targetString, fret: current.targetFret, variant: 'secondary', label: targetInfo.esName }
        ]}
      />
    </div>
  )
}

function BStringShiftWidget() {
  const [pair, setPair] = useState('shift')

  const configs = {
    normal: {
      title: 'Cuerdas estándar (6ª MI → 5ª LA)',
      rootString: 6,
      rootOpen: 'E2',
      rootFret: 3,
      targetString: 5,
      targetOpen: 'A2',
      targetFret: 5,
      note: 'Separadas por 4ª justa (5 semitonos) → Quinta Justa queda a +2 trastes.'
    },
    shift: {
      title: 'Cruce especial (3ª SOL → 2ª SI)',
      rootString: 3,
      rootOpen: 'G3',
      rootFret: 2,
      targetString: 2,
      targetOpen: 'B3',
      targetFret: 5,
      note: 'Separadas por 3ª mayor (4 semitonos) → Quinta Justa se corre +1 traste (queda a +3 trastes).'
    }
  }

  const current = configs[pair]
  const rootInfo = getNoteAtFret(current.rootOpen, current.rootFret)
  const fifthInfo = getNoteAtFret(current.targetOpen, current.targetFret)

  return (
    <div className="widget-box">
      <div className="widget-toggle-row" style={{ marginBottom: '10px' }}>
        <button
          type="button"
          className={pair === 'normal' ? 'pill-btn active' : 'pill-btn'}
          onClick={() => setPair('normal')}
        >
          6ª → 5ª (molde +2)
        </button>
        <button
          type="button"
          className={pair === 'shift' ? 'pill-btn active' : 'pill-btn'}
          onClick={() => setPair('shift')}
        >
          3ª SOL → 2ª SI (molde +3)
        </button>
        <button
          type="button"
          className="audio-action-btn"
          onClick={() => playHarmonicInterval(rootInfo.fullNote, fifthInfo.fullNote)}
        >
          🔊 Escuchar 5ª Justa
        </button>
      </div>

      <p className="widget-summary">
        <strong>{current.title}:</strong> {current.note} ({rootInfo.esName} → {fifthInfo.esName}).
      </p>

      <Fretboard
        maxFret={9}
        highlightedPositions={[
          { stringNumber: current.rootString, fret: current.rootFret, variant: 'primary', label: rootInfo.esName },
          { stringNumber: current.targetString, fret: current.targetFret, variant: 'secondary', label: fifthInfo.esName }
        ]}
      />
    </div>
  )
}

export default function LessonWidget({ widgetType }) {
  switch (widgetType) {
    case 'semitone-tone':
      return <SemitoneToneWidget />
    case 'chromatic-strip':
      return <ChromaticStripWidget />
    case 'open-strings':
      return <OpenStringsWidget />
    case 'octave-finder':
      return <OctaveFinderWidget />
    case 'bpm-explorer':
      return <BpmExplorerWidget />
    case 'time-signatures':
      return <TimeSignaturesWidget />
    case 'rhythm-figures':
      return <RhythmFiguresWidget />
    case 'strum-patterns':
      return <StrumPatternsWidget />
    case 'interval-explorer':
      return <IntervalExplorerWidget />
    case 'power-chord-builder':
      return <PowerChordBuilderWidget />
    case 'shape-mover':
      return <ShapeMoverWidget />
    case 'b-string-shift':
      return <BStringShiftWidget />
    case 'triad-builder':
      return <TriadBuilderWidget />
    case 'major-minor-morph':
      return <MajorMinorMorphWidget />
    case 'seventh-chords-lab':
      return <SeventhChordsLabWidget />
    case 'barre-mover':
      return <BarreMoverWidget />
    case 'major-scale-formula':
      return <MajorScaleFormulaWidget />
    case 'key-signature-explorer':
      return <KeySignatureExplorerWidget />
    case 'minor-scale-compare':
      return <MinorScaleCompareWidget />
    case 'relative-minor-wheel':
      return <RelativeMinorWheelWidget />
    case 'pentatonic-box1':
      return <PentatonicBox1Widget />
    case 'pentatonic-boxes-map':
      return <PentatonicBoxesMapWidget />
    case 'diatonic-field':
      return <DiatonicFieldWidget />
    case 'progression-player':
      return <ProgressionPlayerWidget />
    case 'tab-reader':
      return <TabReaderWidget />
    case 'staff-explorer':
      return <StaffExplorerWidget />
    default:
      return null
  }
}
