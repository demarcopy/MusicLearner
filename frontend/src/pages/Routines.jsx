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

  return (
    <div className="routines-page">
      {/* VISTA 1: DASHBOARD */}
      {view === 'DASHBOARD' && (
        <div className="dashboard-view" style={{ maxWidth: '1060px', margin: '0 auto' }}>
          <div className="theory-header" style={{ paddingBottom: '6px', textAlign: 'left', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '1.75rem', margin: '0 0 4px 0' }}>🏋️‍♀️ Rutinas de Estudio</h2>
              <p className="helper-text" style={{ margin: 0 }}>
                Diseñá tus entrenamientos cronometrados. {online ? 'Sincronizado en la nube con Supabase.' : 'Funcionando en modo local.'}
              </p>
            </div>
            <button className="play-btn" onClick={() => setView('BUILDER')}>+ Nueva Rutina</button>
          </div>

          <div className="routines-grid" style={{ marginTop: '24px', display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
            {/* Rutinas del Usuario */}
            <div className="routines-column" style={{ flex: 1, minWidth: '300px' }}>
              <h3 style={{ color: 'var(--primary-color)', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px', marginBottom: '14px', fontSize: '1rem' }}>
                {online ? '☁️ Mis Rutinas (Servidor)' : '💾 Mis Rutinas (Modo Local)'}
              </h3>
              {loading ? null : dbRoutines.length === 0 ? <p style={{ color: 'var(--text-secondary)', backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-subtle)', padding: '16px', borderRadius: '8px' }}>Aún no tienes rutinas guardadas. Usa el botón de arriba para crear una.</p> : null}
              {dbRoutines.map(r => (
                <div key={r.id} className="routine-card custom-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4>{r.name}</h4>
                    <button className="delete-btn" onClick={() => deleteCustomRoutine(r.id)} title="Borrar">🗑</button>
                  </div>
                  <ul className="routine-ex-list">
                    {r.exercises.map((e, i) => <li key={i}><strong>{e.durationMinutes}m</strong> — {e.name}</li>)}
                  </ul>
                  <button className="start-routine-btn" onClick={() => startRoutine(r)}>▶️ Comenzar Cronómetro</button>
                </div>
              ))}
            </div>

            {/* Rutinas Base */}
            <div className="routines-column" style={{ flex: 1, minWidth: '300px' }}>
              <h3 style={{ color: 'var(--text-color)', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px', marginBottom: '14px', fontSize: '1rem' }}>⭐ Sugerencias Expertas</h3>
              {defaultRoutines.map(r => (
                <div key={r.id} className="routine-card">
                  <h4>{r.name}</h4>
                  <ul className="routine-ex-list">
                    {r.exercises.map((e, i) => <li key={i}><strong>{e.durationMinutes}m</strong> — {e.name}</li>)}
                  </ul>
                  <button className="start-routine-btn" onClick={() => startRoutine(r)}>▶️ Comenzar Cronómetro</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VISTA 2: BUILDER */}
      {view === 'BUILDER' && (
        <div className="builder-view" style={{ maxWidth: '720px', margin: '0 auto', textAlign: 'left' }}>
          <button className="back-btn" onClick={() => setView('DASHBOARD')}>← Volver a Rutinas</button>
          <h2 style={{ fontSize: '1.45rem', margin: '6px 0 4px 0' }}>🛠️ Creador de Entrenamientos</h2>
          <p className="helper-text">
            {online ? 'Esta rutina se guardará en la base de datos en la nube.' : 'Esta rutina se guardará en la memoria local de tu navegador.'}
          </p>

          <div style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-subtle)', padding: '22px', borderRadius: '10px' }}>
            <label style={{ display: 'block', marginBottom: '6px', color: 'var(--primary-color)', fontWeight: '600', fontSize: '0.92rem' }}>Nombre de tu Rutina:</label>
            <input
              type="text"
              placeholder="Ej: Sábados de Rock, Práctica Express..."
              value={newRoutineName}
              onChange={(e) => setNewRoutineName(e.target.value)}
              style={{ width: '100%', marginBottom: '20px' }}
            />

            <h4 style={{ color: 'var(--text-color)', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '10px', fontSize: '1rem' }}>Listado de Tareas ({newExercises.length} Fases)</h4>

            {newExercises.length > 0 ? (
              <ul className="builder-ex-list" style={{ marginBottom: '20px', backgroundColor: 'var(--surface-color)', padding: '14px', borderRadius: '8px', listStyle: 'none' }}>
                {newExercises.map((ex, idx) => (
                  <li key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', paddingBottom: '8px', borderBottom: '1px solid var(--border-subtle)' }}>
                    <span style={{ fontSize: '0.94rem' }}><strong style={{ color: 'var(--primary-color)' }}>{ex.durationMinutes} min</strong> — {ex.name}</span>
                    <button onClick={() => setNewExercises(newExercises.filter((_, i) => i !== idx))} className="delete-btn">✕ Quitar</button>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', marginBottom: '16px', fontSize: '0.9rem' }}>Agrega fases abajo para armar tu rutina...</p>
            )}

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', backgroundColor: 'var(--surface-color)', padding: '14px', borderRadius: '8px', flexWrap: 'wrap' }}>
              <input
                type="text"
                placeholder="Ej. Técnica de Púa Alterna..."
                value={currentExName}
                onChange={e => setCurrentExName(e.target.value)}
                style={{ flex: 1, minWidth: '200px' }}
              />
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
                style={{ width: '72px', textAlign: 'center', fontWeight: '700' }}
              /> <span style={{ color: 'var(--text-secondary)', fontWeight: '600', fontSize: '0.84rem' }}>MIN</span>
              <button onClick={addExerciseToBuilder} className="btn-quiet">+ Añadir Fase</button>
            </div>

            <button
              onClick={saveRoutineToDB}
              className="play-btn"
              style={{ width: '100%', padding: '12px', marginTop: '22px', fontSize: '0.98rem' }}
            >
              💾 Guardar Rutina
            </button>
          </div>
        </div>
      )}

      {/* VISTA 3: REPRODUCTOR MAESTRO */}
      {view === 'PLAYER' && activeRoutine && (
        <div className="player-view" style={{ textAlign: 'center', marginTop: '12px' }}>
          <div className="player-header">
            <h2 style={{ color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.95rem' }}>{activeRoutine.name}</h2>
            {!isFinished && (
              <p style={{ fontSize: '0.95rem', color: 'var(--primary-color)', fontWeight: '600' }}>
                Ejercicio {playerState.exerciseIndex + 1} de {activeRoutine.exercises.length}
              </p>
            )}
          </div>

          {!isFinished ? (
            <div className="active-exercise-display" style={{ backgroundColor: 'var(--card-bg)', border: '1px solid var(--border-subtle)', padding: '48px 20px', borderRadius: '14px', margin: '24px auto', maxWidth: '720px' }}>
              <h1 style={{ fontSize: '2.2rem', color: 'var(--text-color)', marginBottom: '16px', lineHeight: '1.25' }}>
                {activeRoutine.exercises[playerState.exerciseIndex].name}
              </h1>
              <div className="timer-giant" style={{ fontSize: '6rem', fontWeight: '800', color: isPaused ? 'var(--text-muted)' : 'var(--primary-color)', fontFamily: 'var(--mono)', transition: 'color 0.2s' }}>
                {formatTime(playerState.timeLeft)}
              </div>
              <div className="player-controls" style={{ display: 'flex', justifyContent: 'center', gap: '14px', marginTop: '32px', flexWrap: 'wrap' }}>
                <button onClick={() => setIsPaused(!isPaused)} className={isPaused ? 'play-btn' : 'btn-quiet'} style={{ padding: '12px 28px', fontSize: '1rem' }}>
                  {isPaused ? '▶️ Reanudar' : '⏸ Pausar'}
                </button>
                <button onClick={skipExercise} className="btn-quiet" style={{ padding: '12px 24px', fontSize: '1rem' }}>
                  ⏭ Saltar Ejercicio
                </button>
              </div>
            </div>
          ) : (
            <div className="routine-finished" style={{ backgroundColor: 'var(--primary-soft)', border: '1px solid var(--primary-border)', color: 'var(--text-color)', padding: '56px 20px', borderRadius: '14px', margin: '24px auto', maxWidth: '640px' }}>
              <div style={{ fontSize: '4.5rem', margin: 0, lineHeight: 1 }}>🏆</div>
              <h2 style={{ fontSize: '2rem', marginTop: '16px', fontWeight: '700', color: 'var(--text-color)' }}>¡Entrenamiento Finalizado!</h2>
              <button onClick={finishEarly} className="play-btn" style={{ marginTop: '24px', padding: '12px 28px', fontSize: '1rem' }}>← Volver a Rutinas</button>
            </div>
          )}
          {!isFinished && (
            <button onClick={finishEarly} className="back-btn" style={{ marginTop: '8px' }}>Cancelar entrenamiento y volver</button>
          )}
        </div>
      )}
    </div>
  )
}
