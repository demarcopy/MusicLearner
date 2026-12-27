import { useState, useEffect, useRef, useCallback } from 'react'
import { getRoutines, createRoutine, updateRoutine, deleteRoutine } from '../services/routinesService'
import { isBackendOnline } from '../services/api'
import { getCurrentUser } from '../services/authService'
import SyncStatusPill from '../components/SyncStatusPill'
import { playPhaseTransitionSound, playRoutineCompleteSound, stopPlayback } from '../utils/audioEngine'
import { useWakeLock } from '../utils/wakeLock'

const defaultRoutines = [
  {
    id: 'd1',
    name: 'Rutina del Principiante Rockstar',
    type: 'DEFAULT',
    exercises: [
      { name: 'Ejercicios de Araña (Calentamiento)', durationMinutes: 5 },
      { name: 'Práctica de Power Chords en Gimnasio', durationMinutes: 10 },
      { name: 'Tocar tu Canción Favorita sin detenerte', durationMinutes: 15 }
    ]
  },
  {
    id: 'd2',
    name: 'Técnica de Solos y Escalas',
    type: 'DEFAULT',
    exercises: [
      { name: 'Estiramiento de Dedos (Lento)', durationMinutes: 3 },
      { name: 'Escala Pentatónica Arriba y Abajo con Metrónomo', durationMinutes: 10 },
      { name: 'Improvisación (Soloing Backing Track)', durationMinutes: 15 }
    ]
  }
]

function getContextualBridge(exerciseName = '') {
  if (/power\s*chord/i.test(exerciseName)) {
    return { label: 'Abrir Power Chords en Gimnasio ↗', to: '/practica?mode=POWER_CHORDS' }
  }
  if (/araña|spider/i.test(exerciseName)) {
    return { label: 'Abrir Arañas en Gimnasio ↗', to: '/practica?mode=SPIDER' }
  }
  if (/pentat[oó]nic|escala/i.test(exerciseName)) {
    return { label: 'Abrir Cajas Pentatónicas ↗', to: '/practica?mode=PENTATONIC' }
  }
  if (/acorde/i.test(exerciseName)) {
    return { label: 'Abrir Acordes en Gimnasio ↗', to: '/practica?mode=CHORDS' }
  }
  if (/canci[oó]n|tema|repertorio/i.test(exerciseName)) {
    return { label: 'Abrir Mi Biblioteca ↗', to: '/' }
  }
  return null
}

export default function Routines() {
  const [view, setView] = useState('DASHBOARD')

  const [dbRoutines, setDbRoutines] = useState([])
  const [loading, setLoading] = useState(true)
  const [online, setOnline] = useState(false)
  const [actionError, setActionError] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)

  // Estados del Constructor (alta y edición)
  const [editingRoutineId, setEditingRoutineId] = useState(null)
  const [newRoutineName, setNewRoutineName] = useState('')
  const [newExercises, setNewExercises] = useState([])
  const [currentExName, setCurrentExName] = useState('')
  const [currentExDuration, setCurrentExDuration] = useState(5)

  // Estados del Reproductor
  const [activeRoutine, setActiveRoutine] = useState(null)
  const [playerState, setPlayerState] = useState({ exerciseIndex: 0, timeLeft: 0 })
  const [isPaused, setIsPaused] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const timerRef = useRef(null)
  const prevPhaseRef = useRef({ view: 'DASHBOARD', idx: 0, finished: false })

  const isFinished = Boolean(activeRoutine && playerState.exerciseIndex >= activeRoutine.exercises.length)

  useWakeLock(view === 'PLAYER' && !isPaused && !isFinished)

  useEffect(() => {
    if (view !== 'DASHBOARD') return
    let active = true
    async function fetchRoutines() {
      try {
        const data = await getRoutines()
        if (!active) return
        setDbRoutines(data)
        setOnline(isBackendOnline())
      } catch (err) {
        if (!active) return
        setActionError(err?.message || 'No se pudieron cargar tus rutinas.')
      } finally {
        if (active) setLoading(false)
      }
    }
    fetchRoutines()
    return () => { active = false }
  }, [view])

  // Sonidos de transición y cierre fuera de updaters (compatible React 19 StrictMode)
  useEffect(() => {
    const prev = prevPhaseRef.current
    if (prev.view === 'PLAYER' && view === 'PLAYER' && soundEnabled) {
      if (!prev.finished && isFinished) {
        playRoutineCompleteSound()
      } else if (!isFinished && playerState.exerciseIndex > prev.idx) {
        playPhaseTransitionSound()
      }
    }
    prevPhaseRef.current = { view, idx: playerState.exerciseIndex, finished: isFinished }
  }, [view, playerState.exerciseIndex, isFinished, soundEnabled])

  useEffect(() => () => stopPlayback(), [])

  // Lógica del Constructor
  const openCreateBuilder = () => {
    setEditingRoutineId(null)
    setNewRoutineName('')
    setNewExercises([])
    setCurrentExName('')
    setCurrentExDuration(5)
    setActionError('')
    setView('BUILDER')
  }

  const openEditBuilder = (routine) => {
    setEditingRoutineId(routine.id)
    setNewRoutineName(routine.name)
    setNewExercises(routine.exercises.map(ex => ({ ...ex })))
    setCurrentExName('')
    setCurrentExDuration(5)
    setActionError('')
    setView('BUILDER')
  }

  const closeBuilder = () => {
    setEditingRoutineId(null)
    setNewRoutineName('')
    setNewExercises([])
    setActionError('')
    setView('DASHBOARD')
  }

  const addExerciseToBuilder = () => {
    const duration = Number(currentExDuration)
    if (!currentExName.trim()) {
      setActionError('Escribí un nombre para la fase antes de añadirla.')
      return
    }
    if (!Number.isFinite(duration) || duration < 1 || duration > 180) {
      setActionError('La duración debe estar entre 1 y 180 minutos.')
      return
    }
    setActionError('')
    setNewExercises(prev => [...prev, { name: currentExName.trim(), durationMinutes: Math.floor(duration) }])
    setCurrentExName('')
    setCurrentExDuration(5)
  }

  const moveExercise = (idx, direction) => {
    const target = idx + direction
    if (target < 0 || target >= newExercises.length) return
    setNewExercises(prev => {
      const copy = [...prev]
      const temp = copy[idx]
      copy[idx] = copy[target]
      copy[target] = temp
      return copy
    })
  }

  const saveRoutineToDB = async () => {
    if (!newRoutineName.trim() || newExercises.length === 0) {
      setActionError('Ingresá un nombre y al menos una fase para guardar la rutina.')
      return
    }

    setActionError('')
    const payload = {
      name: newRoutineName.trim(),
      exercises: newExercises
    }

    try {
      if (editingRoutineId) {
        const updated = await updateRoutine(editingRoutineId, payload)
        setOnline(isBackendOnline())
        setDbRoutines(prev => prev.map(r => (r.id === editingRoutineId ? updated : r)))
      } else {
        const saved = await createRoutine(payload)
        setOnline(isBackendOnline())
        setDbRoutines(prev => [saved, ...prev])
      }
      closeBuilder()
    } catch (err) {
      setActionError(err?.message || 'No se pudo guardar la rutina.')
    }
  }

  const deleteCustomRoutine = async (id) => {
    setActionError('')
    try {
      await deleteRoutine(id)
      setOnline(isBackendOnline())
      setDbRoutines(prev => prev.filter(r => r.id !== id))
      setConfirmDeleteId(null)
    } catch (err) {
      setActionError(err?.message || 'No se pudo borrar la rutina.')
    }
  }

  // Lógica del Reproductor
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

  const skipExercise = useCallback(() => {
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
  }, [activeRoutine])

  // Atajos de teclado manos libres en el Reproductor
  useEffect(() => {
    if (view !== 'PLAYER' || isFinished) return undefined

    const handleKeyDown = (e) => {
      const tag = e.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON' || tag === 'A') {
        return
      }
      if (e.code === 'Space') {
        e.preventDefault()
        setIsPaused(prev => !prev)
      } else if (e.code === 'ArrowRight' || e.code === 'KeyN') {
        e.preventDefault()
        skipExercise()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [view, isFinished, skipExercise])

  const formatTime = (totalSeconds) => {
    const m = Math.floor(totalSeconds / 60)
    const s = totalSeconds % 60
    return `${m}:${s < 10 ? '0' : ''}${s}`
  }

  const finishEarly = () => {
    stopPlayback()
    setActiveRoutine(null)
    setView('DASHBOARD')
  }

  const totalMinutes = (exercises) =>
    exercises.reduce((acc, ex) => acc + (Number(ex.durationMinutes) || 0), 0)

  const handleAddPhaseSubmit = (e) => {
    e.preventDefault()
    addExerciseToBuilder()
  }

  const currentExercise = activeRoutine && !isFinished
    ? activeRoutine.exercises[playerState.exerciseIndex]
    : null
  const contextualBridge = currentExercise ? getContextualBridge(currentExercise.name) : null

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
              {!loading && <SyncStatusPill online={online} />}
              <button type="button" className="play-btn" onClick={openCreateBuilder}>
                + Nueva rutina
              </button>
            </div>
          </div>

          {actionError && (
            <div className="inline-alert error" role="alert">
              <span>{actionError}</span>
              <button
                type="button"
                className="inline-alert-close"
                onClick={() => setActionError('')}
                aria-label="Cerrar error"
              >
                ✕
              </button>
            </div>
          )}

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
                      {confirmDeleteId === r.id ? (
                        <div className="inline-confirm">
                          <button
                            type="button"
                            className="inline-confirm-danger"
                            onClick={() => deleteCustomRoutine(r.id)}
                          >
                            Sí, borrar
                          </button>
                          <button
                            type="button"
                            className="btn-quiet inline-confirm-cancel"
                            onClick={() => setConfirmDeleteId(null)}
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <div className="routine-head-actions">
                          <button
                            type="button"
                            className="btn-quiet routine-edit-btn"
                            onClick={() => openEditBuilder(r)}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="delete-btn"
                            onClick={() => setConfirmDeleteId(r.id)}
                            title="Borrar rutina"
                            aria-label={`Borrar ${r.name}`}
                          >
                            ✕
                          </button>
                        </div>
                      )}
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

      {/* VISTA 2: BUILDER (ALTA Y EDICIÓN) */}
      {view === 'BUILDER' && (
        <div className="builder-view">
          <div className="routines-sub-header">
            <button type="button" className="back-btn" onClick={closeBuilder}>
              ← Volver a Rutinas
            </button>
            <h1 className="library-title">{editingRoutineId ? 'Editar rutina' : 'Nueva rutina'}</h1>
            <p className="library-subtitle">
              {!getCurrentUser()
                ? 'Los cambios se guardarán en este dispositivo. Iniciá sesión para sincronizarlos en la nube.'
                : online
                  ? 'Los cambios se guardarán sincronizados en la nube.'
                  : 'Sin conexión: los cambios se guardarán localmente en este navegador.'}
            </p>
          </div>

          {actionError && (
            <div className="inline-alert error" role="alert">
              <span>{actionError}</span>
              <button
                type="button"
                className="inline-alert-close"
                onClick={() => setActionError('')}
                aria-label="Cerrar error"
              >
                ✕
              </button>
            </div>
          )}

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
                      max="180"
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
                      <span className="builder-ex-label">
                        <strong>{ex.durationMinutes} min</strong> — {ex.name}
                      </span>
                      <div className="builder-ex-actions">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveExercise(idx, -1)}
                          className="reorder-btn"
                          title="Subir fase"
                          aria-label={`Subir ${ex.name}`}
                        >
                          ↑
                        </button>
                        <button
                          type="button"
                          disabled={idx === newExercises.length - 1}
                          onClick={() => moveExercise(idx, 1)}
                          className="reorder-btn"
                          title="Bajar fase"
                          aria-label={`Bajar ${ex.name}`}
                        >
                          ↓
                        </button>
                        <button
                          type="button"
                          onClick={() => setNewExercises(newExercises.filter((_, i) => i !== idx))}
                          className="delete-btn"
                          aria-label={`Quitar ${ex.name}`}
                        >
                          ✕
                        </button>
                      </div>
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
                {editingRoutineId ? 'Guardar cambios' : 'Guardar rutina'}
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
                    {currentExercise.name}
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
                    <button
                      type="button"
                      onClick={() => setSoundEnabled(prev => !prev)}
                      className="btn-quiet"
                      aria-pressed={soundEnabled}
                    >
                      {soundEnabled ? '🔊 Aviso sonoro' : '🔇 Silenciado'}
                    </button>
                  </div>
                  <p className="shortcut-hint player-shortcut-hint">
                    Atajos: Espacio para pausar · → o N para saltar fase
                  </p>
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

              <div className="player-bridges">
                <span className="player-bridges-label">Abrir sin pausar el cronómetro</span>
                <div className="player-bridges-links">
                  {contextualBridge && (
                    <a
                      href={contextualBridge.to}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-quiet player-bridge-link primary-bridge"
                    >
                      {contextualBridge.label}
                    </a>
                  )}
                  <a
                    href="/practica"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-quiet player-bridge-link"
                  >
                    Gimnasio ↗
                  </a>
                  <a
                    href="/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-quiet player-bridge-link"
                  >
                    Biblioteca ↗
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  )
}
