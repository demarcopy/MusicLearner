import { api } from './api'

const LS_KEY = 'miProgresoTeoria'

function loadLocal() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LS_KEY))
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function saveLocal(progressMap) {
  localStorage.setItem(LS_KEY, JSON.stringify(progressMap))
}

export async function getProgress() {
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
      saveLocal(map)
      return map
    }
  } catch {
    // Si la tabla aún no fue migrada en Supabase, degrada a localStorage sin romper la UI
  }
  return loadLocal()
}

export async function saveLessonProgress(lessonId, { completed = true, bestScore = 100 } = {}) {
  const local = loadLocal()
  const prevScore = local[lessonId]?.bestScore ?? 0
  const merged = {
    ...local,
    [lessonId]: {
      completed: Boolean(completed),
      bestScore: Math.max(prevScore, bestScore)
    }
  }
  saveLocal(merged)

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
      saveLocal(merged)
    }
  } catch {
    // Ya quedó respaldado en localStorage
  }

  return merged
}
