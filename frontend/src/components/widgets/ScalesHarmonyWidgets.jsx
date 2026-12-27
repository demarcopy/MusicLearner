import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Scale, Chord, Key, Note } from '@tonaljs/tonal'
import Fretboard from '../Fretboard'
import ChordDiagram from '../ChordDiagram'
import {
  GUITAR_STRINGS,
  toSpanishNote,
  formatBilingualNote,
  getNoteAtFret,
  buildAscendingScaleNotes,
  buildChordVoicingNotes
} from '../../utils/musicNotes'
import { buildPentatonicBoxPositions } from '../../data/practicePatterns'
import { playNote, playSequence, playChord, playProgression, stopPlayback } from '../../utils/audioEngine'

// ---------------- B9-L1: FÓRMULA DE LA ESCALA MAYOR ----------------
const MAJOR_FORMULA_KEYS = ['C', 'G', 'D', 'F', 'A']
const MAJOR_STEPS = ['T', 'T', 'S', 'T', 'T', 'T', 'S']

export function MajorScaleFormulaWidget() {
  const [root, setRoot] = useState('C')
  const [singleStringMode, setSingleStringMode] = useState(true)
  const [activeStep, setActiveStep] = useState(-1)

  useEffect(() => () => stopPlayback(), [])

  const scale = Scale.get(`${root} major`)
  const audioNotes = buildAscendingScaleNotes(scale.notes, 3, true)
  const displayNotes = [...scale.notes, scale.notes[0]]

  // En modo 1 cuerda, proyectamos los 8 pasos (0..12) desde la 5ª o 6ª cuerda
  const baseString = root === 'A' || root === 'C' || root === 'D' ? GUITAR_STRINGS[4] : GUITAR_STRINGS[5]
  const rootMidi = Note.midi(`${root}3`)
  const openChroma = Note.chroma(baseString.openNote)
  const startFret = (Note.chroma(root) - openChroma + 12) % 12
  const offsets = [0, 2, 4, 5, 7, 9, 11, 12]
  const oneStringPositions = offsets
    .map((off, idx) => ({
      stringNumber: baseString.number,
      fret: startFret + off,
      label: toSpanishNote(displayNotes[idx]),
      variant: idx === 0 || idx === 7 ? 'primary' : 'secondary'
    }))
    .filter(p => p.fret <= 15)

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-toggle-row">
          {MAJOR_FORMULA_KEYS.map(k => (
            <button
              key={k}
              type="button"
              className={root === k ? 'pill-btn active' : 'pill-btn'}
              onClick={() => { stopPlayback(); setActiveStep(-1); setRoot(k) }}
            >
              {toSpanishNote(k)} Mayor ({k})
            </button>
          ))}
        </div>
        <div className="widget-toggle-row">
          <button
            type="button"
            className={singleStringMode ? 'pill-btn active' : 'pill-btn'}
            onClick={() => setSingleStringMode(true)}
          >
            En 1 cuerda (T y S)
          </button>
          <button
            type="button"
            className={!singleStringMode ? 'pill-btn active' : 'pill-btn'}
            onClick={() => setSingleStringMode(false)}
          >
            Mapa en el mástil (0–12)
          </button>
          <button
            type="button"
            className="audio-action-btn"
            onClick={() => playSequence(audioNotes, 330, (idx) => setActiveStep(idx))}
          >
            🔊 Escuchar escala
          </button>
        </div>
      </div>

      <div className="scale-ladder" aria-label="Fórmula de la Escala Mayor">
        {displayNotes.map((n, idx) => (
          <div key={`${n}-${idx}`} className="scale-ladder-item">
            <button
              type="button"
              className={`scale-degree-tile ${idx === 0 || idx === 7 ? 'root' : ''} ${activeStep === idx ? 'lit' : ''}`}
              onClick={() => {
                setActiveStep(idx)
                if (audioNotes[idx]) playNote(audioNotes[idx], 0.7)
              }}
            >
              <small>{idx + 1}º</small>
              <strong>{toSpanishNote(n)}</strong>
              <span>{n}</span>
            </button>
            {idx < MAJOR_STEPS.length && (
              <span className={`step-gap-pill ${MAJOR_STEPS[idx] === 'S' ? 'semitone' : ''}`}>
                {MAJOR_STEPS[idx]}
              </span>
            )}
          </div>
        ))}
      </div>

      <p className="widget-summary">
        Semitonos en <strong>3→4</strong> ({toSpanishNote(scale.notes[2])}–{toSpanishNote(scale.notes[3])}) y{' '}
        <strong>7→8</strong> ({toSpanishNote(scale.notes[6])}–{toSpanishNote(scale.notes[0])}).
        {rootMidi ? '' : ''}
      </p>

      {singleStringMode ? (
        <Fretboard
          maxFret={Math.max(12, startFret + 12 <= 15 ? 15 : 12)}
          targetStringNumber={baseString.number}
          highlightedPositions={oneStringPositions}
        />
      ) : (
        <Fretboard
          maxFret={12}
          highlightedNotes={scale.notes.map((n, idx) => ({
            note: n,
            label: toSpanishNote(n),
            variant: idx === 0 ? 'primary' : 'secondary'
          }))}
        />
      )}
    </div>
  )
}

// ---------------- B9-L2: ORIGEN DE # Y b ----------------
const KEY_SIGNATURES = [
  { root: 'C', tag: '0 alteraciones', reason: 'Los semitonos naturales (Mi–Fa y Si–Do) caen justo en 3→4 y 7→8.' },
  { root: 'G', tag: '1# (Fa#)', reason: 'Entre Mi (6º) y Fa (7º) había 1 semitono; la fórmula exige 1 Tono → Fa sube a Fa#.' },
  { root: 'D', tag: '2# (Fa#, Do#)', reason: 'Se ajustan el 3º grado (Fa#) y el 7º grado (Do#) para mantener T–T–S–T–T–T–S.' },
  { root: 'A', tag: '3# (Fa#, Do#, Sol#)', reason: 'Los grados 3º (Do#), 6º (Fa#) y 7º (Sol#) suben medio tono.' },
  { root: 'E', tag: '4# (Fa#, Do#, Sol#, Re#)', reason: 'Cuatro sostenidos permiten respetar la escalera mayor desde Mi.' },
  { root: 'F', tag: '1b (Sib)', reason: 'Entre La (3º) y Si (4º) había 1 Tono; la fórmula pide 1 Semitono → Si baja a Sib (no La#).' },
  { root: 'Bb', tag: '2b (Sib, Mib)', reason: 'Empieza en Sib y ajusta el 4º grado (Mib) para respetar el semitono 3→4.' },
  { root: 'Eb', tag: '3b (Sib, Mib, Lab)', reason: 'Tres bemoles mantienen las 7 letras distintas sin repetir nombres.' }
]

export function KeySignatureExplorerWidget() {
  const [root, setRoot] = useState('F')

  useEffect(() => () => stopPlayback(), [])

  const cfg = KEY_SIGNATURES.find(k => k.root === root) || KEY_SIGNATURES[0]
  const scale = Scale.get(`${root} major`)
  const correctAudio = buildAscendingScaleNotes(scale.notes, 3, true)
  const strippedNotes = scale.notes.map(n => n.replace(/[#b]+/g, ''))
  const brokenAudio = buildAscendingScaleNotes(strippedNotes, 3, true)
  const hasAccidentals = scale.notes.some(n => /[#b]/.test(n))

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-toggle-row">
          {KEY_SIGNATURES.map(k => (
            <button
              key={k.root}
              type="button"
              className={root === k.root ? 'pill-btn active' : 'pill-btn'}
              onClick={() => { stopPlayback(); setRoot(k.root) }}
            >
              {toSpanishNote(k.root)} ({k.root})
            </button>
          ))}
        </div>
        <div className="widget-toggle-row">
          <button type="button" className="audio-action-btn" onClick={() => playSequence(correctAudio, 320)}>
            🔊 Escuchar correcta
          </button>
          {hasAccidentals && (
            <button type="button" className="btn-quiet" onClick={() => playSequence(brokenAudio, 320)}>
              🔊 Escuchar SIN alteraciones
            </button>
          )}
        </div>
      </div>

      <div className="degree-badges-row">
        {scale.notes.map((n, idx) => {
          const isAltered = /[#b]/.test(n)
          return (
            <span key={`${n}-${idx}`} className={`degree-badge ${isAltered ? 'altered' : idx === 0 ? 'root' : ''}`}>
              <small>{idx + 1}º{isAltered ? ' · ajuste' : ''}</small>
              <strong>{formatBilingualNote(n)}</strong>
            </span>
          )
        })}
      </div>

      <p className="widget-summary">
        <strong>{toSpanishNote(root)} Mayor · {cfg.tag}:</strong> {cfg.reason}
      </p>

      <Fretboard
        maxFret={12}
        highlightedNotes={scale.notes.map((n, idx) => ({
          note: n,
          label: toSpanishNote(n),
          variant: idx === 0 || /[#b]/.test(n) ? 'primary' : 'secondary'
        }))}
      />
    </div>
  )
}

// ---------------- B10-L1: ESCALA MENOR NATURAL VS MAYOR PARALELA ----------------
const MINOR_COMPARE_ROOTS = ['A', 'E', 'D', 'C', 'G']
const MINOR_CHANGED_INDICES = new Set([2, 5, 6])

export function MinorScaleCompareWidget() {
  const [root, setRoot] = useState('C')
  const [mode, setMode] = useState('minor')

  useEffect(() => () => stopPlayback(), [])

  const majorScale = Scale.get(`${root} major`)
  const minorScale = Scale.get(`${root} minor`)
  const activeScale = mode === 'minor' ? minorScale : majorScale
  const majorAudio = buildAscendingScaleNotes(majorScale.notes, 3, true)
  const minorAudio = buildAscendingScaleNotes(minorScale.notes, 3, true)

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-toggle-row">
          {MINOR_COMPARE_ROOTS.map(r => (
            <button
              key={r}
              type="button"
              className={root === r ? 'pill-btn active' : 'pill-btn'}
              onClick={() => { stopPlayback(); setRoot(r) }}
            >
              {toSpanishNote(r)} ({r})
            </button>
          ))}
        </div>
        <div className="widget-toggle-row">
          <button
            type="button"
            className={mode === 'major' ? 'pill-btn active' : 'pill-btn'}
            onClick={() => { setMode('major'); playSequence(majorAudio, 310) }}
          >
            🔊 Escala Mayor
          </button>
          <button
            type="button"
            className={mode === 'minor' ? 'pill-btn active' : 'pill-btn'}
            onClick={() => { setMode('minor'); playSequence(minorAudio, 310) }}
          >
            🔊 Escala Menor Natural (3b, 6b, 7b)
          </button>
        </div>
      </div>

      <div className="degree-badges-row">
        {activeScale.notes.map((n, idx) => {
          const isLowered = mode === 'minor' && MINOR_CHANGED_INDICES.has(idx)
          const degreeLabel = isLowered ? `${idx + 1}b` : `${idx + 1}`
          return (
            <span key={`${n}-${idx}`} className={`degree-badge ${isLowered ? 'altered' : idx === 0 ? 'root' : ''}`}>
              <small>Grado {degreeLabel}</small>
              <strong>{formatBilingualNote(n)}</strong>
            </span>
          )
        })}
      </div>

      <p className="widget-summary">
        {mode === 'minor'
          ? <><strong>{toSpanishNote(root)} menor natural:</strong> baja medio tono los grados <strong>3b ({toSpanishNote(minorScale.notes[2])}), 6b ({toSpanishNote(minorScale.notes[5])}) y 7b ({toSpanishNote(minorScale.notes[6])})</strong> respecto a {toSpanishNote(root)} Mayor.</>
          : <><strong>{toSpanishNote(root)} Mayor:</strong> referencia brillante (`T–T–S–T–T–T–S`). Alterná a Menor Natural para oír el contraste.</>}
      </p>

      <Fretboard
        maxFret={12}
        highlightedNotes={activeScale.notes.map((n, idx) => ({
          note: n,
          label: toSpanishNote(n),
          variant: idx === 0 ? 'primary' : 'secondary'
        }))}
      />
    </div>
  )
}

// ---------------- B10-L2: ATAJO DE LA RELATIVA MENOR ----------------
const RELATIVE_PAIRS = [
  { id: 'C-Am', major: 'C', minor: 'A', label: 'C ↔ Am', fretsHint: '6ª cuerda: Do (traste 8) → -3 trastes → La (traste 5)' },
  { id: 'G-Em', major: 'G', minor: 'E', label: 'G ↔ Em', fretsHint: '6ª cuerda: Sol (traste 3) → -3 trastes → Mi (al aire 0)' },
  { id: 'D-Bm', major: 'D', minor: 'B', label: 'D ↔ Bm', fretsHint: '5ª cuerda: Re (traste 5) → -3 trastes → Si (traste 2)' },
  { id: 'F-Dm', major: 'F', minor: 'D', label: 'F ↔ Dm', fretsHint: '5ª cuerda: Fa (traste 8) → -3 trastes → Re (traste 5)' },
  { id: 'A-F#m', major: 'A', minor: 'F#', label: 'A ↔ F#m', fretsHint: '6ª cuerda: La (traste 5) → -3 trastes → Fa# (traste 2)' }
]

export function RelativeMinorWheelWidget() {
  const [pairId, setPairId] = useState('C-Am')
  const [home, setHome] = useState('major')

  useEffect(() => () => stopPlayback(), [])

  const pair = RELATIVE_PAIRS.find(p => p.id === pairId) || RELATIVE_PAIRS[0]
  const activeScale = home === 'major'
    ? Scale.get(`${pair.major} major`)
    : Scale.get(`${pair.minor} minor`)

  const playFromHome = (targetHome) => {
    setHome(targetHome)
    const chordSym = targetHome === 'major' ? pair.major : `${pair.minor}m`
    const sc = targetHome === 'major' ? Scale.get(`${pair.major} major`) : Scale.get(`${pair.minor} minor`)
    const chordNotes = buildChordVoicingNotes(Chord.get(chordSym).notes, 3)
    const scaleNotes = buildAscendingScaleNotes(sc.notes, 3, true)
    playChord(chordNotes)
    setTimeout(() => playSequence(scaleNotes, 300), 650)
  }

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-toggle-row">
          {RELATIVE_PAIRS.map(p => (
            <button
              key={p.id}
              type="button"
              className={pairId === p.id ? 'pill-btn active' : 'pill-btn'}
              onClick={() => { stopPlayback(); setPairId(p.id) }}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="widget-toggle-row">
          <button
            type="button"
            className={home === 'major' ? 'pill-btn active' : 'pill-btn'}
            onClick={() => playFromHome('major')}
          >
            🔊 Hogar Mayor ({pair.major})
          </button>
          <button
            type="button"
            className={home === 'minor' ? 'pill-btn active' : 'pill-btn'}
            onClick={() => playFromHome('minor')}
          >
            🔊 Hogar Relativa Menor ({pair.minor}m)
          </button>
        </div>
      </div>

      <div className="degree-badges-row">
        {activeScale.notes.map((n, idx) => (
          <span key={`${n}-${idx}`} className={`degree-badge ${idx === 0 ? 'root' : ''}`}>
            <small>{idx === 0 ? 'Hogar (1º)' : `${idx + 1}º`}</small>
            <strong>{formatBilingualNote(n)}</strong>
          </span>
        ))}
      </div>

      <p className="widget-summary">
        <strong>Mismas 7 notas en el mástil:</strong> solo cambia la tónica en verde. {pair.fretsHint}.
      </p>

      <Fretboard
        maxFret={12}
        highlightedNotes={activeScale.notes.map((n, idx) => ({
          note: n,
          label: toSpanishNote(n),
          variant: idx === 0 ? 'primary' : 'secondary'
        }))}
      />
    </div>
  )
}

// ---------------- B11-L1: PENTATÓNICA MENOR Y CAJA 1 ----------------
const BOX1_KEYS = [
  { id: 'Em', root: 'E', startFret: 0, preferFlats: false },
  { id: 'Gm', root: 'G', startFret: 3, preferFlats: true },
  { id: 'Am', root: 'A', startFret: 5, preferFlats: false },
  { id: 'Bm', root: 'B', startFret: 7, preferFlats: false },
  { id: 'Cm', root: 'C', startFret: 8, preferFlats: true }
]

export function PentatonicBox1Widget() {
  const [keyId, setKeyId] = useState('Am')
  const [showOmitted, setShowOmitted] = useState(false)

  useEffect(() => () => stopPlayback(), [])

  const cfg = BOX1_KEYS.find(k => k.id === keyId) || BOX1_KEYS[2]
  const penta = Scale.get(`${cfg.root} minor pentatonic`)
  const fullMinor = Scale.get(`${cfg.root} minor`)
  const omittedNotes = [fullMinor.notes[1], fullMinor.notes[5]] // 2º y 6ºb

  // Construir posiciones de Caja 1 en el traste base (2 notas por cuerda)
  const box1Offsets = { 6: [0, 3], 5: [0, 2], 4: [0, 2], 3: [0, 2], 2: [0, 3], 1: [0, 3] }
  const positions = []
  const ascendingAudio = []
  const orderedStrings = [...GUITAR_STRINGS].reverse() // 6ª -> 1ª

  for (const str of orderedStrings) {
    for (const off of box1Offsets[str.number]) {
      const fret = cfg.startFret + off
      const info = getNoteAtFret(str.openNote, fret, cfg.preferFlats)
      ascendingAudio.push(info.fullNote)
      positions.push({
        stringNumber: str.number,
        fret,
        label: info.esName,
        variant: Note.chroma(info.pitchClass) === Note.chroma(cfg.root) ? 'primary' : 'secondary'
      })
    }
  }

  const lickNotes = ascendingAudio.slice(4, 10)
  const lickWithLanding = [...lickNotes, ascendingAudio[5]]

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-toggle-row">
          {BOX1_KEYS.map(k => (
            <button
              key={k.id}
              type="button"
              className={keyId === k.id ? 'pill-btn active' : 'pill-btn'}
              onClick={() => { stopPlayback(); setKeyId(k.id) }}
            >
              {k.id} (traste {k.startFret})
            </button>
          ))}
        </div>
        <div className="widget-toggle-row">
          <button type="button" className="audio-action-btn" onClick={() => playSequence(ascendingAudio, 230)}>
            🔊 Recorrer Caja 1 (6ª → 1ª)
          </button>
          <button type="button" className="btn-quiet" onClick={() => playSequence(lickWithLanding, 210)}>
            🔊 Mini lick rock/blues
          </button>
          <label className="inline-toggle">
            <input type="checkbox" checked={showOmitted} onChange={e => setShowOmitted(e.target.checked)} />
            Ver notas omitidas (2º y 6b)
          </label>
        </div>
      </div>

      <div className="degree-badges-row">
        {penta.notes.map((n, idx) => (
          <span key={`${n}-${idx}`} className={`degree-badge ${idx === 0 ? 'root' : ''}`}>
            <small>{['1', '3b', '4', '5', '7b'][idx]}</small>
            <strong>{formatBilingualNote(n)}</strong>
          </span>
        ))}
        {showOmitted && omittedNotes.map((n, idx) => (
          <span key={`omit-${n}`} className="degree-badge omitted">
            <small>Omitida ({idx === 0 ? '2º' : '6b'})</small>
            <strong>{formatBilingualNote(n)}</strong>
          </span>
        ))}
      </div>

      <p className="widget-summary">
        <strong>Caja 1 de {cfg.id} (trastes {cfg.startFret}–{cfg.startFret + 3}):</strong> 2 notas por cuerda; las 3 raíces en verde son tus puntos de aterrizaje.
      </p>

      <Fretboard
        maxFret={12}
        highlightedPositions={positions}
        highlightedNotes={showOmitted ? omittedNotes.map(n => ({ note: n, label: toSpanishNote(n), color: 'var(--text-muted)' })) : []}
      />
    </div>
  )
}

// ---------------- B11-L2: LAS 5 CAJAS CONECTADAS + BLUE NOTE ----------------
const BOX_NAMES = ['Caja 1', 'Caja 2', 'Caja 3', 'Caja 4', 'Caja 5']

export function PentatonicBoxesMapWidget() {
  const [keyId, setKeyId] = useState('Em')
  const [selectedBox, setSelectedBox] = useState('Caja 1')
  const [showBlueNote, setShowBlueNote] = useState(false)

  useEffect(() => () => stopPlayback(), [])

  const root = keyId === 'Am' ? 'A' : 'E'
  const blueNote = keyId === 'Am' ? 'Eb' : 'Bb'
  const maxFret = keyId === 'Am' ? 15 : 12

  const activeBoxData = selectedBox === 'ALL'
    ? null
    : buildPentatonicBoxPositions(selectedBox, keyId)

  const pentaScale = Scale.get(`${root} minor pentatonic`)

  const playSelectedBox = () => {
    if (!activeBoxData) {
      playSequence(buildAscendingScaleNotes(pentaScale.notes, 3, true), 260)
      return
    }
    const sorted = [...activeBoxData.positions].sort((a, b) => (b.stringNumber - a.stringNumber) || (a.fret - b.fret))
    const notes = sorted.map(p => {
      const str = GUITAR_STRINGS.find(s => s.number === p.stringNumber)
      return getNoteAtFret(str.openNote, p.fret).fullNote
    })
    playSequence(notes, 220)
  }

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-toggle-row">
          <button type="button" className={keyId === 'Em' ? 'pill-btn active' : 'pill-btn'} onClick={() => setKeyId('Em')}>
            Em (trastes 0–12)
          </button>
          <button type="button" className={keyId === 'Am' ? 'pill-btn active' : 'pill-btn'} onClick={() => setKeyId('Am')}>
            Am (trastes 0–15)
          </button>
          <label className="inline-toggle">
            <input type="checkbox" checked={showBlueNote} onChange={e => setShowBlueNote(e.target.checked)} />
            ➕ Blue Note ({toSpanishNote(blueNote)} · b5)
          </label>
        </div>

        <div className="widget-toggle-row">
          {BOX_NAMES.map(name => (
            <button
              key={name}
              type="button"
              className={selectedBox === name ? 'pill-btn active' : 'pill-btn'}
              onClick={() => setSelectedBox(name)}
            >
              {name}
            </button>
          ))}
          <button
            type="button"
            className={selectedBox === 'ALL' ? 'pill-btn active' : 'pill-btn'}
            onClick={() => setSelectedBox('ALL')}
          >
            Todas
          </button>
          <button type="button" className="audio-action-btn" onClick={playSelectedBox}>
            🔊 Escuchar {selectedBox === 'ALL' ? 'escala' : selectedBox}
          </button>
        </div>
      </div>

      <p className="widget-summary">
        {activeBoxData
          ? <><strong>{selectedBox} en {keyId} (trastes {activeBoxData.minFret}–{activeBoxData.maxFret}):</strong> las notas derechas de cada caja son el borde izquierdo de la siguiente.</>
          : <><strong>Mapa completo de {keyId}:</strong> las 5 cajas conectan las mismas 5 notas por todo el diapasón.</>}
      </p>

      <Fretboard
        maxFret={maxFret}
        highlightedPositions={activeBoxData ? activeBoxData.positions : []}
        highlightedNotes={
          selectedBox === 'ALL'
            ? [
                ...pentaScale.notes.map((n, idx) => ({ note: n, label: toSpanishNote(n), variant: idx === 0 ? 'primary' : 'secondary' })),
                ...(showBlueNote ? [{ note: blueNote, label: `${toSpanishNote(blueNote)}`, variant: 'danger' }] : [])
              ]
            : (showBlueNote ? [{ note: blueNote, label: toSpanishNote(blueNote), variant: 'danger' }] : [])
        }
      />

      <div style={{ marginTop: '10px' }}>
        <Link to={`/practica?mode=PENTATONIC&key=${keyId}`} className="btn-quiet theory-bridge-link">
          Practicar Cajas de {keyId} en el Gimnasio →
        </Link>
      </div>
    </div>
  )
}

// ---------------- B12-L1: CAMPO ARMÓNICO Y FUNCIONES ----------------
const HARMONY_KEYS = ['C', 'G', 'D', 'A', 'F']
const ROMAN_DEGREES = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°']
const HARMONIC_FUNCTIONS = [
  'Tónica',
  'Subdominante',
  'Tónica',
  'Subdominante',
  'Dominante',
  'Tónica',
  'Dominante'
]

export function DiatonicFieldWidget() {
  const [root, setRoot] = useState('C')
  const [selectedIdx, setSelectedIdx] = useState(0)

  useEffect(() => () => stopPlayback(), [])

  const keyInfo = Key.majorKey(root)
  const triads = keyInfo.triads // ej. ['C', 'Dm', 'Em', 'F', 'G', 'Am', 'Bdim']
  const activeChord = triads[selectedIdx] || triads[0]

  const playDegree = (idx) => {
    setSelectedIdx(idx)
    const notes = buildChordVoicingNotes(Chord.get(triads[idx]).notes, 3)
    playChord(notes)
  }

  const playCadence = () => {
    const order = [0, 3, 4, 0] // I -> IV -> V -> I
    const chordsList = order.map(idx => buildChordVoicingNotes(Chord.get(triads[idx]).notes, 3))
    playProgression(chordsList, 88, 2, (stepIdx) => {
      if (stepIdx >= 0) setSelectedIdx(order[stepIdx])
    })
  }

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-toggle-row">
          {HARMONY_KEYS.map(k => (
            <button
              key={k}
              type="button"
              className={root === k ? 'pill-btn active' : 'pill-btn'}
              onClick={() => { stopPlayback(); setRoot(k); setSelectedIdx(0) }}
            >
              {toSpanishNote(k)} Mayor ({k})
            </button>
          ))}
          <button type="button" className="audio-action-btn" onClick={playCadence}>
            🔊 Escuchar cadencia (I → IV → V → I)
          </button>
        </div>
      </div>

      <div className="diatonic-grid">
        {triads.map((chordSym, idx) => (
          <button
            key={`${chordSym}-${idx}`}
            type="button"
            className={`diatonic-card ${selectedIdx === idx ? 'active' : ''}`}
            onClick={() => playDegree(idx)}
          >
            <span className="diatonic-roman">{ROMAN_DEGREES[idx]}</span>
            <strong className="diatonic-chord">{chordSym.replace('dim', '°')}</strong>
            <span className="diatonic-fn">{HARMONIC_FUNCTIONS[idx]}</span>
          </button>
        ))}
      </div>

      <div className="theory-chord-split" style={{ marginTop: '12px' }}>
        <div className="theory-chord-meta">
          <p className="widget-summary">
            <strong>{ROMAN_DEGREES[selectedIdx]} · {activeChord.replace('dim', '°')}</strong> — Función:{' '}
            <strong>{HARMONIC_FUNCTIONS[selectedIdx]}</strong>.
          </p>
          <p className="widget-inline-caption">
            Notas: {Chord.get(activeChord).notes.map(formatBilingualNote).join(' · ')}
          </p>
        </div>
        <ChordDiagram chordName={activeChord} showFallback />
      </div>
    </div>
  )
}

// ---------------- B12-L2: PROGRESIONES UNIVERSALES ----------------
const PROGRESSIONS = [
  { id: 'pop', label: 'I – V – vi – IV (Pop/Rock)', indices: [0, 4, 5, 3], seventh: false },
  { id: 'ballad', label: 'I – vi – IV – V (Balada)', indices: [0, 5, 3, 4], seventh: false },
  { id: 'rock', label: 'I – IV – V – I (Rock/Blues)', indices: [0, 3, 4, 0], seventh: false },
  { id: 'jazz', label: 'ii – V – I (Jazz/Pop)', indices: [1, 4, 0], seventh: true }
]
const PROG_BPMS = [80, 96, 112]

export function ProgressionPlayerWidget() {
  const [root, setRoot] = useState('C')
  const [progId, setProgId] = useState('pop')
  const [bpm, setBpm] = useState(96)
  const [activeSlot, setActiveSlot] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)

  useEffect(() => () => stopPlayback(), [])

  const keyInfo = Key.majorKey(root)
  const prog = PROGRESSIONS.find(p => p.id === progId) || PROGRESSIONS[0]
  const chordList = prog.indices.map(idx => ({
    roman: ROMAN_DEGREES[idx],
    fn: HARMONIC_FUNCTIONS[idx],
    symbol: prog.seventh ? keyInfo.chords[idx] : keyInfo.triads[idx]
  }))

  const activeChord = activeSlot >= 0 ? chordList[activeSlot] : chordList[0]

  const handlePlay = () => {
    if (isPlaying) {
      stopPlayback()
      setIsPlaying(false)
      setActiveSlot(-1)
      return
    }
    const notesList = chordList.map(c => buildChordVoicingNotes(Chord.get(c.symbol).notes, 3))
    setIsPlaying(true)
    playProgression(notesList, bpm, 4, setActiveSlot, () => {
      setIsPlaying(false)
      setActiveSlot(-1)
    })
  }

  return (
    <div className="widget-box">
      <div className="widget-controls">
        <div className="widget-toggle-row">
          {HARMONY_KEYS.map(k => (
            <button
              key={k}
              type="button"
              className={root === k ? 'pill-btn active' : 'pill-btn'}
              onClick={() => { stopPlayback(); setIsPlaying(false); setActiveSlot(-1); setRoot(k) }}
            >
              {toSpanishNote(k)} ({k})
            </button>
          ))}
        </div>

        <div className="widget-toggle-row">
          {PROGRESSIONS.map(p => (
            <button
              key={p.id}
              type="button"
              className={progId === p.id ? 'pill-btn active' : 'pill-btn'}
              onClick={() => { stopPlayback(); setIsPlaying(false); setActiveSlot(-1); setProgId(p.id) }}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="widget-toggle-row">
          <span className="widget-inline-caption">Tempo:</span>
          {PROG_BPMS.map(b => (
            <button
              key={b}
              type="button"
              className={bpm === b ? 'pill-btn active' : 'pill-btn'}
              onClick={() => setBpm(b)}
            >
              {b} BPM
            </button>
          ))}
          <button type="button" className="audio-action-btn" onClick={handlePlay}>
            {isPlaying ? '⏹ Detener' : '🔊 Reproducir progresión'}
          </button>
        </div>
      </div>

      <div className="progression-bars-grid">
        {chordList.map((item, idx) => (
          <button
            key={`${item.symbol}-${idx}`}
            type="button"
            className={`progression-bar-card ${activeSlot === idx ? 'lit' : ''}`}
            onClick={() => {
              setActiveSlot(idx)
              playChord(buildChordVoicingNotes(Chord.get(item.symbol).notes, 3))
            }}
          >
            <span className="diatonic-roman">{item.roman}</span>
            <strong className="diatonic-chord">{item.symbol}</strong>
            <span className="diatonic-fn">{item.fn}</span>
          </button>
        ))}
      </div>

      <div className="theory-chord-split" style={{ marginTop: '12px' }}>
        <div className="theory-chord-meta">
          <p className="widget-summary">
            Acorde seleccionado: <strong>{activeChord.symbol} ({activeChord.roman})</strong> · {activeChord.fn}.
          </p>
          <Link to="/" className="btn-quiet theory-bridge-link">
            Analizar canciones en mi Biblioteca →
          </Link>
        </div>
        <ChordDiagram chordName={activeChord.symbol} showFallback />
      </div>
    </div>
  )
}
