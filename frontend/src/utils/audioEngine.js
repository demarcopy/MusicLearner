import { Note } from '@tonaljs/tonal'

let audioCtx = null
let activeUiTimers = []
let activeSchedulerId = null
let activeVoices = new Set()
let playbackToken = 0

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function scheduleUiCallback(callback, delayMs, token) {
  const timer = setTimeout(() => {
    if (token !== playbackToken) return
    callback()
  }, Math.max(0, Math.round(delayMs)))
  activeUiTimers.push(timer)
  return timer
}

function registerVoice(oscs, gain, ctx) {
  const voice = { oscs, gain, ctx }
  activeVoices.add(voice)
  const primaryOsc = oscs[0]
  if (primaryOsc) {
    primaryOsc.onended = () => {
      activeVoices.delete(voice)
      try {
        gain.disconnect()
      } catch {
        // Nodo ya desconectado
      }
    }
  }
}

export function stopPlayback() {
  playbackToken += 1

  if (activeSchedulerId !== null) {
    clearInterval(activeSchedulerId)
    activeSchedulerId = null
  }

  for (const id of activeUiTimers) {
    clearTimeout(id)
  }
  activeUiTimers = []

  const voicesToStop = Array.from(activeVoices)
  activeVoices.clear()

  for (const voice of voicesToStop) {
    try {
      const now = voice.ctx.currentTime
      voice.gain.gain.cancelScheduledValues(now)
      voice.gain.gain.setTargetAtTime(0.0001, now, 0.008)
      for (const osc of voice.oscs) {
        try {
          osc.stop(now + 0.03)
        } catch {
          // Oscilador ya detenido o no iniciado
        }
      }
      setTimeout(() => {
        try {
          voice.gain.disconnect()
        } catch {
          // Ya desconectado
        }
      }, 45)
    } catch {
      // Contexto no disponible
    }
  }
}

// Primitiva con timestamp exacto en reloj de hardware Web Audio
export function playNoteAt(noteName, startTime, duration = 0.85, volume = 0.22) {
  try {
    const freq = Note.freq(noteName)
    if (!freq) return

    const ctx = getAudioContext()
    const when = Math.max(startTime ?? ctx.currentTime, ctx.currentTime)

    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const harmGain = ctx.createGain()
    const gain = ctx.createGain()

    osc1.type = 'triangle'
    osc1.frequency.setValueAtTime(freq, when)

    osc2.type = 'sine'
    osc2.frequency.setValueAtTime(freq * 2, when)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(Math.min(freq * 6, 3200), when)
    filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.5, 450), when + duration)

    harmGain.gain.setValueAtTime(0.18, when)

    gain.gain.setValueAtTime(0.0008, when)
    gain.gain.linearRampToValueAtTime(volume, when + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0008, when + duration)

    osc1.connect(filter)
    osc2.connect(harmGain)
    harmGain.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    registerVoice([osc1, osc2], gain, ctx)

    osc1.start(when)
    osc2.start(when)
    osc1.stop(when + duration + 0.02)
    osc2.stop(when + duration + 0.02)
  } catch {
    // Web Audio puede no estar disponible hasta interacción del usuario
  }
}

export function playMetronomeTickAt(level = 'weak', startTime = null) {
  try {
    const ctx = getAudioContext()
    const when = Math.max(startTime ?? ctx.currentTime, ctx.currentTime)

    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    const freq = level === 'strong' ? 1250 : level === 'medium' ? 950 : 720
    const vol = level === 'strong' ? 0.16 : level === 'medium' ? 0.11 : 0.08

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, when)

    gain.gain.setValueAtTime(vol, when)
    gain.gain.exponentialRampToValueAtTime(0.001, when + 0.06)

    osc.connect(gain)
    gain.connect(ctx.destination)

    registerVoice([osc], gain, ctx)

    osc.start(when)
    osc.stop(when + 0.065)
  } catch {
    // AudioContext bloqueado
  }
}

// Síntesis cálida estilo cuerda pulsada con filtro lowpass
export function playNote(noteName, duration = 0.85, volume = 0.22) {
  try {
    const ctx = getAudioContext()
    playNoteAt(noteName, ctx.currentTime, duration, volume)
  } catch {
    // Web Audio no disponible
  }
}

export function playSequence(notes, stepMs = 380, onStep = null, onDone = null) {
  stopPlayback()
  if (!Array.isArray(notes) || notes.length === 0) return

  const token = playbackToken
  const ctx = getAudioContext()
  const baseTime = ctx.currentTime + 0.03
  const stepSec = stepMs / 1000

  notes.forEach((note, idx) => {
    const noteTime = baseTime + idx * stepSec
    playNoteAt(note, noteTime, 0.7, 0.22)
    if (onStep) {
      scheduleUiCallback(() => onStep(idx, note), (noteTime - ctx.currentTime) * 1000, token)
    }
  })

  const endDelayMs = ((baseTime + notes.length * stepSec) - ctx.currentTime) * 1000 + 200
  if (onStep || onDone) {
    scheduleUiCallback(() => {
      if (onStep) onStep(-1, null)
      if (onDone) onDone()
    }, endDelayMs, token)
  }
}

export function playChord(notes) {
  stopPlayback()
  if (!Array.isArray(notes) || notes.length === 0) return

  const ctx = getAudioContext()
  const baseTime = ctx.currentTime + 0.02
  notes.forEach((note, idx) => {
    playNoteAt(note, baseTime + idx * 0.045, 1.35, 0.16)
  })
}

export function playHarmonicInterval(noteA, noteB) {
  stopPlayback()
  const ctx = getAudioContext()
  const now = ctx.currentTime + 0.02
  playNoteAt(noteA, now, 1.2, 0.18)
  playNoteAt(noteB, now, 1.2, 0.18)
}

export function playRhythmFigure(figure = 'quarter', bpm = 84, onStep = null, onDone = null) {
  stopPlayback()
  const token = playbackToken
  const ctx = getAudioContext()
  const baseTime = ctx.currentTime + 0.04
  const beatSec = 60 / bpm
  const eighthSec = beatSec / 2

  const triggerMap = {
    whole: { steps: [0], durationSec: beatSec * 3.8 },
    half: { steps: [0, 4], durationSec: beatSec * 1.85 },
    quarter: { steps: [0, 2, 4, 6], durationSec: beatSec * 0.85 },
    eighth: { steps: [0, 1, 2, 3, 4, 5, 6, 7], durationSec: eighthSec * 0.85 }
  }
  const cfg = triggerMap[figure] || triggerMap.quarter

  for (let sub = 0; sub < 8; sub++) {
    const stepTime = baseTime + sub * eighthSec
    if (sub % 2 === 0) {
      playMetronomeTickAt(sub === 0 ? 'strong' : 'weak', stepTime)
    }
    if (cfg.steps.includes(sub)) {
      playNoteAt('E3', stepTime, cfg.durationSec, 0.2)
    }
    if (onStep) {
      scheduleUiCallback(() => onStep(sub), (stepTime - ctx.currentTime) * 1000, token)
    }
  }

  const endDelayMs = ((baseTime + 8 * eighthSec) - ctx.currentTime) * 1000 + 150
  scheduleUiCallback(() => {
    if (onStep) onStep(-1)
    if (onDone) onDone()
  }, endDelayMs, token)
}

export function playStrumPattern(pattern = ['D', '-', 'D', 'U', '-', 'U', 'D', 'U'], bpm = 86, onStep = null, onDone = null) {
  stopPlayback()
  const token = playbackToken
  const ctx = getAudioContext()
  const baseTime = ctx.currentTime + 0.04
  const eighthSec = (60 / bpm) / 2
  const downNotes = ['E2', 'B2', 'E3', 'G3', 'B3']
  const upNotes = ['E4', 'B3', 'G3']

  const totalSteps = pattern.length * 2
  for (let i = 0; i < totalSteps; i++) {
    const idx = i % pattern.length
    const action = pattern[idx]
    const stepTime = baseTime + i * eighthSec

    if (action === 'D') {
      downNotes.forEach((n, nIdx) => {
        playNoteAt(n, stepTime + nIdx * 0.014, 0.42, 0.11)
      })
    } else if (action === 'U') {
      upNotes.forEach((n, nIdx) => {
        playNoteAt(n, stepTime + nIdx * 0.012, 0.34, 0.1)
      })
    } else if (action === 'X') {
      playMetronomeTickAt('medium', stepTime)
    }

    if (onStep) {
      scheduleUiCallback(() => onStep(idx), (stepTime - ctx.currentTime) * 1000, token)
    }
  }

  const endDelayMs = ((baseTime + totalSteps * eighthSec) - ctx.currentTime) * 1000 + 140
  scheduleUiCallback(() => {
    if (onStep) onStep(-1)
    if (onDone) onDone()
  }, endDelayMs, token)
}

export function playBeatPattern(timeSignature = '4/4', bpm = 90, onBeat = null, onDone = null) {
  stopPlayback()
  const token = playbackToken
  const ctx = getAudioContext()
  const baseTime = ctx.currentTime + 0.04

  const configs = {
    '4/4': { beats: 4, stepSec: 60 / bpm, accents: { 0: 'strong' } },
    '3/4': { beats: 3, stepSec: 60 / bpm, accents: { 0: 'strong' } },
    '6/8': { beats: 6, stepSec: (60 / bpm) / 2, accents: { 0: 'strong', 3: 'medium' } }
  }
  const cfg = configs[timeSignature] || configs['4/4']
  const totalBeats = cfg.beats * 2

  for (let i = 0; i < totalBeats; i++) {
    const beatInBar = i % cfg.beats
    const level = cfg.accents[beatInBar] || 'weak'
    const beatTime = baseTime + i * cfg.stepSec

    playMetronomeTickAt(level, beatTime)
    if (onBeat) {
      scheduleUiCallback(() => onBeat(beatInBar), (beatTime - ctx.currentTime) * 1000, token)
    }
  }

  const endDelayMs = ((baseTime + totalBeats * cfg.stepSec) - ctx.currentTime) * 1000 + 120
  scheduleUiCallback(() => {
    if (onBeat) onBeat(-1)
    if (onDone) onDone()
  }, endDelayMs, token)
}

// Scheduler lookahead de alta precisión para metrónomo continuo
export function startMetronomeLoop({
  bpm = 60,
  beatsPerBar = 4,
  countInBars = 0,
  onBeat = null,
  onBarChange = null
} = {}) {
  stopPlayback()

  const safeBpm = Math.max(1, Number(bpm) || 60)
  const stepSec = 60 / safeBpm
  const lookaheadMs = 25
  const scheduleAheadSec = 0.12

  const token = playbackToken
  const ctx = getAudioContext()

  let nextNoteTime = ctx.currentTime + 0.05
  let stepCount = 0

  const scheduler = () => {
    if (token !== playbackToken) return

    while (nextNoteTime < ctx.currentTime + scheduleAheadSec) {
      const beatIndex = stepCount % beatsPerBar
      const barIndex = Math.floor(stepCount / beatsPerBar)
      const isCountIn = barIndex < countInBars
      const isAccent = beatIndex === 0
      const level = isCountIn
        ? (isAccent ? 'medium' : 'weak')
        : (isAccent ? 'strong' : 'weak')

      playMetronomeTickAt(level, nextNoteTime)

      const delayMs = (nextNoteTime - ctx.currentTime) * 1000
      const payload = {
        beatIndex,
        barIndex: Math.max(0, barIndex - countInBars),
        isAccent,
        isCountIn,
        countInRemaining: isCountIn ? (beatsPerBar - beatIndex) : 0
      }

      if (onBeat) {
        scheduleUiCallback(() => onBeat(payload), delayMs, token)
      }
      if (onBarChange && isAccent && !isCountIn) {
        scheduleUiCallback(() => onBarChange(payload), delayMs, token)
      }

      nextNoteTime += stepSec
      stepCount += 1
    }
  }

  scheduler()
  activeSchedulerId = setInterval(scheduler, lookaheadMs)
  return () => {
    if (token === playbackToken) stopPlayback()
  }
}

export function stopMetronomeLoop() {
  stopPlayback()
}

// Notificaciones sonoras para Rutinas (soporte REQ-06)
export function playPhaseTransitionSound() {
  try {
    const ctx = getAudioContext()
    const now = ctx.currentTime + 0.02
    playNoteAt('E4', now, 0.35, 0.18)
    playNoteAt('B4', now + 0.14, 0.5, 0.2)
  } catch {
    // Web Audio no disponible
  }
}

export function playRoutineCompleteSound() {
  try {
    const ctx = getAudioContext()
    const now = ctx.currentTime + 0.02
    const notes = ['C4', 'E4', 'G4', 'C5']
    notes.forEach((n, idx) => {
      playNoteAt(n, now + idx * 0.11, 0.7, 0.18)
    })
  } catch {
    // Web Audio no disponible
  }
}

// Fase 3 (b7, b8): arpegia cada grado y luego rasguea el acorde completo
export function playArpeggioAndChord(notes, stepMs = 260, onStep = null, onDone = null) {
  stopPlayback()
  if (!Array.isArray(notes) || notes.length === 0) return

  const token = playbackToken
  const ctx = getAudioContext()
  const baseTime = ctx.currentTime + 0.03
  const stepSec = stepMs / 1000

  notes.forEach((note, idx) => {
    const noteTime = baseTime + idx * stepSec
    playNoteAt(note, noteTime, 0.75, 0.2)
    if (onStep) {
      scheduleUiCallback(() => onStep(idx), (noteTime - ctx.currentTime) * 1000, token)
    }
  })

  const strumStart = baseTime + notes.length * stepSec + 0.18
  notes.forEach((note, idx) => {
    playNoteAt(note, strumStart + idx * 0.04, 1.3, 0.15)
  })
  if (onStep) {
    scheduleUiCallback(() => onStep(notes.length), (strumStart - ctx.currentTime) * 1000, token)
  }

  const endDelayMs = ((strumStart + 1.25) - ctx.currentTime) * 1000
  scheduleUiCallback(() => {
    if (onStep) onStep(-1)
    if (onDone) onDone()
  }, endDelayMs, token)
}

// Fase 4 (b12): reproduce progresiones de acordes a tempo con callback sincronizado
export function playProgression(
  chordsNotesList,
  bpm = 92,
  beatsPerChord = 4,
  onChordIndex = null,
  onDone = null
) {
  stopPlayback()
  if (!Array.isArray(chordsNotesList) || chordsNotesList.length === 0) return

  const token = playbackToken
  const ctx = getAudioContext()
  const baseTime = ctx.currentTime + 0.04
  const beatSec = 60 / Math.max(40, bpm)
  const chordDurSec = beatSec * beatsPerChord

  chordsNotesList.forEach((chordNotes, cIdx) => {
    const chordStart = baseTime + cIdx * chordDurSec
    if (Array.isArray(chordNotes)) {
      chordNotes.forEach((note, nIdx) => {
        playNoteAt(note, chordStart + nIdx * 0.035, Math.min(chordDurSec * 0.92, 2.2), 0.15)
      })
    }
    if (onChordIndex) {
      scheduleUiCallback(() => onChordIndex(cIdx), (chordStart - ctx.currentTime) * 1000, token)
    }
  })

  const endDelayMs = ((baseTime + chordsNotesList.length * chordDurSec) - ctx.currentTime) * 1000 + 120
  scheduleUiCallback(() => {
    if (onChordIndex) onChordIndex(-1)
    if (onDone) onDone()
  }, endDelayMs, token)
}

// Fase 4 (b-extra): sintetiza técnicas de tablatura (hammer, pull, slide, bend, mute)
export function playGuitarTechnique(type, noteA = 'C4', noteB = 'D4') {
  stopPlayback()
  try {
    const ctx = getAudioContext()
    const now = ctx.currentTime + 0.02

    if (type === 'mute') {
      playMetronomeTickAt('medium', now)
      playMetronomeTickAt('weak', now + 0.14)
      return
    }

    const freqA = Note.freq(noteA)
    const freqB = Note.freq(noteB)
    if (!freqA || !freqB) return

    if (type === 'hammer' || type === 'pull') {
      playNoteAt(noteA, now, 0.28, 0.22)
      playNoteAt(noteB, now + 0.22, 0.75, 0.17)
      return
    }

    // Slide y Bend usan rampa continua de frecuencia sobre la misma cuerda
    const osc = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freqA, now)
    if (type === 'slide') {
      osc.frequency.setValueAtTime(freqA, now + 0.16)
      osc.frequency.linearRampToValueAtTime(freqB, now + 0.34)
    } else {
      // bend
      osc.frequency.setValueAtTime(freqA, now + 0.14)
      osc.frequency.exponentialRampToValueAtTime(freqB, now + 0.48)
    }

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(Math.min(freqB * 5, 3000), now)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(0.22, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.05)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    registerVoice([osc], gain, ctx)
    osc.start(now)
    osc.stop(now + 1.08)
  } catch {
    // Web Audio no disponible
  }
}
