import { useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Chord } from '@tonaljs/tonal'
import ChordDiagram from '../components/ChordDiagram'
import Fretboard from '../components/Fretboard'
import { startMetronomeLoop, stopPlayback } from '../utils/audioEngine'
import { useWakeLock } from '../utils/wakeLock'
import { toSpanishNote } from '../utils/musicNotes'
import {
  SPIDER_PATTERNS,
  SPIDER_START_FRETS,
  SPIDER_BAR_OPTIONS,
  PENTATONIC_KEYS,
  PENTATONIC_BOXES,
  buildSpiderPositions,
  buildPentatonicBoxPositions
} from '../data/practicePatterns'

const simpleChordsList = ['C', 'Cm', 'D', 'Dm', 'E', 'Em', 'F', 'Fm', 'G', 'Gm', 'A', 'Am', 'B', 'Bm']
const powerChordsList = ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5']
const spiderIds = SPIDER_PATTERNS.map(p => p.id)
const pentaIds = PENTATONIC_BOXES.map(b => b.id)

const modes = [
  { id: 'CHORDS', title: 'Acordes Clásicos' },
  { id: 'POWER_CHORDS', title: 'Power Chords' },
  { id: 'SPIDER', title: 'Ejercicios de Araña' },
  { id: 'PENTATONIC', title: 'Cajas Pentatónicas' }
]
const VALID_MODE_IDS = new Set(modes.map(m => m.id))
const VALID_PENTA_KEYS = new Set(PENTATONIC_KEYS.map(k => k.id))

const enToEs = {
  'C': 'Do Mayor', 'Cm': 'Do menor', 'C5': 'Do Quinta (Power)',
  'D': 'Re Mayor', 'Dm': 'Re menor', 'D5': 'Re Quinta (Power)',
  'E': 'Mi Mayor', 'Em': 'Mi menor', 'E5': 'Mi Quinta (Power)',
  'F': 'Fa Mayor', 'Fm': 'Fa menor', 'F5': 'Fa Quinta (Power)',
  'G': 'Sol Mayor', 'Gm': 'Sol menor', 'G5': 'Sol Quinta (Power)',
  'A': 'La Mayor', 'Am': 'La menor', 'A5': 'La Quinta (Power)',
  'B': 'Si Mayor', 'Bm': 'Si menor', 'B5': 'Si Quinta (Power)'
}

function getPool(mode, selectedChords) {
  if (mode === 'CHORDS') return selectedChords
  if (mode === 'POWER_CHORDS') return powerChordsList
  if (mode === 'SPIDER') return spiderIds
  if (mode === 'PENTATONIC') return pentaIds
  return []
}

function pickRandomItem(pool, exclude) {
  if (pool.length === 0) return '-'
  if (pool.length === 1) return pool[0]

  let item = exclude
  while (item === exclude) {
    item = pool[Math.floor(Math.random() * pool.length)]
  }
  return item
}

export default function Practice() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [practiceMode, setPracticeMode] = useState(() => {
    const paramMode = searchParams.get('mode')
    return VALID_MODE_IDS.has(paramMode) ? paramMode : 'CHORDS'
  })

  const [isPlaying, setIsPlaying] = useState(false)
  const [bpm, setBpm] = useState(60)

  // Configuradores visuales y de atril
  const [selectedChords, setSelectedChords] = useState(simpleChordsList)
  const [showHints, setShowHints] = useState(true)
  const [showNext, setShowNext] = useState(true)
  const [showDiagram, setShowDiagram] = useState(true)
  const [showFretboardGuide, setShowFretboardGuide] = useState(true)
  const [useCountIn, setUseCountIn] = useState(true)

  // Parámetros de Araña y Pentatónica (REQ-08)
  const [spiderStartFret, setSpiderStartFret] = useState(5)
  const [spiderBars, setSpiderBars] = useState(2)
  const [pentatonicKey, setPentatonicKey] = useState(() => {
    const paramKey = searchParams.get('key')
    return VALID_PENTA_KEYS.has(paramKey) ? paramKey : 'Em'
  })

  const [items, setItems] = useState({ current: '-', next: '-' })
  const [beatState, setBeatState] = useState({
    beatIndex: -1,
    barIndex: 0,
    isCountIn: false,
    countInRemaining: 0
  })
  const [chordWarning, setChordWarning] = useState('')

  useWakeLock(isPlaying)

  // Reloj Maestro del metrónomo (Web Audio lookahead en audioEngine)
  useEffect(() => {
    if (!isPlaying) return undefined
    const safeBpm = Number(bpm) >= 1 ? Number(bpm) : 60
    const pool = getPool(practiceMode, selectedChords)
    const barsPerItem = practiceMode === 'SPIDER' ? spiderBars : 1

    const stopLoop = startMetronomeLoop({
      bpm: safeBpm,
      beatsPerBar: 4,
      countInBars: useCountIn ? 1 : 0,
      onBeat: (payload) => {
        setBeatState({
          beatIndex: payload.beatIndex,
          barIndex: payload.barIndex,
          isCountIn: payload.isCountIn,
          countInRemaining: payload.countInRemaining
        })
      },
      onBarChange: ({ barIndex }) => {
        if (barIndex === 0) {
          if (!useCountIn) return
        } else if (barIndex % barsPerItem !== 0) {
          return
        }
        setItems(prev => ({
          current: prev.next,
          next: pickRandomItem(pool, prev.next)
        }))
      }
    })

    return () => stopLoop()
  }, [isPlaying, bpm, practiceMode, selectedChords, useCountIn, spiderBars])

  useEffect(() => () => stopPlayback(), [])

  const handleModeChange = (modeId) => {
    stopPlayback()
    setPracticeMode(modeId)
    setIsPlaying(false)
    setChordWarning('')
    setBeatState({ beatIndex: -1, barIndex: 0, isCountIn: false, countInRemaining: 0 })
    setItems({ current: '-', next: '-' })
    setSearchParams(modeId === 'PENTATONIC' ? { mode: modeId, key: pentatonicKey } : { mode: modeId }, { replace: true })
  }

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      stopPlayback()
      setIsPlaying(false)
      setBeatState({ beatIndex: -1, barIndex: 0, isCountIn: false, countInRemaining: 0 })
      setItems({ current: '-', next: '-' })
    } else {
      const safeBpm = Number(bpm) >= 1 ? Number(bpm) : 60
      if (bpm !== safeBpm) setBpm(safeBpm)
      const pool = getPool(practiceMode, selectedChords)
      const first = pickRandomItem(pool, null)
      const second = pickRandomItem(pool, first)
      setChordWarning('')
      if (useCountIn) {
        setItems({ current: '-', next: first })
        setBeatState({ beatIndex: -1, barIndex: 0, isCountIn: true, countInRemaining: 4 })
      } else {
        setItems({ current: first, next: second })
        setBeatState({ beatIndex: 0, barIndex: 0, isCountIn: false, countInRemaining: 0 })
      }
      setIsPlaying(true)
    }
  }, [isPlaying, bpm, practiceMode, selectedChords, useCountIn])

  // Atajo de teclado: Espacio para iniciar/detener manos libres
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code !== 'Space') return
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A') {
        return
      }
      e.preventDefault()
      togglePlay()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [togglePlay])

  const handleToggleChord = (c) => {
    if (selectedChords.includes(c)) {
      if (selectedChords.length <= 2) {
        setChordWarning('Debés dejar activos al menos 2 acordes para practicar cambios.')
        return
      }
      setChordWarning('')
      setSelectedChords(selectedChords.filter(x => x !== c))
    } else {
      setChordWarning('')
      setSelectedChords([...selectedChords, c])
    }
  }

  const currentItem = items.current
  const nextItem = items.next
  const isCountingIn = isPlaying && beatState.isCountIn && currentItem === '-'

  const spiderBarInCycle = isCountingIn ? 0 : (beatState.barIndex % spiderBars)
  const spiderStringNumber = 6 - spiderBarInCycle
  const spiderPatternForBoard = practiceMode === 'SPIDER'
    ? (currentItem !== '-' ? currentItem : (isCountingIn && nextItem !== '-' ? nextItem : null))
    : null
  const spiderStepIndex = isCountingIn ? 0 : (beatState.beatIndex >= 0 ? beatState.beatIndex : 0)

  const spiderGuide = spiderPatternForBoard
    ? buildSpiderPositions(spiderPatternForBoard, spiderStartFret, spiderStringNumber, spiderStepIndex)
    : null

  const nextSpiderPattern = practiceMode === 'SPIDER' && nextItem !== '-'
    ? SPIDER_PATTERNS.find(p => p.id === nextItem)
    : null

  const pentaGuide = practiceMode === 'PENTATONIC' && currentItem !== '-'
    ? buildPentatonicBoxPositions(currentItem, pentatonicKey)
    : null

  const formatItemDisplay = (val) => {
    if (val === '-') return '—'
    if (practiceMode === 'PENTATONIC') {
      const box = PENTATONIC_BOXES.find(b => b.id === val)
      return box ? box.title : val
    }
    return val
  }

  return (
    <div className="practice-container">
      <div className="practice-topbar">
        <div>
          <h1 className="library-title">Gimnasio</h1>
          <p className="library-subtitle">
            Practicá acordes, power chords, arañas o cajas pentatónicas con metrónomo y lectura a distancia.
          </p>
        </div>

        {/* SELECTOR DE MODO DE JUEGO */}
        <div className="practice-mode-tabs" role="tablist" aria-label="Disciplinas del gimnasio">
          {modes.map(mode => (
            <button
              key={mode.id}
              type="button"
              role="tab"
              aria-selected={practiceMode === mode.id}
              onClick={() => handleModeChange(mode.id)}
              className={`practice-mode-btn ${practiceMode === mode.id ? 'active' : ''}`}
            >
              {mode.title}
            </button>
          ))}
        </div>
      </div>

      <div className="practice-dashboard">
        {/* Panel Izquierdo de Relojería y Settings */}
        <aside className="practice-settings-panel">
          <div className="practice-controls">
            <div className="control-group">
              <label htmlFor="practice-bpm-input">Metrónomo (BPM)</label>
              <div className="speed-selector">
                <button type="button" disabled={isPlaying} onClick={() => setBpm(Math.max(1, (Number(bpm) || 60) - 1))} aria-label="Bajar BPM">-</button>

                <div className="bpm-input-box">
                  <input
                    id="practice-bpm-input"
                    type="number"
                    disabled={isPlaying}
                    value={bpm}
                    onChange={(e) => {
                      const val = e.target.value === '' ? '' : Math.max(1, Number(e.target.value))
                      setBpm(val)
                    }}
                    onBlur={(e) => {
                      if (e.target.value === '' || Number(e.target.value) < 1) setBpm(60)
                    }}
                    className="bpm-input"
                  />
                  <span className="bpm-unit">BPM</span>
                </div>

                <button type="button" disabled={isPlaying} onClick={() => setBpm(bpm === '' ? 2 : Number(bpm) + 1)} aria-label="Subir BPM">+</button>
              </div>
            </div>
            <div className="practice-play-col">
              <button
                type="button"
                className={`play-btn master-play ${isPlaying ? 'stop' : ''}`}
                onClick={togglePlay}
              >
                {isPlaying ? '⏹ Detener' : '▶️ Iniciar'}
              </button>
              <span className="shortcut-hint">Atajo: Espacio</span>
            </div>
          </div>

          <div className="advanced-settings">
            <h3>Parámetros de disciplina</h3>

            {practiceMode === 'CHORDS' && (
              <div className="settings-block">
                <h4 className="settings-subheading">Acordes permitidos</h4>
                <div className="chords-grid">
                  {simpleChordsList.map(chord => (
                    <label key={chord} className={`chord-checkbox ${selectedChords.includes(chord) ? 'active' : ''}`}>
                      <input type="checkbox" checked={selectedChords.includes(chord)} onChange={() => handleToggleChord(chord)} disabled={isPlaying} className="sr-only-input" />
                      {chord}
                    </label>
                  ))}
                </div>
                {chordWarning && (
                  <div className="inline-alert warn" role="status">
                    <span>{chordWarning}</span>
                    <button
                      type="button"
                      className="inline-alert-close"
                      onClick={() => setChordWarning('')}
                      aria-label="Cerrar aviso"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            )}

            {practiceMode === 'SPIDER' && (
              <>
                <div className="settings-block">
                  <h4 className="settings-subheading">Traste de inicio</h4>
                  <div className="practice-pill-row">
                    {SPIDER_START_FRETS.map(fret => (
                      <button
                        key={fret}
                        type="button"
                        disabled={isPlaying}
                        onClick={() => setSpiderStartFret(fret)}
                        className={`practice-mode-btn ${spiderStartFret === fret ? 'active' : ''}`}
                      >
                        Traste {fret}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="settings-block">
                  <h4 className="settings-subheading">Compases por araña</h4>
                  <div className="practice-pill-row">
                    {SPIDER_BAR_OPTIONS.map(bars => (
                      <button
                        key={bars}
                        type="button"
                        disabled={isPlaying}
                        onClick={() => setSpiderBars(bars)}
                        className={`practice-mode-btn ${spiderBars === bars ? 'active' : ''}`}
                      >
                        {bars} {bars === 1 ? 'compás' : 'compases'}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {practiceMode === 'PENTATONIC' && (
              <div className="settings-block">
                <h4 className="settings-subheading">Tonalidad menor</h4>
                <div className="practice-pill-row">
                  {PENTATONIC_KEYS.map(k => (
                    <button
                      key={k.id}
                      type="button"
                      disabled={isPlaying}
                      onClick={() => {
                        setPentatonicKey(k.id)
                        setSearchParams({ mode: 'PENTATONIC', key: k.id }, { replace: true })
                      }}
                      className={`practice-mode-btn ${pentatonicKey === k.id ? 'active' : ''}`}
                    >
                      {k.id}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="settings-block">
              <h4 className="settings-subheading">Opciones de atril y visión</h4>
              <div className="checkboxes-toggles">
                <label>
                  <input type="checkbox" checked={useCountIn} onChange={e => setUseCountIn(e.target.checked)} disabled={isPlaying} />
                  Cuenta previa (1 compás)
                </label>

                {(practiceMode === 'CHORDS' || practiceMode === 'POWER_CHORDS') && (
                  <>
                    <label><input type="checkbox" checked={showDiagram} onChange={e => setShowDiagram(e.target.checked)} disabled={isPlaying} /> Dibujar diagrama del mástil</label>
                    <label><input type="checkbox" checked={showHints} onChange={e => setShowHints(e.target.checked)} disabled={isPlaying} /> Mostrar notas del acorde</label>
                  </>
                )}

                {(practiceMode === 'SPIDER' || practiceMode === 'PENTATONIC') && (
                  <label>
                    <input type="checkbox" checked={showFretboardGuide} onChange={e => setShowFretboardGuide(e.target.checked)} disabled={isPlaying} />
                    Mostrar guía en el diapasón
                  </label>
                )}

                <label><input type="checkbox" checked={showNext} onChange={e => setShowNext(e.target.checked)} disabled={isPlaying} /> Anticipar ejercicio siguiente</label>
              </div>
            </div>
          </div>
        </aside>

        {/* Panel Derecho: Visor de Juego Óptico */}
        <section className={`chord-screen ${isPlaying ? 'active-screen' : ''}`}>
          {/* Indicador visual de pulso (1 - 2 - 3 - 4) */}
          <div className="practice-beat-strip" aria-label="Pulso del metrónomo">
            {[0, 1, 2, 3].map(idx => {
              const isLit = isPlaying && beatState.beatIndex === idx
              const isFirst = idx === 0
              return (
                <span
                  key={idx}
                  className={`practice-beat-dot ${isFirst ? 'accent' : ''} ${isLit ? (beatState.isCountIn ? 'lit-countin' : 'lit') : ''}`}
                >
                  {idx + 1}
                </span>
              )
            })}
            {isCountingIn && (
              <span className="practice-countin-tag">Preparate...</span>
            )}
          </div>

          <div className="main-chord">
            <h3>
              {isCountingIn
                ? 'Cuenta previa'
                : practiceMode === 'SPIDER'
                  ? 'Ejecutá esta araña'
                  : practiceMode === 'PENTATONIC'
                    ? `Pentatónica · ${PENTATONIC_KEYS.find(k => k.id === pentatonicKey)?.label || pentatonicKey}`
                    : 'Acorde activo'}
            </h3>

            <div className={`chord-huge ${isCountingIn ? 'countin' : currentItem === '-' ? 'waiting' : (practiceMode === 'SPIDER' || practiceMode === 'PENTATONIC') ? 'spider' : 'active-chord'}`}>
              {isCountingIn
                ? beatState.countInRemaining
                : currentItem !== '-'
                  ? formatItemDisplay(currentItem)
                  : 'Listo para empezar'}
            </div>

            <div className="chord-english">
              {(practiceMode === 'CHORDS' || practiceMode === 'POWER_CHORDS') && currentItem !== '-' ? enToEs[currentItem] : ''}
              {spiderGuide && (
                isCountingIn
                  ? `Prepará el dedo ${spiderGuide.activeFinger} en traste ${spiderGuide.activeFret} (${spiderGuide.stringLabel})`
                  : `${spiderGuide.stringLabel} · ${spiderGuide.rangeLabel}${spiderBars > 1 ? ` · Compás ${spiderBarInCycle + 1}/${spiderBars}` : ''}`
              )}
              {pentaGuide ? `${pentaGuide.keyLabel} · Trastes ${pentaGuide.minFret}–${pentaGuide.maxFret} (tónica en verde)` : ''}
            </div>

            {spiderGuide && (
              <div className="spider-sequence-strip" aria-label="Orden de dedos paso a paso">
                {spiderGuide.fingers.map((finger, idx) => {
                  const isCurrent = !isCountingIn && idx === spiderGuide.activeStepIndex
                  const isDone = !isCountingIn && idx < spiderGuide.activeStepIndex
                  const isPreviewStart = isCountingIn && idx === 0
                  return (
                    <div key={`${finger}-${idx}`} className="spider-step-wrap">
                      <span
                        className={`spider-step-chip ${isCurrent ? 'active' : ''} ${isDone ? 'done' : ''} ${isPreviewStart ? 'preview' : ''}`}
                      >
                        <span className="spider-step-order">{idx + 1}º</span>
                        <strong>Dedo {finger}</strong>
                      </span>
                      {idx < spiderGuide.fingers.length - 1 && (
                        <span className="spider-step-arrow" aria-hidden="true">→</span>
                      )}
                    </div>
                  )
                })}
              </div>
            )}

            {showDiagram && currentItem !== '-' && (practiceMode === 'CHORDS' || practiceMode === 'POWER_CHORDS') && (
              <ChordDiagram chordName={currentItem} />
            )}

            {showHints && currentItem !== '-' && (practiceMode === 'CHORDS' || practiceMode === 'POWER_CHORDS') && (
              <div className="chord-notes-hint">
                <strong>{practiceMode === 'POWER_CHORDS' ? 'Notas de la quinta:' : 'Notas del acorde:'} </strong>
                {Chord.get(currentItem).notes.map(n => `${toSpanishNote(n)} (${n})`).join(' · ')}
              </div>
            )}

            {showFretboardGuide && spiderGuide && (
              <div className="practice-fretboard-box">
                <Fretboard
                  maxFret={12}
                  interactive={false}
                  targetStringNumber={spiderGuide.stringNumber}
                  highlightedPositions={spiderGuide.positions}
                />
              </div>
            )}

            {showFretboardGuide && pentaGuide && (
              <div className="practice-fretboard-box">
                <Fretboard
                  maxFret={pentaGuide.boardMaxFret}
                  interactive={false}
                  highlightedPositions={pentaGuide.positions}
                />
              </div>
            )}
          </div>

          {showNext && (
            <div className="next-chord">
              <h4>{isCountingIn ? 'Primera araña / ejercicio' : 'A continuación'}</h4>
              {nextSpiderPattern ? (
                <div className="spider-next-strip">
                  {nextSpiderPattern.fingers.map((finger, idx) => (
                    <span key={`next-${finger}-${idx}`} className="spider-next-chip-wrap">
                      <span className={`spider-next-chip ${idx === 0 ? 'first' : ''}`}>{finger}</span>
                      {idx < nextSpiderPattern.fingers.length - 1 && (
                        <span className="spider-step-arrow" aria-hidden="true">→</span>
                      )}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="chord-medium">{formatItemDisplay(nextItem)}</div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
