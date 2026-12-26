import './ChordDiagram.css'

// -1: X (No rasguear), 0: Cuerda suelta, >0: Traste a pisar
const chordShapes = {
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
  'B5': [-1, 2, 4, 4, -1, -1]
}

export default function ChordDiagram({ chordName }) {
  const shape = chordShapes[chordName]
  if (!shape) return null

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

  const width = 136
  const height = 152
  const numStrings = 6
  const numFrets = 4

  const hSpacing = width / (numStrings - 1)
  const vSpacing = height / numFrets
  const stringNames = ['MI', 'LA', 'RE', 'SOL', 'SI', 'mi']

  return (
    <div className="chord-diagram">
      <div className="diagram-header" style={{ marginBottom: '2px' }}>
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

      <svg width={width} height={height} className="fretboard-svg">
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

        {shape.map((fret, i) => {
          if (fret > 0) {
            const relativeFret = fret - startFret + 1
            if (relativeFret >= 1 && relativeFret <= 4) {
              return (
                <circle
                  key={`dot-${i}`}
                  cx={i * hSpacing}
                  cy={(relativeFret - 0.5) * vSpacing}
                  r="11"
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
