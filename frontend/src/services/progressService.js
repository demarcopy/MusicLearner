import { api } from './api'
import { getCurrentUser } from './authService'
import {
  GUEST_PROGRESS_KEY,
  readUserCache,
  writeUserCache,
  markPendingUserChanges
} from './syncService'

function loadGuestProgress() {
  try {
    const parsed = JSON.parse(localStorage.getItem(GUEST_PROGRESS_KEY))
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
  } catch {
    return {}
  }
}

function saveGuestProgress(progressMap) {
  localStorage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(progressMap))
}

function loadUserProgressCache(userId) {
  const cached = readUserCache(userId, 'progress', {})
  return cached && typeof cached === 'object' && !Array.isArray(cached) ? cached : {}
}

export async function getProgress() {
  const user = getCurrentUser()
  if (!user) {
    return loadGuestProgress()
  }

  try {
    const rows = await api('/api/progress')
    if (Array.isArray(rows)) {
      const map = {}
      for (const row of rows) {
        map[row.lesson_id] = {
          completed: Boolean(row.completed),
          bestScore: row.best_score ?? 100
        }
      }
      writeUserCache(user.id, 'progress', map)
      return map
    }
  } catch {
    // Degrada al caché del usuario sin romper la UI (si es 401, api.js ya muestra banner)
  }
  return loadUserProgressCache(user.id)
}

export async function saveLessonProgress(lessonId, { completed = true, bestScore = 100 } = {}) {
  const user = getCurrentUser()

  if (!user) {
    const local = loadGuestProgress()
    const prevScore = local[lessonId]?.bestScore ?? 0
    const merged = {
      ...local,
      [lessonId]: {
        completed: Boolean(completed),
        bestScore: Math.max(prevScore, bestScore)
      }
    }
    saveGuestProgress(merged)
    return merged
  }

  const cached = loadUserProgressCache(user.id)
  const prevScore = cached[lessonId]?.bestScore ?? 0
  const merged = {
    ...cached,
    [lessonId]: {
      completed: Boolean(completed),
      bestScore: Math.max(prevScore, bestScore)
    }
  }
  writeUserCache(user.id, 'progress', merged)

  try {
    const data = await api(`/api/progress/${encodeURIComponent(lessonId)}`, {
      method: 'PUT',
      body: JSON.stringify({ completed: Boolean(completed), bestScore })
    })
    if (data) {
      merged[lessonId] = {
        completed: Boolean(data.completed),
        bestScore: data.best_score ?? merged[lessonId].bestScore
      }
      writeUserCache(user.id, 'progress', merged)
    } else {
      markPendingUserChanges(user.id, true)
    }
  } catch {
    markPendingUserChanges(user.id, true)
  }

  return merged
}
