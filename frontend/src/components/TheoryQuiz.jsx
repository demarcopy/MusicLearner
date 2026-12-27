import { useState } from 'react'
import Fretboard from './Fretboard'
import ChordDiagram from './ChordDiagram'
import { MiniTabSvg, MiniStaffSvg } from './widgets/ReadingWidgets'
import { samePitchClass, formatBilingualNote } from '../utils/musicNotes'
import { stopPlayback } from '../utils/audioEngine'

export default function TheoryQuiz({ generateQuestions, onComplete, onNextBlock, nextBlockLabel }) {
  const [questions, setQuestions] = useState(() => generateQuestions())
  const [currentIndex, setCurrentIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState(null)
  const [clickedFret, setClickedFret] = useState(null)
  const [isCorrect, setIsCorrect] = useState(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [finished, setFinished] = useState(false)

  const currentQuestion = questions[currentIndex]

  const handleChoice = (option) => {
    if (isCorrect !== null) return
    stopPlayback()
    const right = option === currentQuestion.correctAnswer
    setSelectedAnswer(option)
    setIsCorrect(right)
    if (right) setCorrectCount(c => c + 1)
  }

  const handleFretboardPick = (clicked) => {
    if (isCorrect !== null) return
    const stringOk =
      !currentQuestion.targetStringNumber ||
      clicked.stringNumber === currentQuestion.targetStringNumber
    const fretOk =
      currentQuestion.targetFret === undefined ||
      clicked.fret === currentQuestion.targetFret
    const noteOk =
      !currentQuestion.targetNote ||
      samePitchClass(clicked.fullNote, currentQuestion.targetNote)
    const right = stringOk && fretOk && noteOk

    setClickedFret(clicked)
    setIsCorrect(right)
    if (right) setCorrectCount(c => c + 1)
  }

  const handleNext = () => {
    stopPlayback()
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(i => i + 1)
      setSelectedAnswer(null)
      setClickedFret(null)
      setIsCorrect(null)
    } else {
      const score = Math.round((correctCount / questions.length) * 100)
      setFinished(true)
      if (score >= 75 && onComplete) {
        onComplete(score)
      }
    }
  }

  const handleRestart = () => {
    stopPlayback()
    setQuestions(generateQuestions())
    setCurrentIndex(0)
    setSelectedAnswer(null)
    setClickedFret(null)
    setIsCorrect(null)
    setCorrectCount(0)
    setFinished(false)
  }

  if (finished) {
    const score = Math.round((correctCount / questions.length) * 100)
    const passed = score >= 75

    return (
      <div className={`quiz-result-card ${passed ? 'passed' : 'retry'}`}>
        <div style={{ fontSize: '4rem', lineHeight: 1 }}>{passed ? '🏆' : '🎯'}</div>
        <h3>{passed ? '¡Bloque Dominado!' : '¡Casi lo tenés!'}</h3>
        <p className="quiz-score-text">
          Acertaste <strong>{correctCount} de {questions.length}</strong> ({score}%)
        </p>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>
          {passed
            ? 'Excelente trabajo. Tu progreso ya quedó guardado.'
            : 'Necesitás al menos 75% para marcar este bloque como dominado. ¡Probá con un nuevo set de preguntas!'}
        </p>
        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button onClick={handleRestart} className="btn-quiet">
            🔄 Nuevo Desafío
          </button>
          {passed && onNextBlock && (
            <button onClick={onNextBlock} className="play-btn">
              {nextBlockLabel || 'Siguiente Unidad →'}
            </button>
          )}
        </div>
      </div>
    )
  }

  const fretboardHighlights = Array.isArray(currentQuestion.initialHighlights)
    ? [...currentQuestion.initialHighlights]
    : []
  if (currentQuestion.type === 'fretboard' && isCorrect !== null) {
    if (clickedFret) {
      fretboardHighlights.push({
        stringNumber: clickedFret.stringNumber,
        fret: clickedFret.fret,
        variant: isCorrect ? 'primary' : 'danger',
        label: clickedFret.esName
      })
    }
    if (isCorrect === false && currentQuestion.targetStringNumber && currentQuestion.targetFret !== undefined) {
      fretboardHighlights.push({
        stringNumber: currentQuestion.targetStringNumber,
        fret: currentQuestion.targetFret,
        variant: 'primary',
        label: currentQuestion.targetLabel || '✓'
      })
    }
  }

  return (
    <div className="quiz-card">
      <div className="quiz-header">
        <span className="quiz-counter">
          Pregunta {currentIndex + 1} de {questions.length}
        </span>
        <div className="quiz-dots">
          {questions.map((q, idx) => (
            <span
              key={q.id}
              className={`quiz-dot ${idx < currentIndex ? 'done' : idx === currentIndex ? 'current' : ''}`}
            />
          ))}
        </div>
      </div>

      <h3 className="quiz-prompt">{currentQuestion.prompt}</h3>

      {currentQuestion.chordDiagram && (
        <div className="quiz-visual-box">
          <ChordDiagram chordName={currentQuestion.chordDiagram} />
        </div>
      )}

      {currentQuestion.visualSnippet?.type === 'tab' && (
        <div className="quiz-visual-box">
          <MiniTabSvg
            compact
            items={[{
              type: 'note',
              stringNumber: currentQuestion.visualSnippet.stringNumber,
              fret: currentQuestion.visualSnippet.fret
            }]}
          />
        </div>
      )}

      {currentQuestion.visualSnippet?.type === 'staff' && (
        <div className="quiz-visual-box">
          <MiniStaffSvg singleNoteId={currentQuestion.visualSnippet.noteId} />
        </div>
      )}

      {currentQuestion.playAudio && (
        <div style={{ marginBottom: '18px' }}>
          <button
            type="button"
            className="audio-action-btn"
            onClick={currentQuestion.playAudio}
          >
            {currentQuestion.audioLabel || '🔊 Escuchar'}
          </button>
        </div>
      )}

      {currentQuestion.type === 'choice' && (
        <div className="quiz-options-grid">
          {currentQuestion.options.map(option => {
            let stateClass = ''
            if (isCorrect !== null) {
              if (option === currentQuestion.correctAnswer) stateClass = 'correct'
              else if (option === selectedAnswer) stateClass = 'wrong'
            }
            return (
              <button
                key={option}
                type="button"
                className={`quiz-option-btn ${stateClass}`}
                onClick={() => handleChoice(option)}
                disabled={isCorrect !== null}
              >
                {option}
              </button>
            )
          })}
        </div>
      )}

      {currentQuestion.type === 'fretboard' && (
        <div>
          {currentQuestion.hint && isCorrect === null && (
            <p className="quiz-hint">💡 {currentQuestion.hint}</p>
          )}
          <Fretboard
            maxFret={currentQuestion.maxFret || 12}
            interactive={isCorrect === null}
            targetStringNumber={currentQuestion.targetStringNumber}
            highlightedPositions={fretboardHighlights}
            highlightedNotes={
              isCorrect === false && currentQuestion.targetNote && currentQuestion.targetFret === undefined
                ? [{ note: currentQuestion.targetNote, variant: 'primary' }]
                : []
            }
            onFretClick={handleFretboardPick}
          />
          {clickedFret && isCorrect === false && (
            <p style={{ color: 'var(--danger-text)', fontSize: '0.88rem', marginTop: '6px' }}>
              Tocaste <strong>{formatBilingualNote(clickedFret.pitchClass)}</strong> en la {clickedFret.stringNumber}ª cuerda, traste {clickedFret.fret}.
            </p>
          )}
        </div>
      )}

      {isCorrect !== null && (
        <div className={`quiz-feedback ${isCorrect ? 'correct' : 'wrong'}`}>
          <div>
            <strong>{isCorrect ? '✅ ¡Correcto!' : '❌ No exactamente'}</strong>
            <p style={{ margin: '6px 0 0 0' }}>{currentQuestion.explanation}</p>
          </div>
          <button type="button" onClick={handleNext} className="play-btn" style={{ padding: '10px 22px', fontSize: '0.95rem' }}>
            {currentIndex < questions.length - 1 ? 'Siguiente →' : 'Ver Resultado'}
          </button>
        </div>
      )}
    </div>
  )
}
