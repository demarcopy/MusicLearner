import { useState } from 'react'
import { GUITAR_STRINGS, getNoteAtFret, samePitchClass } from '../utils/musicNotes'
import { playNote } from '../utils/audioEngine'
import './Fretboard.css'

const INLAY_FRETS = [3, 5, 7, 9, 12]

export default function Fretboard({
  maxFret = 12,
  highlightedNotes = [],
  highlightedPositions = [],
  showAllNotes = false,
  interactive = true,
  targetStringNumber = null,
  onFretClick = null
}) {
  const [lastClicked, setLastClicked] = useState(null)

  const leftPad = 78
  const rightPad = 16
  const topPad = 18
  const bottomPad = 24
  const fretWidth = 44
  const stringGap = 24

  const numStrings = GUITAR_STRINGS.length
  const fretboardWidth = maxFret * fretWidth
  const width = leftPad + fretboardWidth + rightPad
  const height = topPad + (numStrings - 1) * stringGap + bottomPad

  const getFretCenterX = (fret) => {
    if (fret === 0) return leftPad - 15
    return leftPad + (fret - 0.5) * fretWidth
  }

  const getStringY = (stringIdx) => topPad + stringIdx * stringGap

  const handleClick = (stringObj, fret) => {
    if (!interactive) return
    const noteInfo = getNoteAtFret(stringObj.openNote, fret)
    playNote(noteInfo.fullNote)
    const clickedData = {
      stringNumber: stringObj.number,
      stringLabel: stringObj.label,
      fret,
      ...noteInfo
    }
    setLastClicked(clickedData)
    if (onFretClick) onFretClick(clickedData)
  }

  const findHighlight = (stringNumber, fret, fullNote) => {
    const posMatch = highlightedPositions.find(
      p => p.stringNumber === stringNumber && p.fret === fret
    )
    if (posMatch) return posMatch

    const noteMatch = highlightedNotes.find(item => {
      const targetNote = typeof item === 'string' ? item : item.note
      return samePitchClass(targetNote, fullNote)
    })
    if (noteMatch) {
      return typeof noteMatch === 'string'
        ? { variant: 'primary' }
        : { variant: noteMatch.variant || 'secondary', color: noteMatch.color, label: noteMatch.label }
    }
    return null
  }

  const resolveFill = (highlight, isLast) => {
    if (highlight?.color) return highlight.color
    if (highlight?.variant === 'primary') return 'var(--primary-color)'
    if (highlight?.variant === 'danger') return '#dc2626'
    if (highlight) return 'var(--secondary-note)'
    if (isLast) return 'var(--primary-color)'
    return 'var(--surface-color)'
  }

  const resolveTextFill = (highlight, isLast) => {
    if (highlight?.variant === 'primary' || isLast) return 'var(--primary-on)'
    if (highlight?.variant === 'danger' || highlight) return '#ffffff'
    return 'var(--text-secondary)'
  }

  return (
    <div className="fretboard-wrapper">
      <div className="fretboard-scroll">
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="fretboard-interactive-svg"
          role="img"
          aria-label="Diapasón interactivo de guitarra"
        >
          {/* Madera del mástil */}
          <rect
            x={leftPad}
            y={topPad - 8}
            width={fretboardWidth}
            height={(numStrings - 1) * stringGap + 16}
            rx="5"
            fill="var(--fretboard-wood)"
            stroke="var(--border-subtle)"
          />

          {/* Inlays */}
          {INLAY_FRETS.filter(f => f <= maxFret).map(fret => {
            const cx = getFretCenterX(fret)
            const midY = topPad + ((numStrings - 1) * stringGap) / 2
            if (fret === 12) {
              return (
                <g key={`inlay-${fret}`}>
                  <circle cx={cx} cy={midY - stringGap} r="4" fill="var(--fretboard-inlay)" />
                  <circle cx={cx} cy={midY + stringGap} r="4" fill="var(--fretboard-inlay)" />
                </g>
              )
            }
            return <circle key={`inlay-${fret}`} cx={cx} cy={midY} r="4" fill="var(--fretboard-inlay)" />
          })}

          {/* Trastes metálicos */}
          {Array.from({ length: maxFret + 1 }, (_, fret) => {
            const x = leftPad + fret * fretWidth
            return (
              <g key={`fret-${fret}`}>
                <line
                  x1={x}
                  y1={topPad - 8}
                  x2={x}
                  y2={topPad + (numStrings - 1) * stringGap + 8}
                  stroke={fret === 0 ? 'var(--fretboard-nut)' : 'var(--fretboard-fret)'}
                  strokeWidth={fret === 0 ? '4.5' : '1.5'}
                />
                {fret > 0 && (
                  <text
                    x={getFretCenterX(fret)}
                    y={height - 6}
                    textAnchor="middle"
                    fill={INLAY_FRETS.includes(fret) ? 'var(--text-color)' : 'var(--text-muted)'}
                    fontSize="10.5"
                    fontWeight={INLAY_FRETS.includes(fret) ? '700' : '400'}
                  >
                    {fret}
                  </text>
                )}
              </g>
            )
          })}

          {/* Cuerdas y etiquetas */}
          {GUITAR_STRINGS.map((str, idx) => {
            const y = getStringY(idx)
            const dimmed = targetStringNumber !== null && targetStringNumber !== str.number
            return (
              <g key={str.number} opacity={dimmed ? 0.3 : 1}>
                <text
                  x={46}
                  y={y + 3.5}
                  textAnchor="end"
                  fill={targetStringNumber === str.number ? 'var(--primary-color)' : 'var(--text-secondary)'}
                  fontSize="10.5"
                  fontWeight="600"
                >
                  {str.label}
                </text>
                <line
                  x1={leftPad}
                  y1={y}
                  x2={leftPad + fretboardWidth}
                  y2={y}
                  stroke={targetStringNumber === str.number ? 'var(--primary-color)' : 'var(--fretboard-string)'}
                  strokeWidth={Math.max(1.1, str.thickness * 0.72)}
                />
              </g>
            )
          })}

          {/* Puntos interactivos */}
          {GUITAR_STRINGS.map((str, sIdx) => {
            const y = getStringY(sIdx)
            const dimmed = targetStringNumber !== null && targetStringNumber !== str.number
            return Array.from({ length: maxFret + 1 }, (_, fret) => {
              const noteInfo = getNoteAtFret(str.openNote, fret)
              const highlight = findHighlight(str.number, fret, noteInfo.fullNote)
              const isLast =
                lastClicked &&
                lastClicked.stringNumber === str.number &&
                lastClicked.fret === fret
              const cx = getFretCenterX(fret)

              const visible = Boolean(highlight || showAllNotes || isLast)
              const label = highlight?.label || noteInfo.esName

              return (
                <g
                  key={`${str.number}-${fret}`}
                  className={interactive ? 'fret-cell clickable' : 'fret-cell'}
                  opacity={dimmed && !highlight ? 0.25 : 1}
                  onClick={() => handleClick(str, fret)}
                >
                  <rect
                    x={fret === 0 ? leftPad - 26 : leftPad + (fret - 1) * fretWidth}
                    y={y - stringGap / 2}
                    width={fret === 0 ? 24 : fretWidth}
                    height={stringGap}
                    fill="transparent"
                  />
                  {visible && (
                    <>
                      <circle
                        cx={cx}
                        cy={y}
                        r={highlight ? 10 : 8.5}
                        fill={resolveFill(highlight, isLast)}
                        stroke={isLast ? 'var(--text-color)' : 'none'}
                        strokeWidth={isLast ? '1.5' : '0'}
                      />
                      <text
                        x={cx}
                        y={y + 3.2}
                        textAnchor="middle"
                        fill={resolveTextFill(highlight, isLast)}
                        fontSize={label.length > 3 ? '8' : '9'}
                        fontWeight="700"
                      >
                        {label}
                      </text>
                    </>
                  )}
                </g>
              )
            })
          })}
        </svg>
      </div>

      {interactive && (
        <div className="fretboard-caption">
          {lastClicked ? (
            <span>
              🔊 Tocaste <strong>{lastClicked.esName} ({lastClicked.pitchClass})</strong> · {lastClicked.stringLabel}, {lastClicked.fret === 0 ? 'al aire' : `traste ${lastClicked.fret}`}
            </span>
          ) : (
            <span>Hacé clic en cualquier cuerda o traste para escuchar la nota.</span>
          )}
        </div>
      )}
    </div>
  )
}
