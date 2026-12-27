import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Scale, Chord } from '@tonaljs/tonal'
import { THEORY_COURSES, THEORY_BLOCKS } from '../data/theoryCurriculum'
import { getProgress, saveLessonProgress } from '../services/progressService'
import { isBackendOnline } from '../services/api'
import {
  PRACTICAL_KEYS,
  toSpanishNote,
  buildAscendingScaleNotes,
  buildChordVoicingNotes
} from '../utils/musicNotes'
import { playSequence, playChord, stopPlayback } from '../utils/audioEngine'
import Fretboard from '../components/Fretboard'
import ChordDiagram from '../components/ChordDiagram'
import LessonWidget from '../components/TheoryWidgets'
import TheoryQuiz from '../components/TheoryQuiz'
import UnitIllustration from '../components/UnitIllustration'
import './Theory.css'

export default function Theory() {
  const [view, setView] = useState('COURSES') // COURSES | COURSE | BLOCK | LABS
  const [activeCourseId, setActiveCourseId] = useState('course-1')
  const [activeBlockId, setActiveBlockId] = useState('b1')
  const [activeStepIdx, setActiveStepIdx] = useState(0)
  const [dismissedPrereqFor, setDismissedPrereqFor] = useState(null)

  const [progress, setProgress] = useState({})
  const [online, setOnline] = useState(false)

  // Laboratorios Libres
  const [activeLab, setActiveLab] = useState('scales')
  const [scaleRoot, setScaleRoot] = useState('C')
  const [scaleType, setScaleType] = useState('major')
  const [chordRoot, setChordRoot] = useState('C')
  const [chordType, setChordType] = useState('major')

  useEffect(() => {
    let active = true
    async function load() {
      const map = await getProgress()
      if (!active) return
      setProgress(map)
      setOnline(isBackendOnline())
    }
    load()
    return () => {
      active = false
      stopPlayback()
    }
  }, [])

  const isStepDone = (stepId) => Boolean(progress[stepId]?.completed)

  const getBlockStats = (block) => {
    const total = block.steps.length
    if (total === 0) return { completed: 0, total: 0, percent: 0, mastered: false }
    const completed = block.steps.filter(s => isStepDone(s.id)).length
    const percent = Math.round((completed / total) * 100)
    return { completed, total, percent, mastered: completed === total }
  }

  const getCourseBlocks = (courseId) => THEORY_BLOCKS.filter(b => b.courseId === courseId)

  const getCourseStats = (courseId) => {
    const blocks = getCourseBlocks(courseId)
    const available = blocks.filter(b => b.available)
    const totalSteps = available.reduce((acc, b) => acc + b.steps.length, 0)
    const completedSteps = available.reduce(
      (acc, b) => acc + b.steps.filter(s => isStepDone(s.id)).length,
      0
    )
    const percent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0
    return {
      totalModules: blocks.length,
      availableModules: available.length,
      totalSteps,
      completedSteps,
      percent,
      mastered: totalSteps > 0 && completedSteps === totalSteps
    }
  }

  const availableBlocks = THEORY_BLOCKS.filter(b => b.available)
  const totalAvailableSteps = availableBlocks.reduce((acc, b) => acc + b.steps.length, 0)
  const completedAvailableSteps = availableBlocks.reduce(
    (acc, b) => acc + b.steps.filter(s => isStepDone(s.id)).length,
    0
  )
  const globalPercent = totalAvailableSteps > 0
    ? Math.round((completedAvailableSteps / totalAvailableSteps) * 100)
    : 0

  const recommendedBlock = availableBlocks.find(b => !getBlockStats(b).mastered) || availableBlocks[0]

  const openCourse = (courseId) => {
    stopPlayback()
    setActiveCourseId(courseId)
    setView('COURSE')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openBlock = (blockId, stepIndex = null) => {
    stopPlayback()
    const block = THEORY_BLOCKS.find(b => b.id === blockId)
    if (!block || !block.available) return
    const targetIdx = stepIndex !== null
      ? stepIndex
      : Math.max(0, block.steps.findIndex(s => !isStepDone(s.id)))
    setActiveCourseId(block.courseId)
    setActiveBlockId(blockId)
    setActiveStepIdx(targetIdx)
    setDismissedPrereqFor(null)
    setView('BLOCK')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCompleteStep = async (stepId, score = 100) => {
    const nextProgress = await saveLessonProgress(stepId, { completed: true, bestScore: score })
    setProgress(nextProgress)
    setOnline(isBackendOnline())
  }

  const activeCourse = THEORY_COURSES.find(c => c.id === activeCourseId) || THEORY_COURSES[0]
  const activeCourseBlocks = getCourseBlocks(activeCourse.id)
  const activeCourseStats = getCourseStats(activeCourse.id)
  const activeCourseNextBlock =
    activeCourseBlocks.find(b => b.available && !getBlockStats(b).mastered) ||
    activeCourseBlocks.find(b => b.available)

  const activeBlock = THEORY_BLOCKS.find(b => b.id === activeBlockId) || THEORY_BLOCKS[0]
  const activeStep = activeBlock?.steps[activeStepIdx]

  const missingPrereqs = (activeBlock?.prerequisites || [])
    .map(pid => THEORY_BLOCKS.find(b => b.id === pid))
    .filter(b => b && b.available && !getBlockStats(b).mastered)

  const nextAvailableBlock = availableBlocks.find(
    (_, idx) => idx > availableBlocks.findIndex(b => b.id === activeBlock.id)
  )

  // Cálculos de Laboratorios
  const currentScale = Scale.get(`${scaleRoot} ${scaleType}`)
  const chordQuery = chordType === 'major' ? chordRoot : chordType === 'minor' ? `${chordRoot}m` : `${chordRoot}${chordType}`
  const currentChord = Chord.get(chordQuery)

  const scaleAudioNotes = buildAscendingScaleNotes(currentScale.notes, 3, true)
  const chordAudioNotes = buildChordVoicingNotes(currentChord.notes, 3)

  return (
    <div className="khan-container">
      {/* NIVEL 1: CATÁLOGO DE CURSOS (ESTILO KHAN ACADEMY) */}
      {view === 'COURSES' && (
        <div className="courses-home">
          <div className="courses-topbar">
            <div>
              <h1 className="courses-title">Teoría Musical</h1>
              <p className="courses-subtitle">
                Elegí un curso y avanzá módulo a módulo con audio, diapasón interactivo y desafíos.
              </p>
            </div>

            <span className={`sync-pill ${online ? 'online' : ''}`}>
              <span className="sync-dot" aria-hidden="true" />
              {online ? 'Sincronizado en la nube' : 'Guardado local'}
            </span>
          </div>

          <div className="courses-workspace">
            <aside className="courses-sidebar">
              <div className="khan-course-card">
                <div className="khan-course-eyebrow">Tu progreso</div>
                <h2 className="courses-side-heading">{globalPercent}% dominado</h2>
                <p className="khan-course-desc">
                  {completedAvailableSteps} de {totalAvailableSteps} pasos activos completados en la academia.
                </p>
                <div className="khan-sidebar-progress">
                  <div className="khan-progress-track">
                    <div className="khan-progress-fill" style={{ width: `${globalPercent}%` }} />
                  </div>
                </div>
                <button
                  type="button"
                  className="play-btn khan-sidebar-cta"
                  onClick={() => openBlock(recommendedBlock.id)}
                >
                  {completedAvailableSteps === 0 ? 'Comenzar' : 'Continuar'} · {recommendedBlock.title} →
                </button>
              </div>

              <div className="khan-course-card">
                <div className="khan-course-eyebrow">Herramientas libres</div>
                <h3 className="courses-side-subheading">Laboratorios</h3>
                <p className="khan-course-desc">
                  Probá escalas y acordes al instante sobre el diapasón interactivo con audio real.
                </p>
                <button
                  type="button"
                  className="btn-quiet khan-sidebar-cta"
                  onClick={() => {
                    stopPlayback()
                    setView('LABS')
                  }}
                >
                  Abrir Escalas y Acordes →
                </button>
              </div>
            </aside>

            <div className="courses-grid">
              {THEORY_COURSES.map(course => {
                const stats = getCourseStats(course.id)
                const blocks = getCourseBlocks(course.id)
                const hasContent = stats.availableModules > 0

                return (
                  <section
                    key={course.id}
                    className={`course-catalog-card ${!hasContent ? 'upcoming' : ''} ${stats.mastered ? 'mastered' : ''}`}
                  >
                    <div className="course-catalog-head">
                      <UnitIllustration unitId={course.iconId} size={42} />
                      <div className="course-catalog-info">
                        <div className="khan-unit-eyebrow">
                          <span>Curso {course.number}</span>
                          <span>·</span>
                          <span>{stats.availableModules}/{stats.totalModules} módulos disponibles</span>
                        </div>
                        <h2>{course.title}</h2>
                        <p>{course.description}</p>
                      </div>
                    </div>

                    <ul className="course-modules-preview">
                      {blocks.map(mod => {
                        const modStats = getBlockStats(mod)
                        return (
                          <li key={mod.id} className={!mod.available ? 'soon' : ''}>
                            <span className={`preview-bullet ${modStats.mastered ? 'done' : ''}`}>
                              {modStats.mastered ? '✓' : mod.available ? mod.number : '·'}
                            </span>
                            <span className="preview-name">{mod.title}</span>
                            {!mod.available && <span className="preview-soon-tag">Pronto</span>}
                          </li>
                        )
                      })}
                    </ul>

                    <div className="course-catalog-foot">
                      {hasContent ? (
                        <>
                          <div className="course-foot-progress">
                            <div className="khan-progress-track">
                              <div className="khan-progress-fill" style={{ width: `${stats.percent}%` }} />
                            </div>
                            <span>{stats.percent}%</span>
                          </div>
                          <button
                            type="button"
                            className="btn-quiet"
                            onClick={() => openCourse(course.id)}
                          >
                            Entrar al curso →
                          </button>
                        </>
                      ) : (
                        <span className="khan-roadmap-soon">En preparación (próximas fases)</span>
                      )}
                    </div>
                  </section>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* NIVEL 2: DENTRO DE UN CURSO (2 COLUMNAS KHAN ACADEMY) O LABORATORIOS */}
      {(view === 'COURSE' || view === 'LABS') && (
        <div className="khan-two-col">
          <aside className="khan-sidebar">
            <button
              type="button"
              className="back-btn"
              style={{ textAlign: 'left', marginBottom: '2px' }}
              onClick={() => {
                stopPlayback()
                setView('COURSES')
              }}
            >
              ← Todos los cursos
            </button>

            <div className="khan-course-card">
              <div className="khan-course-eyebrow">Curso {activeCourse.number}</div>
              <h1 className="khan-course-title">{activeCourse.title}</h1>
              <p className="khan-course-desc">{activeCourse.description}</p>

              <div className="khan-sidebar-progress">
                <div className="khan-sidebar-progress-row">
                  <span><strong>{activeCourseStats.percent}%</strong> dominado</span>
                  <span>{activeCourseStats.completedSteps}/{activeCourseStats.totalSteps}</span>
                </div>
                <div className="khan-progress-track">
                  <div className="khan-progress-fill" style={{ width: `${activeCourseStats.percent}%` }} />
                </div>
                <span className="khan-sync-label">
                  {online ? 'Sincronizado en la nube' : 'Guardado local'}
                </span>
              </div>

              {activeCourseNextBlock && (
                <button
                  type="button"
                  className="play-btn khan-sidebar-cta"
                  onClick={() => openBlock(activeCourseNextBlock.id)}
                >
                  {activeCourseStats.completedSteps === 0 ? 'Comenzar' : 'Continuar'} · Módulo {activeCourseNextBlock.number}
                </button>
              )}
            </div>

            <nav className="khan-side-nav" aria-label="Módulos del curso">
              {activeCourseBlocks.map(block => {
                const stats = getBlockStats(block)
                return (
                  <button
                    key={block.id}
                    type="button"
                    disabled={!block.available}
                    className={`khan-side-item ${view === 'COURSE' && activeBlockId === block.id ? 'active' : ''}`}
                    onClick={() => openBlock(block.id)}
                  >
                    <span className="khan-side-unit-name">
                      Módulo {block.number}: {block.title}
                    </span>
                    <span className={`khan-side-count ${stats.mastered ? 'done' : ''}`}>
                      {!block.available ? 'Pronto' : stats.mastered ? '✓' : `${stats.completed}/${stats.total}`}
                    </span>
                  </button>
                )
              })}

              <div className="khan-side-divider" />

              {THEORY_COURSES.filter(c => c.id !== activeCourse.id && getCourseStats(c.id).availableModules > 0).map(other => (
                <button
                  key={other.id}
                  type="button"
                  className="khan-side-item"
                  onClick={() => openCourse(other.id)}
                >
                  <span className="khan-side-unit-name">Ir a Curso {other.number}: {other.title}</span>
                </button>
              ))}

              <button
                type="button"
                className={`khan-side-item ${view === 'LABS' ? 'active' : ''}`}
                onClick={() => {
                  stopPlayback()
                  setView('LABS')
                }}
              >
                <span>Laboratorios (Escalas y Acordes)</span>
              </button>
            </nav>
          </aside>

          <main className="khan-main">
            {view === 'COURSE' ? (
              <div className="khan-units-list">
                {activeCourseBlocks.map(block => {
                  const stats = getBlockStats(block)
                  const missing = block.prerequisites
                    .map(pid => THEORY_BLOCKS.find(b => b.id === pid))
                    .filter(b => b && b.available && !getBlockStats(b).mastered)

                  return (
                    <section
                      key={block.id}
                      className={`khan-unit-card ${stats.mastered ? 'mastered' : ''} ${!block.available ? 'upcoming-unit' : ''}`}
                    >
                      <div className="khan-unit-head">
                        <UnitIllustration unitId={block.id} size={40} />
                        <div className="khan-unit-meta">
                          <div className="khan-unit-eyebrow">
                            <span>Módulo {block.number}</span>
                            <span>·</span>
                            <span>~{block.minutes} min</span>
                            {!block.available && (
                              <>
                                <span>·</span>
                                <span>Próximamente</span>
                              </>
                            )}
                            {block.available && missing.length > 0 && (
                              <>
                                <span>·</span>
                                <span className="khan-prereq-tag">
                                  Sugiere: {missing.map(m => m.title).join(', ')}
                                </span>
                              </>
                            )}
                          </div>
                          <h2 className="khan-unit-title">{block.title}</h2>
                          <p className="khan-unit-desc">{block.subtitle}</p>
                        </div>

                        {block.available && (
                          <div className="khan-mastery-tiles" title={`${stats.completed} de ${stats.total} dominados`}>
                            {block.steps.map(step => {
                              const done = isStepDone(step.id)
                              return (
                                <button
                                  key={step.id}
                                  type="button"
                                  title={step.title}
                                  aria-label={step.title}
                                  className={`mastery-tile ${done ? 'done' : ''} ${step.type === 'quiz' ? 'quiz' : ''}`}
                                  onClick={() => openBlock(block.id, block.steps.indexOf(step))}
                                >
                                  {step.type === 'quiz' ? '★' : ''}
                                </button>
                              )
                            })}
                          </div>
                        )}
                      </div>

                      {block.available && (
                        <div className="khan-unit-steps-grid">
                          {block.steps.map((step, idx) => {
                            const done = isStepDone(step.id)
                            return (
                              <button
                                key={step.id}
                                type="button"
                                className={`khan-step-link ${done ? 'done' : ''}`}
                                onClick={() => openBlock(block.id, idx)}
                              >
                                <span className={`khan-step-dot ${done ? 'done' : ''}`}>
                                  {done ? '✓' : step.type === 'quiz' ? '★' : idx + 1}
                                </span>
                                <span className="khan-step-text">
                                  <span className="khan-step-title">{step.title}</span>
                                  <span className="khan-step-kind">
                                    {step.type === 'quiz' ? 'Desafío del módulo' : 'Lección interactiva'}
                                  </span>
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      )}
                    </section>
                  )
                })}
              </div>
            ) : (
              /* LABORATORIOS COMPACTOS */
              <div className="labs-minimal">
                <div className="labs-head-row">
                  <div>
                    <h2 className="labs-title">Laboratorios interactivos</h2>
                    <p className="labs-subtitle">Explorá escalas y acordes con audio real y diapasón.</p>
                  </div>
                  <div className="labs-switcher">
                    <button
                      type="button"
                      className={`pill-btn ${activeLab === 'scales' ? 'active' : ''}`}
                      onClick={() => {
                        stopPlayback()
                        setActiveLab('scales')
                      }}
                    >
                      Escalas
                    </button>
                    <button
                      type="button"
                      className={`pill-btn ${activeLab === 'chords' ? 'active' : ''}`}
                      onClick={() => {
                        stopPlayback()
                        setActiveLab('chords')
                      }}
                    >
                      Acordes
                    </button>
                  </div>
                </div>

                {activeLab === 'scales' ? (
                  <section className="lab-surface">
                    <div className="lab-controls-row">
                      <select value={scaleRoot} onChange={e => setScaleRoot(e.target.value)}>
                        {PRACTICAL_KEYS.map(n => (
                          <option key={n} value={n}>{toSpanishNote(n)} ({n})</option>
                        ))}
                      </select>
                      <select value={scaleType} onChange={e => setScaleType(e.target.value)}>
                        <option value="major">Escala Mayor</option>
                        <option value="minor">Escala Menor Natural</option>
                        <option value="minor pentatonic">Pentatónica Menor</option>
                        <option value="major pentatonic">Pentatónica Mayor</option>
                        <option value="dorian">Modo Dórico</option>
                      </select>
                      <button
                        type="button"
                        className="btn-quiet"
                        onClick={() => playSequence(scaleAudioNotes, 340)}
                      >
                        🔊 Escuchar escala
                      </button>
                      {scaleType.includes('pentatonic') && (
                        <Link to="/practica?mode=PENTATONIC" className="btn-quiet theory-bridge-link">
                          Practicar Cajas en el Gimnasio →
                        </Link>
                      )}
                    </div>

                    <div className="lab-notes-line">
                      <span className="lab-meta-caption">Notas ({currentScale.intervals.join(' · ')}) · Tónica en verde</span>
                      <div className="lab-notes-value">
                        {currentScale.notes.map(n => `${toSpanishNote(n)} (${n})`).join(' · ')}
                      </div>
                    </div>

                    <Fretboard
                      maxFret={12}
                      highlightedNotes={currentScale.notes.map((n, idx) => ({
                        note: n,
                        label: toSpanishNote(n),
                        variant: idx === 0 ? 'primary' : 'secondary'
                      }))}
                    />
                  </section>
                ) : (
                  <section className="lab-surface">
                    <div className="lab-controls-row">
                      <select value={chordRoot} onChange={e => setChordRoot(e.target.value)}>
                        {PRACTICAL_KEYS.map(n => (
                          <option key={n} value={n}>{toSpanishNote(n)} ({n})</option>
                        ))}
                      </select>
                      <select value={chordType} onChange={e => setChordType(e.target.value)}>
                        <option value="major">Mayor</option>
                        <option value="minor">Menor (m)</option>
                        <option value="5">Power Chord (5)</option>
                        <option value="maj7">Mayor 7 (maj7)</option>
                        <option value="7">Dominante (7)</option>
                        <option value="m7">Menor 7 (m7)</option>
                      </select>
                      <button
                        type="button"
                        className="btn-quiet"
                        onClick={() => playChord(chordAudioNotes)}
                      >
                        🔊 Rasguear acorde
                      </button>
                      <Link to="/practica?mode=CHORDS" className="btn-quiet theory-bridge-link">
                        Practicar acordes en el Gimnasio →
                      </Link>
                    </div>

                    <div className="lab-chord-split">
                      <div className="lab-notes-line" style={{ flex: 1 }}>
                        <span className="lab-meta-caption">Intervalos ({currentChord.intervals.join(' · ')})</span>
                        <div className="lab-notes-value">
                          {currentChord.notes.map(n => `${toSpanishNote(n)} (${n})`).join(' + ')}
                        </div>
                      </div>
                      <ChordDiagram chordName={chordQuery} showFallback />
                    </div>

                    <Fretboard
                      maxFret={12}
                      highlightedNotes={currentChord.notes.map((n, idx) => ({
                        note: n,
                        label: toSpanishNote(n),
                        variant: idx === 0 ? 'primary' : 'secondary'
                      }))}
                    />
                  </section>
                )}
              </div>
            )}
          </main>
        </div>
      )}

      {/* NIVEL 3: MODO FOCO (LECCIÓN / DESAFÍO DENTRO DE UN MÓDULO) */}
      {view === 'BLOCK' && activeBlock && activeStep && (
        <div className="focus-workspace">
          <aside className="focus-sidebar">
            <button
              type="button"
              className="back-btn focus-back-link"
              onClick={() => {
                stopPlayback()
                setView('COURSE')
              }}
            >
              ← {activeCourse.title}
            </button>

            <div className="khan-course-card">
              <div className="focus-sidebar-head">
                <UnitIllustration unitId={activeBlock.id} size={34} />
                <div>
                  <div className="khan-course-eyebrow">Módulo {activeBlock.number}</div>
                  <h2 className="focus-sidebar-title">{activeBlock.title}</h2>
                </div>
              </div>

              <div className="khan-sidebar-progress" style={{ marginBottom: 0 }}>
                <div className="khan-sidebar-progress-row">
                  <span>Progreso del módulo</span>
                  <strong>{getBlockStats(activeBlock).completed}/{activeBlock.steps.length}</strong>
                </div>
                <div className="khan-progress-track" style={{ marginBottom: 0 }}>
                  <div
                    className="khan-progress-fill"
                    style={{ width: `${getBlockStats(activeBlock).percent}%` }}
                  />
                </div>
              </div>
            </div>

            <nav className="khan-side-nav" aria-label="Pasos del módulo">
              {activeBlock.steps.map((step, idx) => {
                const done = isStepDone(step.id)
                const active = idx === activeStepIdx
                return (
                  <button
                    key={step.id}
                    type="button"
                    className={`khan-side-item ${active ? 'active' : ''}`}
                    onClick={() => {
                      stopPlayback()
                      setActiveStepIdx(idx)
                      window.scrollTo({ top: 0, behavior: 'smooth' })
                    }}
                  >
                    <span className="focus-side-step-label">
                      <span className={`focus-side-dot ${done ? 'done' : ''} ${active ? 'active' : ''}`}>
                        {done ? '✓' : step.type === 'quiz' ? '★' : idx + 1}
                      </span>
                      <span className="khan-side-unit-name">{step.title}</span>
                    </span>
                  </button>
                )
              })}
            </nav>
          </aside>

          <div className="focus-shell">
            <div className="focus-topbar">
              <button
                type="button"
                className="back-btn focus-mobile-back"
                onClick={() => {
                  stopPlayback()
                  setView('COURSE')
                }}
              >
                ← {activeCourse.title}
              </button>
              <span className="focus-meta">
                Módulo {activeBlock.number} · Paso {activeStepIdx + 1} de {activeBlock.steps.length}
              </span>
            </div>

            <div className="focus-segments" role="navigation" aria-label="Pasos del módulo">
              {activeBlock.steps.map((step, idx) => {
                const done = isStepDone(step.id)
                const active = idx === activeStepIdx
                return (
                  <button
                    key={step.id}
                    type="button"
                    title={step.title}
                    aria-label={step.title}
                    className={`focus-segment ${done ? 'done' : ''} ${active ? 'active' : ''}`}
                    onClick={() => {
                      stopPlayback()
                      setActiveStepIdx(idx)
                    }}
                  />
                )
              })}
            </div>

            {missingPrereqs.length > 0 && dismissedPrereqFor !== activeBlock.id && (
              <div className="focus-prereq-tip">
                <span>
                  Tip constructivo: este módulo se apoya en <strong>{missingPrereqs[0].title}</strong>.
                </span>
                <div className="focus-prereq-actions">
                  <button
                    type="button"
                    className="ghost-link"
                    onClick={() => openBlock(missingPrereqs[0].id)}
                  >
                    Ir a {missingPrereqs[0].title}
                  </button>
                  <button
                    type="button"
                    className="ghost-dismiss"
                    onClick={() => setDismissedPrereqFor(activeBlock.id)}
                    aria-label="Cerrar recomendación"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            {activeStep.type === 'lesson' ? (
              <article className="focus-article">
                <header className="focus-article-head">
                  <div className="focus-head-row">
                    <UnitIllustration unitId={activeBlock.id} size={36} />
                    <div>
                      <span className="focus-unit-label">
                        Curso {activeCourse.number} · Módulo {activeBlock.number}: {activeBlock.title}
                      </span>
                      <h2>{activeStep.title}</h2>
                    </div>
                  </div>
                  <p className="focus-lead">{activeStep.keyIdea}</p>
                </header>

                <ul className="focus-bullets">
                  {activeStep.bullets.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>

                <section className="focus-interactive">
                  <div className="focus-section-label">Probá e interactuá</div>
                  <LessonWidget widgetType={activeStep.widget} />
                </section>

                <aside className="focus-guitar-note">
                  <strong>En tu guitarra (1 min)</strong>
                  <p>{activeStep.guitarChallenge}</p>
                  {activeBlock.id === 'b5' && (
                    <Link to="/practica?mode=POWER_CHORDS" className="btn-quiet theory-bridge-link focus-bridge-btn">
                      Practicar Power Chords en el Gimnasio →
                    </Link>
                  )}
                </aside>

                <footer className="focus-footer">
                  <div>
                    {activeStepIdx > 0 && (
                      <button
                        type="button"
                        className="btn-quiet"
                        onClick={() => {
                          stopPlayback()
                          setActiveStepIdx(i => i - 1)
                        }}
                      >
                        ← Anterior
                      </button>
                    )}
                  </div>
                  <button
                    type="button"
                    className="play-btn"
                    onClick={async () => {
                      stopPlayback()
                      await handleCompleteStep(activeStep.id, 100)
                      if (activeStepIdx < activeBlock.steps.length - 1) {
                        setActiveStepIdx(i => i + 1)
                        window.scrollTo({ top: 0, behavior: 'smooth' })
                      }
                    }}
                  >
                    {activeStepIdx === activeBlock.steps.length - 2
                      ? 'Ir al Desafío →'
                      : isStepDone(activeStep.id)
                        ? 'Siguiente →'
                        : 'Completar y seguir →'}
                  </button>
                </footer>
              </article>
            ) : (
              <TheoryQuiz
                key={activeStep.id}
                generateQuestions={activeStep.generateQuestions}
                onComplete={(score) => handleCompleteStep(activeStep.id, score)}
                onNextBlock={() => {
                  if (nextAvailableBlock) openBlock(nextAvailableBlock.id)
                  else setView('COURSE')
                }}
                nextBlockLabel={
                  nextAvailableBlock
                    ? `Siguiente: ${nextAvailableBlock.title} →`
                    : `Volver a ${activeCourse.title}`
                }
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
