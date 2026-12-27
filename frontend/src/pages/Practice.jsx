import { useState, useEffect, useRef } from 'react'
import { Chord } from '@tonaljs/tonal'
import ChordDiagram from '../components/ChordDiagram'

let audioCtx = null
const playClick = (isAccent = false) => {
  try {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume()
    }
    const osc = audioCtx.createOscillator()
    const gainNode = audioCtx.createGain()

    osc.connect(gainNode)
    gainNode.connect(audioCtx.destination)

    osc.type = 'square'
    osc.frequency.setValueAtTime(isAccent ? 1200 : 800, audioCtx.currentTime)

    gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05)

    osc.start()
    osc.stop(audioCtx.currentTime + 0.05)
  } catch {
    console.log('AudioContext not supported or active yet')
  }
}

// -- DICCIONARIOS DE NUESTROS "4 MODOS DEPORTIVOS" --
const simpleChordsList = ['C', 'Cm', 'D', 'Dm', 'E', 'Em', 'F', 'Fm', 'G', 'Gm', 'A', 'Am', 'B', 'Bm']
const powerChordsList = ['C5', 'D5', 'E5', 'F5', 'G5', 'A5', 'B5']
const spiderList = ['🕷️ 1-2-3-4', '🕷️ 1-3-2-4', '🕷️ 1-4-3-2', '🕷️ 1-2-4-3', '🕷️ 4-3-2-1', '🕷️ 4-2-3-1', '🕷️ 2-1-3-4', '🕷️ 3-1-2-4']
const pentaList = ['🎸 Caja 1 (Raíz)', '🎸 Caja 2', '🎸 Caja 3', '🎸 Caja 4', '🎸 Caja 5']

const modes = [
  { id: 'CHORDS', title: 'Acordes Clásicos' },
  { id: 'POWER_CHORDS', title: 'Power Chords' },
  { id: 'SPIDER', title: 'Ejercicios de Araña' },
  { id: 'PENTATONIC', title: 'Cajas Pentatónicas' }
]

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
  if (mode === 'SPIDER') return spiderList
  if (mode === 'PENTATONIC') return pentaList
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
  const [practiceMode, setPracticeMode] = useState('CHORDS')

  const [isPlaying, setIsPlaying] = useState(false)
  const [bpm, setBpm] = useState(60)

  // -- CONFIGURADORES VISUALES --
  const [selectedChords, setSelectedChords] = useState(simpleChordsList)
  const [showHints, setShowHints] = useState(true)
  const [showNext, setShowNext] = useState(true)
  const [showDiagram, setShowDiagram] = useState(true)

  const [items, setItems] = useState({ current: '-', next: '-' })
  const tickRef = useRef(0)

  // Reloj Maestro del metrónomo
  useEffect(() => {
    if (!isPlaying) return
    const safeBpm = Number(bpm) >= 1 ? Number(bpm) : 60
    const pool = getPool(practiceMode, selectedChords)

    const timer = setInterval(() => {
      tickRef.current += 1
      const isAccent = tickRef.current % 4 === 0
      playClick(isAccent)
      if (isAccent) {
        setItems(prev => ({
          current: prev.next,
          next: pickRandomItem(pool, prev.next)
        }))
      }
    }, (60 / safeBpm) * 1000)

    return () => clearInterval(timer)
  }, [isPlaying, bpm, practiceMode, selectedChords])

  const handleModeChange = (modeId) => {
    setPracticeMode(modeId)
    setIsPlaying(false)
    tickRef.current = 0
    setItems({ current: '-', next: '-' })
  }

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false)
      tickRef.current = 0
      setItems({ current: '-', next: '-' })
    } else {
      const safeBpm = Number(bpm) >= 1 ? Number(bpm) : 60
      if (bpm !== safeBpm) setBpm(safeBpm)
      const pool = getPool(practiceMode, selectedChords)
      const first = pickRandomItem(pool, null)
      const second = pickRandomItem(pool, first)
      tickRef.current = 0
      setItems({ current: first, next: second })
      playClick(true)
      setIsPlaying(true)
    }
  }

  const handleToggleChord = (c) => {
    if (selectedChords.includes(c)) {
      if (selectedChords.length <= 2) {
        alert('¡Cuidado! Debes dejar activos al menos 2 acordes.')
        return
      }
      setSelectedChords(selectedChords.filter(x => x !== c))
    } else {
      setSelectedChords([...selectedChords, c])
    }
  }

  const currentItem = items.current
  const nextItem = items.next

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
            <button
              type="button"
              className={`play-btn master-play ${isPlaying ? 'stop' : ''}`}
              onClick={togglePlay}
            >
              {isPlaying ? '⏹ Detener' : '▶️ Iniciar'}
            </button>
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
              </div>
            )}

            {(practiceMode === 'CHORDS' || practiceMode === 'POWER_CHORDS') && (
              <div className="settings-block">
                <h4 className="settings-subheading">Filtros de visión</h4>
                <div className="checkboxes-toggles">
                  <label><input type="checkbox" checked={showDiagram} onChange={e => setShowDiagram(e.target.checked)} disabled={isPlaying} /> Dibujar diagrama del mástil</label>
                  <label><input type="checkbox" checked={showHints} onChange={e => setShowHints(e.target.checked)} disabled={isPlaying} /> Mostrar notas del acorde</label>
                  <label><input type="checkbox" checked={showNext} onChange={e => setShowNext(e.target.checked)} disabled={isPlaying} /> Anticipar el acorde siguiente</label>
                </div>
              </div>
            )}

            {(practiceMode === 'SPIDER' || practiceMode === 'PENTATONIC') && (
              <div className="settings-block">
                <h4 className="settings-subheading">Filtros de visión</h4>
                <div className="checkboxes-toggles">
                  <label><input type="checkbox" checked={showNext} onChange={e => setShowNext(e.target.checked)} disabled={isPlaying} /> Anticipar ejercicio siguiente</label>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Panel Derecho: Visor de Juego Óptico */}
        <section className={`chord-screen ${isPlaying ? 'active-screen' : ''}`}>
          <div className="main-chord">
            <h3>{practiceMode === 'SPIDER' ? 'Ejecutá esta araña' : practiceMode === 'PENTATONIC' ? 'Tocá sobre esta caja' : 'Acorde activo'}</h3>

            <div className={`chord-huge ${currentItem === '-' ? 'waiting' : practiceMode === 'SPIDER' ? 'spider' : 'active-chord'}`}>
              {currentItem !== '-' ? currentItem : 'Listo para empezar'}
            </div>

            <div className="chord-english">
              {(practiceMode === 'CHORDS' || practiceMode === 'POWER_CHORDS') && currentItem !== '-' ? enToEs[currentItem] : ''}
            </div>

            {showDiagram && currentItem !== '-' && (practiceMode === 'CHORDS' || practiceMode === 'POWER_CHORDS') && (
              <ChordDiagram chordName={currentItem} />
            )}

            {showHints && currentItem !== '-' && (practiceMode === 'CHORDS' || practiceMode === 'POWER_CHORDS') && (
              <div className="chord-notes-hint">
                <strong>{practiceMode === 'POWER_CHORDS' ? 'Notas de la quinta:' : 'Notas del acorde:'} </strong>
                {Chord.get(currentItem).notes.join(' · ')}
              </div>
            )}
          </div>

          {showNext && (
            <div className="next-chord">
              <h4>A continuación</h4>
              <div className="chord-medium">{nextItem !== '-' ? nextItem : '—'}</div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
