import { useState, useEffect } from 'react'
import Fretboard from '../Fretboard'
import { GUITAR_STRINGS, getNoteAtFret } from '../../utils/musicNotes'
import { playNote, playSequence, playChord, playGuitarTechnique, stopPlayback } from '../../utils/audioEngine'

// 11 notas de 1ª posición de guitarra en Clave de Sol (pos 0 = C4 línea adicional inferior .. pos 10 = F5 5ª línea)
const STAFF_NOTES = [
  { id: 'C', label: 'Do (C)', kind: 'ledger', pos: 0, place: '1ª línea adicional inferior', guitarNote: 'C3', stringNumber: 5, fret: 3 },
  { id: 'D', label: 'Re (D)', kind: 'space', pos: 1, place: 'Espacio bajo 1ª línea', guitarNote: 'D3', stringNumber: 4, fret: 0 },
  { id: 'E', label: 'Mi (E)', kind: 'line', pos: 2, place: '1ª línea', guitarNote: 'E3', stringNumber: 4, fret: 2 },
  { id: 'F', label: 'Fa (F)', kind: 'space', pos: 3, place: '1º espacio', guitarNote: 'F3', stringNumber: 4, fret: 3 },
  { id: 'G', label: 'Sol (G)', kind: 'line', pos: 4, place: '2ª línea (Clave de Sol)', guitarNote: 'G3', stringNumber: 3, fret: 0 },
  { id: 'A', label: 'La (A)', kind: 'space', pos: 5, place: '2º espacio', guitarNote: 'A3', stringNumber: 3, fret: 2 },
  { id: 'B', label: 'Si (B)', kind: 'line', pos: 6, place: '3ª línea', guitarNote: 'B3', stringNumber: 2, fret: 0 },
  { id: 'C2', label: 'Do (C)', kind: 'space', pos: 7, place: '3º espacio', guitarNote: 'C4', stringNumber: 2, fret: 1 },
  { id: 'D2', label: 'Re (D)', kind: 'line', pos: 8, place: '4ª línea', guitarNote: 'D4', stringNumber: 2, fret: 3 },
  { id: 'E2', label: 'Mi (E)', kind: 'space', pos: 9, place: '4º espacio', guitarNote: 'E4', stringNumber: 1, fret: 0 },
  { id: 'F2', label: 'Fa (F)', kind: 'line', pos: 10, place: '5ª línea', guitarNote: 'F4', stringNumber: 1, fret: 1 }
]

const TAB_RIFF_STEPS = [
  { id: 0, type: 'note', stringNumber: 6, fret: 0, label: '0' },
  { id: 1, type: 'note', stringNumber: 5, fret: 2, label: '2' },
  { id: 2, type: 'note', stringNumber: 4, fret: 2, label: '2' },
  { id: 3, type: 'note', stringNumber: 3, fret: 0, label: '0' },
  { id: 4, type: 'note', stringNumber: 2, fret: 0, label: '0' },
  { id: 5, type: 'note', stringNumber: 1, fret: 0, label: '0' },
  {
    id: 6,
    type: 'chord',
    chordLabel: 'Em',
    positions: [
      { stringNumber: 6, fret: 0 },
      { stringNumber: 5, fret: 2 },
      { stringNumber: 4, fret: 2 },
      { stringNumber: 3, fret: 0 },
      { stringNumber: 2, fret: 0 },
      { stringNumber: 1, fret: 0 }
    ]
  }
]

const TAB_TECHNIQUES = [
  {
    id: 'hammer',
    symbol: '5h7',
    title: 'Hammer-on (h)',
    desc: 'Pulsás traste 5 y martillás traste 7 con la mano izquierda sin volver a usar la púa.',
    noteA: 'C4',
    noteB: 'D4',
    stringNumber: 3,
    frets: [5, 7]
  },
  {
    id: 'pull',
    symbol: '7p5',
    title: 'Pull-off (p)',
    desc: 'Con ambos dedos apoyados, tirás suavemente hacia afuera del traste 7 para hacer sonar el 5.',
    noteA: 'D4',
    noteB: 'C4',
    stringNumber: 3,
    frets: [7, 5]
  },
  {
    id: 'slide',
    symbol: '5/7',
    title: 'Slide (/)',
    desc: 'Deslizás el mismo dedo del traste 5 al 7 manteniendo firme la presión sobre la cuerda.',
    noteA: 'C4',
    noteB: 'D4',
    stringNumber: 3,
    frets: [5, 7]
  },
  {
    id: 'bend',
    symbol: '7b9',
    title: 'Bend (b)',
    desc: 'Estirás la cuerda en el traste 7 hacia arriba hasta alcanzar la afinación del traste 9.',
    noteA: 'D4',
    noteB: 'E4',
    stringNumber: 3,
    frets: [7, 9]
  },
  {
    id: 'mute',
    symbol: 'x',
    title: 'Nota muteada (x)',
    desc: 'Apoyás los dedos sin presionar hasta el traste para lograr un golpe rítmico seco.',
    noteA: 'G3',
    noteB: 'G3',
    stringNumber: 3,
    frets: [5]
  }
]

export function MiniTabSvg({ items = [], activeIndex = -1, onSelectItem = null, compact = false }) {
  const stringLabels = ['e', 'B', 'G', 'D', 'A', 'E']
  const leftPad = 36
  const rightPad = 24
  const topPad = 18
  const lineGap = compact ? 18 : 20
  const colWidth = compact ? 52 : 56
  const width = Math.max(260, leftPad + items.length * colWidth + rightPad)
  const height = topPad + 5 * lineGap + 18

  return (
    <div className="svg-notation-scroll">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="notation-svg"
        style={{ maxWidth: `${Math.min(width + 40, 560)}px` }}
        role="img"
        aria-label="Tablatura de guitarra"
      >
        <text x="8" y={topPad + lineGap * 1.4} fill="var(--text-muted)" fontSize="11" fontWeight="700">T</text>
        <text x="8" y={topPad + lineGap * 2.8} fill="var(--text-muted)" fontSize="11" fontWeight="700">A</text>
        <text x="8" y={topPad + lineGap * 4.2} fill="var(--text-muted)" fontSize="11" fontWeight="700">B</text>

        {stringLabels.map((lbl, idx) => {
          const y = topPad + idx * lineGap
          return (
            <g key={`tab-str-${idx}`}>
              <text x="27" y={y + 4} textAnchor="middle" fill="var(--text-secondary)" fontSize="10" fontWeight="600">
                {lbl}
              </text>
              <line
                x1={leftPad}
                y1={y}
                x2={width - rightPad}
                y2={y}
                stroke="var(--fretboard-fret)"
                strokeWidth="1.2"
              />
            </g>
          )
        })}

        {items.map((item, colIdx) => {
          const cx = leftPad + (colIdx + 0.5) * colWidth
          const isLit = colIdx === activeIndex
          const list = item.type === 'chord'
            ? item.positions
            : [{ stringNumber: item.stringNumber, fret: item.fret, label: item.label ?? String(item.fret) }]

          return (
            <g
              key={`tab-col-${colIdx}`}
              className={onSelectItem ? 'notation-clickable' : ''}
              onClick={() => onSelectItem && onSelectItem(item, colIdx)}
            >
              {isLit && (
                <rect
                  x={cx - 16}
                  y={topPad - 10}
                  width="32"
                  height={5 * lineGap + 20}
                  rx="6"
                  fill="var(--primary-soft)"
                  stroke="var(--primary-border)"
                />
              )}
              {list.map((pt, ptIdx) => {
                const y = topPad + (pt.stringNumber - 1) * lineGap
                const txt = pt.label ?? String(pt.fret)
                return (
                  <g key={`pt-${colIdx}-${ptIdx}`}>
                    <rect
                      x={cx - 10}
                      y={y - 8}
                      width="20"
                      height="16"
                      rx="3"
                      fill={isLit ? 'var(--primary-color)' : 'var(--card-bg)'}
                    />
                    <text
                      x={cx}
                      y={y + 4}
                      textAnchor="middle"
                      fill={isLit ? 'var(--primary-on)' : 'var(--text-color)'}
                      fontSize="12"
                      fontWeight="700"
                      fontFamily="var(--mono)"
                    >
                      {txt}
                    </text>
                  </g>
                )
              })}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function MiniStaffSvg({ notesToShow = null, activeNoteId = null, onSelectNote = null, singleNoteId = null }) {
  const list = singleNoteId
    ? STAFF_NOTES.filter(n => n.id === singleNoteId)
    : (notesToShow || STAFF_NOTES)

  const topLineY = 26
  const lineGap = 14
  const stepY = lineGap / 2 // 7px por grado
  const getY = (pos) => topLineY + (10 - pos) * stepY

  const leftPad = 54
  const colWidth = singleNoteId ? 70 : 42
  const width = singleNoteId ? 190 : leftPad + list.length * colWidth + 24
  const height = topLineY + 4 * lineGap + 34

  return (
    <div className="svg-notation-scroll">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="notation-svg"
        style={{ maxWidth: `${singleNoteId ? 210 : 560}px` }}
        role="img"
        aria-label="Pentagrama en Clave de Sol"
      >
        {/* 5 líneas del pentagrama */}
        {[0, 1, 2, 3, 4].map(i => (
          <line
            key={`staff-line-${i}`}
            x1="12"
            y1={topLineY + i * lineGap}
            x2={width - 12}
            y2={topLineY + i * lineGap}
            stroke="var(--fretboard-fret)"
            strokeWidth="1.3"
          />
        ))}

        {/* Símbolo Clave de Sol (centrado sobre 2ª línea = Sol) */}
        <text
          x="18"
          y={topLineY + 3.45 * lineGap}
          fill="var(--text-color)"
          fontSize="52"
          fontFamily="serif"
          aria-hidden="true"
        >
          𝄞
        </text>
        <circle cx="34" cy={getY(4)} r="2.2" fill="var(--primary-color)" opacity="0.65" />

        {list.map((note, idx) => {
          const cx = singleNoteId ? width / 2 + 16 : leftPad + (idx + 0.5) * colWidth
          const cy = getY(note.pos)
          const isLit = note.id === activeNoteId || Boolean(singleNoteId)

          return (
            <g
              key={note.id}
              className={onSelectNote ? 'notation-clickable' : ''}
              onClick={() => onSelectNote && onSelectNote(note)}
            >
              {note.pos === 0 && (
                <line
                  x1={cx - 12}
                  y1={cy}
                  x2={cx + 12}
                  y2={cy}
                  stroke="var(--text-secondary)"
                  strokeWidth="1.4"
                />
              )}
              <ellipse
                cx={cx}
                cy={cy}
                rx="7.5"
                ry="5.5"
                transform={`rotate(-18 ${cx} ${cy})`}
                fill={isLit ? 'var(--primary-color)' : 'var(--text-color)'}
              />
              {/* Plica */}
              <line
                x1={note.pos < 6 ? cx + 6.5 : cx - 6.5}
                y1={cy}
                x2={note.pos < 6 ? cx + 6.5 : cx - 6.5}
                y2={note.pos < 6 ? cy - 26 : cy + 26}
                stroke={isLit ? 'var(--primary-color)' : 'var(--text-color)'}
                strokeWidth="1.6"
              />
              {!singleNoteId && (
                <text
                  x={cx}
                  y={height - 6}
                  textAnchor="middle"
                  fill={isLit ? 'var(--primary-color)' : 'var(--text-muted)'}
                  fontSize="9.5"
                  fontWeight={isLit ? '700' : '500'}
                >
                  {note.label.split(' ')[0]}
                </text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

export function TabReaderWidget() {
  const [activeIdx, setActiveIdx] = useState(0)
  const [selectedTech, setSelectedTech] = useState(TAB_TECHNIQUES[0])

  useEffect(() => () => stopPlayback(), [])

  const currentStep = TAB_RIFF_STEPS[activeIdx] || TAB_RIFF_STEPS[0]

  const getPositionsForStep = (step) => {
    const raw = step.type === 'chord' ? step.positions : [{ stringNumber: step.stringNumber, fret: step.fret }]
    return raw.map(p => {
      const str = GUITAR_STRINGS.find(s => s.number === p.stringNumber)
      const info = getNoteAtFret(str.openNote, p.fret)
      return {
        stringNumber: p.stringNumber,
        fret: p.fret,
        variant: 'primary',
        label: info.esName
      }
    })
  }

  const handleStepSelect = (step, idx) => {
    setActiveIdx(idx)
    if (step.type === 'chord') {
      const notes = step.positions.map(p => {
        const str = GUITAR_STRINGS.find(s => s.number === p.stringNumber)
        return getNoteAtFret(str.openNote, p.fret).fullNote
      })
      playChord(notes)
    } else {
      const str = GUITAR_STRINGS.find(s => s.number === step.stringNumber)
      playNote(getNoteAtFret(str.openNote, step.fret).fullNote, 0.8)
    }
  }

  const handlePlayRiff = () => {
    const notes = TAB_RIFF_STEPS.slice(0, 6).map(s => {
      const str = GUITAR_STRINGS.find(g => g.number === s.stringNumber)
      return getNoteAtFret(str.openNote, s.fret).fullNote
    })
    playSequence(notes, 300, (idx) => {
      if (idx >= 0) setActiveIdx(idx)
      else {
        setActiveIdx(6)
        const chordNotes = TAB_RIFF_STEPS[6].positions.map(p => {
          const str = GUITAR_STRINGS.find(g => g.number === p.stringNumber)
          return getNoteAtFret(str.openNote, p.fret).fullNote
        })
        playChord(chordNotes)
      }
    })
  }

  return (
    <div className="widget-box">
      <div className="widget-toggle-row" style={{ marginBottom: '10px' }}>
        <button type="button" className="audio-action-btn" onClick={handlePlayRiff}>
          🔊 Escuchar TAB completo
        </button>
        <span className="widget-inline-caption">
          Hacé clic en cualquier número del TAB para verlo en el mástil.
        </span>
      </div>

      <MiniTabSvg items={TAB_RIFF_STEPS} activeIndex={activeIdx} onSelectItem={handleStepSelect} />

      <p className="widget-summary">
        {currentStep.type === 'chord'
          ? <><strong>Acorde apilado ({currentStep.chordLabel}):</strong> los números alineados verticalmente se rasguean juntos.</>
          : <><strong>Nota individual:</strong> {currentStep.stringNumber}ª cuerda, {currentStep.fret === 0 ? 'al aire (0)' : `traste ${currentStep.fret}`}.</>}
      </p>

      <Fretboard
        maxFret={9}
        highlightedPositions={getPositionsForStep(currentStep)}
      />

      <div className="technique-dict">
        <div className="focus-section-label" style={{ marginTop: '12px' }}>Símbolos técnicos en TAB</div>
        <div className="widget-toggle-row">
          {TAB_TECHNIQUES.map(tech => (
            <button
              key={tech.id}
              type="button"
              className={selectedTech.id === tech.id ? 'pill-btn active' : 'pill-btn'}
              onClick={() => {
                setSelectedTech(tech)
                playGuitarTechnique(tech.id, tech.noteA, tech.noteB)
              }}
            >
              <code>{tech.symbol}</code> {tech.title.split(' ')[0]}
            </button>
          ))}
        </div>
        <p className="widget-summary" style={{ marginTop: '8px' }}>
          <strong>{selectedTech.title} ({selectedTech.symbol}):</strong> {selectedTech.desc}
        </p>
      </div>
    </div>
  )
}

export function StaffExplorerWidget() {
  const [filter, setFilter] = useState('all')
  const [selectedNote, setSelectedNote] = useState(STAFF_NOTES[4]) // Sol (2ª línea)

  useEffect(() => () => stopPlayback(), [])

  const visibleNotes = filter === 'lines'
    ? STAFF_NOTES.filter(n => n.kind === 'line')
    : filter === 'spaces'
      ? STAFF_NOTES.filter(n => n.kind === 'space')
      : STAFF_NOTES

  const handleSelectNote = (note) => {
    setSelectedNote(note)
    playNote(note.guitarNote, 0.9)
  }

  return (
    <div className="widget-box">
      <div className="widget-toggle-row" style={{ marginBottom: '10px' }}>
        <button type="button" className={filter === 'all' ? 'pill-btn active' : 'pill-btn'} onClick={() => setFilter('all')}>
          Todas (1ª posición)
        </button>
        <button type="button" className={filter === 'lines' ? 'pill-btn active' : 'pill-btn'} onClick={() => setFilter('lines')}>
          5 Líneas (Mi–Sol–Si–Re–Fa)
        </button>
        <button type="button" className={filter === 'spaces' ? 'pill-btn active' : 'pill-btn'} onClick={() => setFilter('spaces')}>
          4 Espacios (Fa–La–Do–Mi)
        </button>
        <button
          type="button"
          className="audio-action-btn"
          onClick={() => playSequence(STAFF_NOTES.slice(0, 8).map(n => n.guitarNote), 340, (idx) => {
            if (idx >= 0) setSelectedNote(STAFF_NOTES[idx])
          })}
        >
          🔊 Escuchar Do–Do
        </button>
      </div>

      <MiniStaffSvg
        notesToShow={visibleNotes}
        activeNoteId={selectedNote.id}
        onSelectNote={handleSelectNote}
      />

      <p className="widget-summary">
        <strong>{selectedNote.label}</strong> · {selectedNote.place} → en guitarra: <strong>{selectedNote.stringNumber}ª cuerda, {selectedNote.fret === 0 ? 'al aire' : `traste ${selectedNote.fret}`}</strong>.
      </p>

      <Fretboard
        maxFret={5}
        highlightedPositions={[
          {
            stringNumber: selectedNote.stringNumber,
            fret: selectedNote.fret,
            variant: 'primary',
            label: selectedNote.label.split(' ')[0]
          }
        ]}
      />
    </div>
  )
}
