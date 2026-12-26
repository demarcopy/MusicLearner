import { Note } from '@tonaljs/tonal'

let audioCtx = null
let activeTimers = []

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume()
  }
  return audioCtx
}

export function stopPlayback() {
  for (const id of activeTimers) {
    clearTimeout(id)
  }
  activeTimers = []
}

// Síntesis cálida estilo cuerda pulsada con filtro lowpass
export function playNote(noteName, duration = 0.85, volume = 0.22) {
  try {
    const freq = Note.freq(noteName)
    if (!freq) return

    const ctx = getAudioContext()
    const now = ctx.currentTime

    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    osc1.type = 'triangle'
    osc1.frequency.setValueAtTime(freq, now)

    osc2.type = 'sine'
    osc2.frequency.setValueAtTime(freq * 2, now)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(Math.min(freq * 6, 3200), now)
    filter.frequency.exponentialRampToValueAtTime(Math.max(freq * 1.5, 450), now + duration)

    const harmGain = ctx.createGain()
    harmGain.gain.setValueAtTime(0.18, now)

    gain.gain.setValueAtTime(0.001, now)
    gain.gain.linearRampToValueAtTime(volume, now + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration)

    osc1.connect(filter)
    osc2.connect(harmGain)
    harmGain.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)

    osc1.start(now)
    osc2.start(now)
    osc1.stop(now + duration + 0.02)
    osc2.stop(now + duration + 0.02)
  } catch {
    // Web Audio puede no estar disponible hasta interacción del usuario
  }
}

export function playSequence(notes, stepMs = 380, onStep = null) {
  stopPlayback()
  notes.forEach((note, idx) => {
    const timer = setTimeout(() => {
      playNote(note, 0.7)
      if (onStep) onStep(idx, note)
    }, idx * stepMs)
    activeTimers.push(timer)
  })
  if (onStep) {
    const clearTimer = setTimeout(() => onStep(-1, null), notes.length * stepMs + 200)
    activeTimers.push(clearTimer)
  }
}

export function playChord(notes) {
  stopPlayback()
  notes.forEach((note, idx) => {
    const timer = setTimeout(() => {
      playNote(note, 1.35, 0.16)
    }, idx * 45)
    activeTimers.push(timer)
  })
}

export function playHarmonicInterval(noteA, noteB) {
  stopPlayback()
  playNote(noteA, 1.2, 0.18)
  playNote(noteB, 1.2, 0.18)
}

export function playRhythmFigure(figure = 'quarter', bpm = 84, onStep = null, onDone = null) {
  stopPlayback()
  const beatMs = (60 / bpm) * 1000
  const eighthMs = beatMs / 2

  // 8 corcheas = 1 compás de 4/4
  const triggerMap = {
    whole: { steps: [0], durationSec: (beatMs * 3.8) / 1000 },
    half: { steps: [0, 4], durationSec: (beatMs * 1.85) / 1000 },
    quarter: { steps: [0, 2, 4, 6], durationSec: (beatMs * 0.85) / 1000 },
    eighth: { steps: [0, 1, 2, 3, 4, 5, 6, 7], durationSec: (eighthMs * 0.85) / 1000 }
  }
  const cfg = triggerMap[figure] || triggerMap.quarter

  for (let sub = 0; sub < 8; sub++) {
    const timer = setTimeout(() => {
      if (sub % 2 === 0) {
        playMetronomeTick(sub === 0 ? 'strong' : 'weak')
      }
      if (cfg.steps.includes(sub)) {
        playNote('E3', cfg.durationSec, 0.2)
      }
      if (onStep) onStep(sub)
    }, sub * eighthMs)
    activeTimers.push(timer)
  }

  const endTimer = setTimeout(() => {
    if (onStep) onStep(-1)
    if (onDone) onDone()
  }, 8 * eighthMs + 150)
  activeTimers.push(endTimer)
}

export function playStrumPattern(pattern = ['D', '-', 'D', 'U', '-', 'U', 'D', 'U'], bpm = 86, onStep = null, onDone = null) {
  stopPlayback()
  const eighthMs = ((60 / bpm) * 1000) / 2
  const downNotes = ['E2', 'B2', 'E3', 'G3', 'B3']
  const upNotes = ['E4', 'B3', 'G3']

  const totalSteps = pattern.length * 2 // 2 compases
  for (let i = 0; i < totalSteps; i++) {
    const idx = i % pattern.length
    const action = pattern[idx]
    const timer = setTimeout(() => {
      if (action === 'D') {
        downNotes.forEach((n, nIdx) => {
          const t = setTimeout(() => playNote(n, 0.42, 0.11), nIdx * 14)
          activeTimers.push(t)
        })
      } else if (action === 'U') {
        upNotes.forEach((n, nIdx) => {
          const t = setTimeout(() => playNote(n, 0.34, 0.1), nIdx * 12)
          activeTimers.push(t)
        })
      } else if (action === 'X') {
        playMetronomeTick('medium')
      }
      if (onStep) onStep(idx)
    }, i * eighthMs)
    activeTimers.push(timer)
  }

  const endTimer = setTimeout(() => {
    if (onStep) onStep(-1)
    if (onDone) onDone()
  }, totalSteps * eighthMs + 140)
  activeTimers.push(endTimer)
}

function playMetronomeTick(level = 'weak') {
  try {
    const ctx = getAudioContext()
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    const freq = level === 'strong' ? 1250 : level === 'medium' ? 950 : 720
    const vol = level === 'strong' ? 0.16 : level === 'medium' ? 0.11 : 0.08

    osc.type = 'triangle'
    osc.frequency.setValueAtTime(freq, now)

    gain.gain.setValueAtTime(vol, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06)

    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.065)
  } catch {
    // AudioContext bloqueado
  }
}

export function playBeatPattern(timeSignature = '4/4', bpm = 90, onBeat = null, onDone = null) {
  stopPlayback()
  const configs = {
    '4/4': { beats: 4, stepMs: (60 / bpm) * 1000, accents: { 0: 'strong' } },
    '3/4': { beats: 3, stepMs: (60 / bpm) * 1000, accents: { 0: 'strong' } },
    '6/8': { beats: 6, stepMs: (60 / bpm) * 500, accents: { 0: 'strong', 3: 'medium' } }
  }
  const cfg = configs[timeSignature] || configs['4/4']
  const totalBeats = cfg.beats * 2 // 2 compases completos

  for (let i = 0; i < totalBeats; i++) {
    const beatInBar = i % cfg.beats
    const level = cfg.accents[beatInBar] || 'weak'
    const timer = setTimeout(() => {
      playMetronomeTick(level)
      if (onBeat) onBeat(beatInBar)
    }, i * cfg.stepMs)
    activeTimers.push(timer)
  }

  const endTimer = setTimeout(() => {
    if (onBeat) onBeat(-1)
    if (onDone) onDone()
  }, totalBeats * cfg.stepMs + 120)
  activeTimers.push(endTimer)
}
