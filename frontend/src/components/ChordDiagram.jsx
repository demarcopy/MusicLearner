import './ChordDiagram.css'

// [6ª MI, 5ª LA, 4ª RE, 3ª SOL, 2ª SI, 1ª mi]
// -1: X (No rasguear), 0: Cuerda suelta, >0: Traste a pisar
const chordShapes = {
  // Tríadas y Power Chords base
  'C': [-1, 3, 2, 0, 1, 0],
  'Cm': [-1, 3, 5, 5, 4, 3],
  'C5': [-1, 3, 5, 5, -1, -1],

  'D': [-1, -1, 0, 2, 3, 2],
  'Dm': [-1, -1, 0, 2, 3, 1],
  'D5': [-1, 5, 7, 7, -1, -1],

  'E': [0, 2, 2, 1, 0, 0],
  'Em': [0, 2, 2, 0, 0, 0],
  'E5': [0, 2, 2, -1, -1, -1],

  'F': [1, 3, 3, 2, 1, 1],
  'Fm': [1, 3, 3, 1, 1, 1],
  'F5': [1, 3, 3, -1, -1, -1],

  'G': [3, 2, 0, 0, 0, 3],
  'Gm': [3, 5, 5, 3, 3, 3],
  'G5': [3, 5, 5, -1, -1, -1],

  'A': [-1, 0, 2, 2, 2, 0],
  'Am': [-1, 0, 2, 2, 1, 0],
  'A5': [-1, 0, 2, 2, -1, -1],

  'B': [-1, 2, 4, 4, 4, 2],
  'Bm': [-1, 2, 4, 4, 3, 2],
  'B5': [-1, 2, 4, 4, -1, -1],

  // Acordes con séptima (maj7, 7, m7)
  'Cmaj7': [-1, 3, 2, 0, 0, 0],
  'C7': [-1, 3, 2, 3, 1, 0],
  'Cm7': [-1, 3, 5, 3, 4, 3],

  'Dmaj7': [-1, -1, 0, 2, 2, 2],
  'D7': [-1, -1, 0, 2, 1, 2],
  'Dm7': [-1, -1, 0, 2, 1, 1],

  'Emaj7': [0, 2, 1, 1, 0, 0],
  'E7': [0, 2, 0, 1, 0, 0],
  'Em7': [0, 2, 0, 0, 0, 0],

  'Fmaj7': [-1, -1, 3, 2, 1, 0],
  'F7': [1, 3, 1, 2, 1, 1],
  'Fm7': [1, 3, 1, 1, 1, 1],

  'Gmaj7': [3, 2, 0, 0, 0, 2],
  'G7': [3, 2, 0, 0, 0, 1],
  'Gm7': [3, 5, 3, 3, 3, 3],

  'Amaj7': [-1, 0, 2, 1, 2, 0],
  'A7': [-1, 0, 2, 0, 2, 0],
  'Am7': [-1, 0, 2, 0, 1, 0],

  'Bmaj7': [-1, 2, 4, 3, 4, 2],
  'B7': [-1, 2, 1, 2, 0, 2],
  'Bm7': [-1, 2, 4, 2, 3, 2],

  // Cejillas y acordes diatónicos adicionales
  'Bb': [-1, 1, 3, 3, 3, 1],
  'F#m': [2, 4, 4, 2, 2, 2],
  'C#m': [-1, 4, 6, 6, 5, 4],

  'Bdim': [-1, 2, 3, 4, 3, -1],
  'F#dim': [2, 3, 4, 2, -1, -1],
  'C#dim': [-1, 4, 5, 6, 5, -1],
  'G#dim': [4, 5, 6, 4, -1, -1],
  'Edim': [0, 1, 2, 0, -1, -1]
}

function detectBarre(shape, explicitBarreFret) {
  if (explicitBarreFret && explicitBarreFret > 0) {
    const indices = shape
      .map((f, idx) => (f === explicitBarreFret ? idx : -1))
      .filter(idx => idx !== -1)
    if (indices.length >= 2) {
      return {
        fret: explicitBarreFret,
        fromString: indices[0],
        toString: indices[indices.length - 1]
      }
    }
    return null
  }

  const played = shape.filter(f => f > 0)
  if (played.length < 2) return null

  const minFret = Math.min(...played)
  const indices = shape
    .map((f, idx) => (f === minFret ? idx : -1))
    .filter(idx => idx !== -1)

  if (indices.length < 2) return null

  const firstIdx = indices[0]
  const lastIdx = indices[indices.length - 1]
  const span = shape.slice(firstIdx, lastIdx + 1)

  if (span.some(f => f < minFret)) return null

  const isFullBarre = firstIdx <= 1 && lastIdx === 5
  const isPartialTrebleBarre = lastIdx === 5 && span.every(f => f === minFret)

  if (isFullBarre || isPartialTrebleBarre) {
    return { fret: minFret, fromString: firstIdx, toString: lastIdx }
  }
  return null
}

export default function ChordDiagram({
  chordName,
  customShape = null,
  barreFret = null,
  showFallback = false
}) {
  const shape = Array.isArray(customShape) && customShape.length === 6
    ? customShape
    : chordShapes[chordName]

  if (!shape) {
    if (!showFallback) return null
    return (
      <div className="chord-diagram-fallback">
        Sin diagrama abierto para <strong>{chordName}</strong>; mirá las notas en el diapasón.
      </div>
    )
  }

  const playedFrets = shape.filter(f => f > 0)
  let minFret = 1
  let maxFret = 4

  if (playedFrets.length > 0) {
    minFret = Math.min(...playedFrets)
    maxFret = Math.max(...playedFrets)
  }

  let startFret = 1
  if (maxFret > 4) {
    startFret = minFret
  }

  const barre = detectBarre(shape, barreFret)

  const width = 136
  const height = 152
  const numStrings = 6
  const numFrets = 4

  const hSpacing = width / (numStrings - 1)
  const vSpacing = height / numFrets
  const stringNames = ['MI', 'LA', 'RE', 'SOL', 'SI', 'mi']

  const barreRelative = barre ? barre.fret - startFret + 1 : null
  const showBarre = Boolean(barre && barreRelative >= 1 && barreRelative <= 4)

  return (
    <div className="chord-diagram">
      <div className="diagram-header diagram-note-row">
        {stringNames.map((note, i) => (
          <div key={`note-${i}`} className="string-status string-note-label">
            {note}
          </div>
        ))}
      </div>

      <div className="diagram-header">
        {shape.map((fret, i) => (
          <div key={i} className={`string-status ${fret === -1 ? 'muted' : fret === 0 ? 'open' : ''}`}>
            {fret === -1 ? 'X' : fret === 0 ? 'O' : ''}
          </div>
        ))}
      </div>

      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="fretboard-svg"
        role="img"
        aria-label={chordName ? `Diagrama del acorde ${chordName}` : 'Diagrama de acorde de guitarra'}
      >
        {[0, 1, 2, 3, 4].map(i => (
          <line
            key={`fret-${i}`}
            x1="0" y1={i * vSpacing}
            x2={width} y2={i * vSpacing}
            stroke={i === 0 && startFret === 1 ? 'var(--fretboard-nut)' : 'var(--fretboard-fret)'}
            strokeWidth={i === 0 && startFret === 1 ? '5' : '1.6'}
          />
        ))}

        {[0, 1, 2, 3, 4, 5].map(i => (
          <line
            key={`string-${i}`}
            x1={i * hSpacing} y1="0"
            x2={i * hSpacing} y2={height}
            stroke="var(--fretboard-string)"
            strokeWidth={i < 3 ? '2.4' : '1.3'}
          />
        ))}

        {showBarre && (
          <rect
            x={barre.fromString * hSpacing - 9}
            y={(barreRelative - 0.5) * vSpacing - 9}
            width={(barre.toString - barre.fromString) * hSpacing + 18}
            height="18"
            rx="9"
            fill="var(--primary-color)"
            opacity="0.9"
          />
        )}

        {shape.map((fret, i) => {
          if (fret > 0) {
            if (showBarre && fret === barre.fret && i >= barre.fromString && i <= barre.toString) {
              return null
            }
            const relativeFret = fret - startFret + 1
            if (relativeFret >= 1 && relativeFret <= 4) {
              return (
                <circle
                  key={`dot-${i}`}
                  cx={i * hSpacing}
                  cy={(relativeFret - 0.5) * vSpacing}
                  r="10.5"
                  fill="var(--primary-color)"
                />
              )
            }
          }
          return null
        })}
      </svg>

      {startFret > 1 && (
        <div className="fret-number">{startFret}fr</div>
      )}
    </div>
  )
}
