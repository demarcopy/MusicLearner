import { api } from './api'
import { clearUserCache } from './authService'

export const GUEST_SONGS_KEY = 'misCanciones'
export const GUEST_ROUTINES_KEY = 'misRutinasMusicales'
export const GUEST_PROGRESS_KEY = 'miProgresoTeoria'

export function userCacheKey(userId, kind) {
  return `ml_u_${userId}_${kind}`
}

export function readUserCache(userId, kind, fallback) {
  if (!userId) return fallback
  try {
    const raw = localStorage.getItem(userCacheKey(userId, kind))
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

export function writeUserCache(userId, kind, value) {
  if (!userId) return
  try {
    localStorage.setItem(userCacheKey(userId, kind), JSON.stringify(value))
  } catch {
    // Ignorar cuota llena o modo privado restrictivo
  }
}

export function hasPendingUserChanges(userId) {
  if (!userId) return false
  try {
    return localStorage.getItem(userCacheKey(userId, 'pending')) === '1'
  } catch {
    return false
  }
}

export function markPendingUserChanges(userId, pending = true) {
  if (!userId) return
  try {
    const key = userCacheKey(userId, 'pending')
    if (pending) {
      localStorage.setItem(key, '1')
    } else {
      localStorage.removeItem(key)
    }
  } catch {
    // Ignorar errores de almacenamiento
  }
}

function buildImportPayload(rawSongs, rawRoutines, rawProgress) {
  let songs = []
  let routines = []
  let progressEntries = []

  if (Array.isArray(rawSongs)) {
    songs = rawSongs
      .filter(s => s && typeof s.title === 'string' && s.title.trim() && typeof s.artist === 'string' && s.artist.trim())
      .slice(0, 50)
      .map(s => ({
        title: s.title.trim().slice(0, 200),
        artist: s.artist.trim().slice(0, 200),
        content: typeof s.content === 'string' ? s.content.slice(0, 20000) : '',
        songsterrId: Number.isInteger(s.songsterrId ?? s.songsterr_id) ? (s.songsterrId ?? s.songsterr_id) : null
      }))
  }

  if (Array.isArray(rawRoutines)) {
    routines = rawRoutines
      .filter(r => r && typeof r.name === 'string' && r.name.trim() && Array.isArray(r.exercises) && r.exercises.length > 0)
      .slice(0, 20)
      .map(r => ({
        name: r.name.trim().slice(0, 150),
        exercises: r.exercises
          .filter(ex => ex && typeof ex.name === 'string' && ex.name.trim())
          .slice(0, 30)
          .map(ex => ({
            name: ex.name.trim().slice(0, 150),
            durationMinutes: Math.min(180, Math.max(1, Math.floor(Number(ex.durationMinutes) || 5)))
          }))
      }))
      .filter(r => r.exercises.length > 0)
  }

  if (rawProgress && typeof rawProgress === 'object' && !Array.isArray(rawProgress)) {
    progressEntries = Object.entries(rawProgress)
      .filter(([lessonId, val]) => /^[a-z0-9_-]{1,60}$/i.test(lessonId) && val && typeof val === 'object')
      .slice(0, 100)
      .map(([lessonId, val]) => ({
        lessonId,
        completed: Boolean(val.completed),
        bestScore: Math.min(100, Math.max(0, Math.round(Number(val.bestScore) || 0)))
      }))
  }

  return { songs, routines, progress: progressEntries }
}

export function getGuestLocalSummary() {
  let rawSongs = []
  let rawRoutines = []
  let rawProgress = {}

  try {
    rawSongs = JSON.parse(localStorage.getItem(GUEST_SONGS_KEY)) || []
  } catch {
    rawSongs = []
  }
  try {
    rawRoutines = JSON.parse(localStorage.getItem(GUEST_ROUTINES_KEY)) || []
  } catch {
    rawRoutines = []
  }
  try {
    rawProgress = JSON.parse(localStorage.getItem(GUEST_PROGRESS_KEY)) || {}
  } catch {
    rawProgress = {}
  }

  const { songs, routines, progress } = buildImportPayload(rawSongs, rawRoutines, rawProgress)
  const songsCount = songs.length
  const routinesCount = routines.length
  const progressCount = progress.length

  return {
    songs,
    routines,
    progress,
    songsCount,
    routinesCount,
    progressCount,
    hasData: songsCount > 0 || routinesCount > 0 || progressCount > 0
  }
}

export function discardGuestLocalData() {
  try {
    localStorage.removeItem(GUEST_SONGS_KEY)
    localStorage.removeItem(GUEST_ROUTINES_KEY)
    localStorage.removeItem(GUEST_PROGRESS_KEY)
  } catch {
    // Ignorar errores de almacenamiento
  }
}

export async function importGuestDataToCloud() {
  const summary = getGuestLocalSummary()
  if (!summary.hasData) {
    return {
      imported: { songs: 0, routines: 0, progress: 0 },
      skipped: { songs: 0, routines: 0, progress: 0 }
    }
  }

  const result = await api('/api/sync/import', {
    method: 'POST',
    body: JSON.stringify({
      songs: summary.songs,
      routines: summary.routines,
      progress: summary.progress
    })
  })

  if (result === null) {
    throw {
      status: 0,
      message: 'No pudimos conectar con el servidor para importar tus datos. Siguen guardados localmente.'
    }
  }

  discardGuestLocalData()
  return result
}

export async function syncPendingUserCache(userId) {
  if (!userId || !hasPendingUserChanges(userId)) return false

  const payload = buildImportPayload(
    readUserCache(userId, 'songs', []),
    readUserCache(userId, 'routines', []),
    readUserCache(userId, 'progress', {})
  )

  try {
    const res = await api('/api/sync/import', {
      method: 'POST',
      body: JSON.stringify(payload)
    })
    if (res !== null) {
      markPendingUserChanges(userId, false)
      return true
    }
  } catch {
    // Mantiene la marca pendiente para el próximo reintento
  }
  return false
}

export { clearUserCache }
