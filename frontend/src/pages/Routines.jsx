import { useState, useEffect, useRef } from 'react'
import { getRoutines, createRoutine, deleteRoutine } from '../services/routinesService'
import { isBackendOnline } from '../services/api'

const defaultRoutines = [
  {
    id: 'd1',
    name: 'Rutina del Principiante Rockstar',
    type: 'DEFAULT',
    exercises: [
      { name: '🕷️ Ejercicios de Araña (Calentamiento)', durationMinutes: 5 },
      { name: '🎸 Práctica de Power Chords en Gimnasio', durationMinutes: 10 },
      { name: '🎵 Tocar tu Canción Favorita sin detenerte', durationMinutes: 15 }
    ]
  },
  {
    id: 'd2',
    name: 'Técnica de Solos y Escalas',
    type: 'DEFAULT',
    exercises: [
      { name: '🖐️ Estiramiento de Dedos (Lento)', durationMinutes: 3 },
      { name: '🎼 Escala Pentatónica Arriba y Abajo con Metrónomo', durationMinutes: 10 },
      { name: '🔥 Improvisación (Soloing Backing Track)', durationMinutes: 15 }
    ]
  }
]

export default function Routines() {
  const [view, setView] = useState('DASHBOARD')

  const [dbRoutines, setDbRoutines] = useState([])
  const [loading, setLoading] = useState(true)
  const [online, setOnline] = useState(false)

  // -- ESTADOS DEL CONSTRUCTOR (BUILDER) --
  const [newRoutineName, setNewRoutineName] = useState('')
  const [newExercises, setNewExercises] = useState([])
  const [currentExName, setCurrentExName] = useState('')
  const [currentExDuration, setCurrentExDuration] = useState(5)

  // -- ESTADOS DEL REPRODUCTOR (PLAYER) --
  const [activeRoutine, setActiveRoutine] = useState(null)
  const [playerState, setPlayerState] = useState({ exerciseIndex: 0, timeLeft: 0 })
  const [isPaused, setIsPaused] = useState(false)
  const timerRef = useRef(null)

  const isFinished = Boolean(activeRoutine && playerState.exerciseIndex >= activeRoutine.exercises.length)

  useEffect(() => {
    if (view !== 'DASHBOARD') return
    let active = true
    async function fetchRoutines() {
      const data = await getRoutines()
      if (!active) return
      setDbRoutines(data)
      setOnline(isBackendOnline())
      setLoading(false)
    }
    fetchRoutines()
    return () => { active = false }
  }, [view])

  // -- LÓGICA DEL CONSTRUCTOR --
  const addExerciseToBuilder = () => {
    const duration = Number(currentExDuration)
    if (!currentExName.trim() || !Number.isFinite(duration) || duration <= 0) return
    setNewExercises(prev => [...prev, { name: currentExName.trim(), durationMinutes: Math.floor(duration) }])
    setCurrentExName('')
    setCurrentExDuration(5)
  }

  const saveRoutineToDB = async () => {
    if (!newRoutineName.trim() || newExercises.length === 0) return

    try {
      const saved = await createRoutine({
        name: newRoutineName.trim(),
        exercises: newExercises
      })
      setOnline(isBackendOnline())
      setDbRoutines(prev => [saved, ...prev])
      setNewRoutineName('')
      setNewExercises([])
      setView('DASHBOARD')
    } catch (err) {
      console.error('Error guardando rutina: ', err)
    }
  }

  const deleteCustomRoutine = async (id) => {
    if (window.confirm('¿Seguro quieres borrar esta rutina?')) {
      try {
        await deleteRoutine(id)
        setOnline(isBackendOnline())
        setDbRoutines(prev => prev.filter(r => r.id !== id))
      } catch (err) {
        console.error('Error borrando rutina: ', err)
      }
    }
  }

  // -- LÓGICA DEL REPRODUCTOR --
  const startRoutine = (routine) => {
    if (routine.exercises.length === 0) return
    setActiveRoutine(routine)
    setPlayerState({
      exerciseIndex: 0,
      timeLeft: routine.exercises[0].durationMinutes * 60
    })
    setIsPaused(false)
    setView('PLAYER')
  }

  useEffect(() => {
    if (view !== 'PLAYER' || isPaused || !activeRoutine || isFinished) return

    timerRef.current = setInterval(() => {
      setPlayerState(prev => {
        if (prev.timeLeft > 1) {
          return { ...prev, timeLeft: prev.timeLeft - 1 }
        }
        if (prev.exerciseIndex < activeRoutine.exercises.length - 1) {
          const nextIndex = prev.exerciseIndex + 1
          return {
            exerciseIndex: nextIndex,
            timeLeft: activeRoutine.exercises[nextIndex].durationMinutes * 60
          }
        }
        return {
          exerciseIndex: activeRoutine.exercises.length,
          timeLeft: 0
        }
      })
    }, 1000)

    return () => clearInterval(timerRef.current)
  }, [view, isPaused, activeRoutine, isFinished])

  const formatTime = (totalSeconds) => {
    const m = Math.floor(totalSeconds / 60)
    const s = totalSeconds % 60
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  const skipExercise = () => {
    if (!activeRoutine) return
    setPlayerState(prev => {
      if (prev.exerciseIndex < activeRoutine.exercises.length - 1) {
        const nextIndex = prev.exerciseIndex + 1
        return {
          exerciseIndex: nextIndex,
          timeLeft: activeRoutine.exercises[nextIndex].durationMinutes * 60
        }
      }
      return {
        exerciseIndex: activeRoutine.exercises.length,
        timeLeft: 0
      }
    })
  }

  const finishEarly = () => {
    setActiveRoutine(null)
    setView('DASHBOARD')
  }

  const totalMinutes = (exercises) =>
    exercises.reduce((acc, ex) => acc + (Number(ex.durationMinutes) || 0), 0)

  const handleAddPhaseSubmit = (e) => {
    e.preventDefault()
    addExerciseToBuilder()
  }

  return (
    <div className="routines-page">
      {/* VISTA 1: DASHBOARD */}
      {view === 'DASHBOARD' && (
        <div className="dashboard-view">
          <div className="library-topbar">
            <div>
              <h1 className="library-title">Rutinas de estudio</h1>
              <p className="library-subtitle">
                Diseñá y corré entrenamientos cronometrados por fases con lectura clara a distancia.
              </p>
            </div>
            <div className="routines-topbar-actions">
              {!loading && (
                <span className={`sync-pill ${online ? 'online' : ''}`}>
                  <span className="sync-dot" aria-hidden="true" />
                  {online ? 'Sincronizado en la nube' : 'Guardado local'}
                </span>
              )}
              <button type="button" className="play-btn" onClick={() => setView('BUILDER')}>
                + Nueva rutina
              </button>
            </div>
          </div>

          <div className="routines-grid">
            {/* Rutinas del Usuario */}
            <section className="routines-column">
              <div className="library-section-head">
                <h2>Mis rutinas</h2>
                {!loading && (
                  <span className="library-count">
                    {dbRoutines.length} {dbRoutines.length === 1 ? 'rutina' : 'rutinas'}
                  </span>
                )}
              </div>

              {loading ? (
                <div className="library-empty-card">
                  <p>Cargando tus rutinas...</p>
                </div>
              ) : dbRoutines.length === 0 ? (
                <div className="library-empty-card">
                  <p>Todavía no tenés rutinas propias. Creá una con el botón &ldquo;+ Nueva rutina&rdquo;.</p>
                </div>
              ) : (
                dbRoutines.map(r => (
                  <article key={r.id} className="routine-card custom-card">
                    <div className="routine-card-head">
                      <div>
                        <h4>{r.name}</h4>
                        <span className="routine-meta">
                          {r.exercises.length} {r.exercises.length === 1 ? 'fase' : 'fases'} · {totalMinutes(r.exercises)} min
                        </span>
                      </div>
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => deleteCustomRoutine(r.id)}
                        title="Borrar rutina"
                        aria-label={`Borrar ${r.name}`}
                      >
                        ✕
                      </button>
                    </div>
                    <ul className="routine-ex-list">
                      {r.exercises.map((e, i) => (
                        <li key={i}><strong>{e.durationMinutes}m</strong> — {e.name}</li>
                      ))}
                    </ul>
                    <button type="button" className="start-routine-btn" onClick={() => startRoutine(r)}>
                      Comenzar cronómetro →
                    </button>
                  </article>
                ))
              )}
            </section>

            {/* Rutinas Base */}
            <section className="routines-column">
              <div className="library-section-head">
                <h2>Sugerencias guiadas</h2>
                <span className="library-count">{defaultRoutines.length} plantillas</span>
              </div>

              {defaultRoutines.map(r => (
                <article key={r.id} className="routine-card">
                  <div className="routine-card-head">
                    <div>
                      <h4>{r.name}</h4>
                      <span className="routine-meta">
                        {r.exercises.length} fases · {totalMinutes(r.exercises)} min
                      </span>
                    </div>
                  </div>
                  <ul className="routine-ex-list">
                    {r.exercises.map((e, i) => (
                      <li key={i}><strong>{e.durationMinutes}m</strong> — {e.name}</li>
                    ))}
                  </ul>
                  <button type="button" className="start-routine-btn" onClick={() => startRoutine(r)}>
                    Comenzar cronómetro →
                  </button>
                </article>
              ))}
            </section>
          </div>
        </div>
      )}

      {/* VISTA 2: BUILDER */}
      {view === 'BUILDER' && (
        <div className="builder-view">
          <div className="routines-sub-header">
            <button type="button" className="back-btn" onClick={() => setView('DASHBOARD')}>
              ← Volver a Rutinas
            </button>
            <h1 className="library-title">Nueva rutina</h1>
            <p className="library-subtitle">
              {online
                ? 'Esta rutina se guardará sincronizada en la nube.'
                : 'Esta rutina se guardará en la memoria local de tu navegador.'}
            </p>
          </div>

          <div className="builder-workspace">
            <section className="builder-card">
              <div className="builder-field">
                <label htmlFor="routine-name-input" className="builder-label">
                  Nombre de la rutina
                </label>
                <input
                  id="routine-name-input"
                  type="text"
                  placeholder="Ej: Sábados de Rock, Práctica Express..."
                  value={newRoutineName}
                  onChange={(e) => setNewRoutineName(e.target.value)}
                />
              </div>

              <form onSubmit={handleAddPhaseSubmit} className="builder-add-form">
                <div className="builder-label">Agregar fase de práctica</div>
                <div className="builder-add-row">
                  <input
                    type="text"
                    placeholder="Ej: Técnica de púa alterna..."
                    value={currentExName}
                    onChange={e => setCurrentExName(e.target.value)}
                    className="builder-phase-input"
                  />
                  <div className="builder-duration-group">
                    <input
                      type="number"
                      min="1"
                      max="120"
                      value={currentExDuration}
                      onChange={e => {
                        const val = parseInt(e.target.value, 10)
                        setCurrentExDuration(Number.isNaN(val) ? '' : val)
                      }}
                      onBlur={() => {
                        if (currentExDuration === '' || currentExDuration < 1) setCurrentExDuration(5)
                      }}
                      className="builder-duration-input"
                      aria-label="Duración en minutos"
                    />
                    <span className="builder-duration-unit">min</span>
                  </div>
                  <button type="submit" className="btn-quiet">
                    + Añadir fase
                  </button>
                </div>
              </form>
            </section>

            <aside className="builder-summary-card">
              <div className="builder-summary-head">
                <h3>Resumen de fases</h3>
                <span className="library-count">
                  {newExercises.length} {newExercises.length === 1 ? 'fase' : 'fases'} · {totalMinutes(newExercises)} min
                </span>
              </div>

              {newExercises.length > 0 ? (
                <ul className="builder-ex-list">
                  {newExercises.map((ex, idx) => (
                    <li key={idx} className="builder-ex-item">
                      <span>
                        <strong>{ex.durationMinutes} min</strong> — {ex.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setNewExercises(newExercises.filter((_, i) => i !== idx))}
                        className="delete-btn"
                        aria-label={`Quitar ${ex.name}`}
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="builder-empty-hint">
                  Agregá al menos una fase en el formulario para armar tu rutina.
                </p>
              )}

              <button
                type="button"
                onClick={saveRoutineToDB}
                disabled={!newRoutineName.trim() || newExercises.length === 0}
                className="play-btn builder-save-btn"
              >
                Guardar rutina
              </button>
            </aside>
          </div>
        </div>
      )}

      {/* VISTA 3: REPRODUCTOR MAESTRO */}
      {view === 'PLAYER' && activeRoutine && (
        <div className="player-view">
          <div className="routines-sub-header">
            <button type="button" className="back-btn" onClick={finishEarly}>
              ← Salir y volver a Rutinas
            </button>
            <div className="player-title-row">
              <h1 className="library-title">{activeRoutine.name}</h1>
              {!isFinished && (
                <span className="sync-pill online">
                  Fase {playerState.exerciseIndex + 1} de {activeRoutine.exercises.length}
                </span>
              )}
            </div>
          </div>

          <div className="player-workspace">
            <section className="player-stage">
              {!isFinished ? (
                <div className="active-exercise-display">
                  <span className="player-eyebrow">Ejercicio activo</span>
                  <h2 className="player-exercise-name">
                    {activeRoutine.exercises[playerState.exerciseIndex].name}
                  </h2>
                  <div className={`timer-giant ${isPaused ? 'paused' : ''}`}>
                    {formatTime(playerState.timeLeft)}
                  </div>
                  <div className="player-controls">
                    <button
                      type="button"
                      onClick={() => setIsPaused(!isPaused)}
                      className={isPaused ? 'play-btn' : 'btn-quiet'}
                    >
                      {isPaused ? '▶️ Reanudar' : '⏸ Pausar'}
                    </button>
                    <button type="button" onClick={skipExercise} className="btn-quiet">
                      ⏭ Saltar fase
                    </button>
                  </div>
                </div>
              ) : (
                <div className="routine-finished">
                  <div className="routine-finished-badge">Completado</div>
                  <h2>Entrenamiento finalizado</h2>
                  <p className="helper-text">
                    Completaste las {activeRoutine.exercises.length} fases ({totalMinutes(activeRoutine.exercises)} min en total).
                  </p>
                  <button type="button" onClick={finishEarly} className="play-btn">
                    ← Volver a Rutinas
                  </button>
                </div>
              )}
            </section>

            <aside className="player-queue-card">
              <div className="builder-summary-head">
                <h3>Cola de fases</h3>
                <span className="library-count">{totalMinutes(activeRoutine.exercises)} min</span>
              </div>
              <ol className="player-queue-list">
                {activeRoutine.exercises.map((ex, idx) => {
                  const status = isFinished || idx < playerState.exerciseIndex
                    ? 'done'
                    : idx === playerState.exerciseIndex
                      ? 'active'
                      : 'pending'
                  return (
                    <li key={idx} className={`player-queue-item ${status}`}>
                      <span className={`player-queue-dot ${status}`}>
                        {status === 'done' ? '✓' : idx + 1}
                      </span>
                      <span className="player-queue-name">{ex.name}</span>
                      <span className="player-queue-dur">{ex.durationMinutes}m</span>
                    </li>
                  )
                })}
              </ol>
            </aside>
          </div>
        </div>
      )}
    </div>
  )
}
