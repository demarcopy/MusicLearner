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
      <div className="theory-header" style={{ paddingBottom: '0px' }}>
        <h2 style={{ fontSize: '1.75rem', marginBottom: '6px' }}>🎸 Gimnasio Multidisciplinario</h2>
        <p className="helper-text">Seleccioná una disciplina para practicar acordes, power chords, arañas o cajas pentatónicas con metrónomo.</p>
      </div>

      {/* SELECTOR DE MODO DE JUEGO */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '14px', flexWrap: 'wrap' }}>
        {modes.map(mode => (
          <button
            key={mode.id}
            onClick={() => handleModeChange(mode.id)}
            style={{
              padding: '8px 16px', borderRadius: '8px', fontSize: '0.88rem', fontWeight: '600', border: '1px solid', cursor: 'pointer', transition: 'all 0.15s',
              backgroundColor: practiceMode === mode.id ? 'var(--primary-color)' : 'var(--card-bg)',
              color: practiceMode === mode.id ? 'var(--primary-on)' : 'var(--text-secondary)',
              borderColor: practiceMode === mode.id ? 'var(--primary-color)' : 'var(--border-subtle)'
            }}
          >
            {mode.title}
          </button>
        ))}
      </div>

      <div className="practice-dashboard">

        {/* Panel Izquierdo de Relojería y Settings */}
        <div className="practice-settings-panel">

          <div className="practice-controls">
            <div className="control-group">
              <label>Impulsos de Metrónomo:</label>
              <div className="speed-selector" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button disabled={isPlaying} onClick={() => setBpm(Math.max(1, (Number(bpm) || 60) - 1))}>-</button>

                <div style={{ display: 'flex', alignItems: 'center', background: 'var(--surface-color)', border: '1px solid var(--border-subtle)', borderRadius: '7px', padding: '4px 10px' }}>
                  <input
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
                    style={{
                      width: '54px',
                      textAlign: 'center',
                      fontSize: '1.05rem',
                      backgroundColor: 'transparent',
                      color: 'var(--text-color)',
                      border: 'none',
                      padding: '2px',
                      outline: 'none',
                      fontWeight: 'bold'
                    }}
                  />
                  <span style={{ color: 'var(--text-muted)', marginLeft: '4px', fontWeight: '600', fontSize: '0.82rem' }}>BPM</span>
                </div>

                <button disabled={isPlaying} onClick={() => setBpm(bpm === '' ? 2 : Number(bpm) + 1)}>+</button>
              </div>
            </div>
            <button
              className={`play-btn master-play ${isPlaying ? 'stop' : ''}`}
              onClick={togglePlay}
            >
              {isPlaying ? '⏹ Detener Reloj' : '▶️ Iniciar'}
            </button>
          </div>

          <div className="advanced-settings">
            <h3>⚙️ Parámetros de Disciplina</h3>

            {practiceMode === 'CHORDS' && (
              <>
                <h4 style={{ color: '#1DB954', marginTop: '20px' }}>Acordes Permitidos:</h4>
                <div className="chords-grid">
                  {simpleChordsList.map(chord => (
                    <label key={chord} className={`chord-checkbox ${selectedChords.includes(chord) ? 'active' : ''}`}>
                      <input type="checkbox" checked={selectedChords.includes(chord)} onChange={() => handleToggleChord(chord)} disabled={isPlaying} style={{ display: 'none' }} />
                      {chord}
                    </label>
                  ))}
                </div>
              </>
            )}

            {(practiceMode === 'CHORDS' || practiceMode === 'POWER_CHORDS') && (
              <>
                <h4 style={{ color: '#1DB954', marginTop: '20px' }}>Filtros de Visión:</h4>
                <div className="checkboxes-toggles">
                  <label><input type="checkbox" checked={showDiagram} onChange={e => setShowDiagram(e.target.checked)} disabled={isPlaying} /> Dibujar Tablatura del Mástil</label>
                  <label><input type="checkbox" checked={showHints} onChange={e => setShowHints(e.target.checked)} disabled={isPlaying} /> Pistas Numéricas Tonal.js</label>
                  <label><input type="checkbox" checked={showNext} onChange={e => setShowNext(e.target.checked)} disabled={isPlaying} /> Ojo Anticipador de &quot;Siguiente&quot;</label>
                </div>
              </>
            )}

            {(practiceMode === 'SPIDER' || practiceMode === 'PENTATONIC') && (
              <>
                <h4 style={{ color: '#1DB954', marginTop: '20px' }}>Filtros de Visión:</h4>
                <div className="checkboxes-toggles">
                  <label><input type="checkbox" checked={showNext} onChange={e => setShowNext(e.target.checked)} disabled={isPlaying} /> Ojo Anticipador de Pantalla</label>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Panel Derecho: Visor de Juego Óptico */}
        <div className={`chord-screen ${isPlaying ? 'active-screen' : ''}`}>

          <div className="main-chord">
            <h3>{practiceMode === 'SPIDER' ? 'Ejecuta esta Araña' : practiceMode === 'PENTATONIC' ? 'Fase sobre esta Escala' : 'Acorde Central Obligatorio'}</h3>

            <div className="chord-huge" style={{
              fontSize: currentItem === '-' ? '3.5rem' : (practiceMode === 'SPIDER' ? '4.5rem' : '7rem'),
              whiteSpace: 'normal',
              wordBreak: 'break-word'
            }}>
              {currentItem !== '-' ? currentItem : 'Aguardando...'}
            </div>

            <div className="chord-english">
              {(practiceMode === 'CHORDS' || practiceMode === 'POWER_CHORDS') && currentItem !== '-' ? enToEs[currentItem] : ''}
            </div>

            {showDiagram && currentItem !== '-' && (practiceMode === 'CHORDS' || practiceMode === 'POWER_CHORDS') && (
              <ChordDiagram chordName={currentItem} />
            )}

            {showHints && currentItem !== '-' && (practiceMode === 'CHORDS' || practiceMode === 'POWER_CHORDS') && (
              <div className="chord-notes-hint">
                <strong style={{ color: '#444' }}>{practiceMode === 'POWER_CHORDS' ? 'Cuerdas a apretar:' : 'Notas de piano:'} </strong>
                {Chord.get(currentItem).notes.join(' - ')}
              </div>
            )}
          </div>

          {showNext && (
            <div className="next-chord">
              <h4>A continuación...</h4>
              <div className="chord-medium">{nextItem !== '-' ? nextItem : '-'}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
