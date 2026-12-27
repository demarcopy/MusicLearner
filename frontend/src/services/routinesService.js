import { api } from './api'
import { getCurrentUser } from './authService'
import {
  GUEST_ROUTINES_KEY,
  readUserCache,
  writeUserCache,
  markPendingUserChanges
} from './syncService'

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function loadGuestRoutines() {
  try {
    const parsed = JSON.parse(localStorage.getItem(GUEST_ROUTINES_KEY)) || []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveGuestRoutines(routines) {
  localStorage.setItem(GUEST_ROUTINES_KEY, JSON.stringify(routines))
}

function loadUserRoutinesCache(userId) {
  const cached = readUserCache(userId, 'routines', [])
  return Array.isArray(cached) ? cached : []
}

export async function getRoutines() {
  const user = getCurrentUser()
  if (!user) {
    return loadGuestRoutines()
  }

  try {
    const data = await api('/api/routines')
    if (Array.isArray(data)) {
      writeUserCache(user.id, 'routines', data)
      return data
    }
  } catch (err) {
    if (err?.status === 401) {
      return loadUserRoutinesCache(user.id)
    }
    throw err
  }
  return loadUserRoutinesCache(user.id)
}

export async function createRoutine(routine) {
  const user = getCurrentUser()
  if (!user) {
    const local = loadGuestRoutines()
    const newRoutine = { ...routine, id: Date.now().toString() }
    local.unshift(newRoutine)
    saveGuestRoutines(local)
    return newRoutine
  }

  const data = await api('/api/routines', {
    method: 'POST',
    body: JSON.stringify(routine)
  })
  if (data) {
    const cached = loadUserRoutinesCache(user.id)
    writeUserCache(user.id, 'routines', [data, ...cached.filter(r => r.id !== data.id)])
    return data
  }

  const cached = loadUserRoutinesCache(user.id)
  const offlineRoutine = { ...routine, id: Date.now().toString() }
  writeUserCache(user.id, 'routines', [offlineRoutine, ...cached])
  markPendingUserChanges(user.id, true)
  return offlineRoutine
}

export async function updateRoutine(id, updates) {
  const user = getCurrentUser()
  if (!user) {
    const local = loadGuestRoutines()
    let updatedRoutine = null
    const next = local.map(r => {
      if (r.id === id) {
        updatedRoutine = { ...r, ...updates }
        return updatedRoutine
      }
      return r
    })
    saveGuestRoutines(next)
    return updatedRoutine || { id, ...updates }
  }

  if (UUID_REGEX.test(id)) {
    const data = await api(`/api/routines/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    })
    if (data) {
      const cached = loadUserRoutinesCache(user.id)
      writeUserCache(user.id, 'routines', cached.map(r => (r.id === id ? data : r)))
      return data
    }
  }

  const cached = loadUserRoutinesCache(user.id)
  let updatedRoutine = null
  const next = cached.map(r => {
    if (r.id === id) {
      updatedRoutine = { ...r, ...updates }
      return updatedRoutine
    }
    return r
  })
  writeUserCache(user.id, 'routines', next)
  markPendingUserChanges(user.id, true)
  return updatedRoutine || { id, ...updates }
}

export async function deleteRoutine(id) {
  const user = getCurrentUser()
  if (!user) {
    const local = loadGuestRoutines().filter(r => r.id !== id)
    saveGuestRoutines(local)
    return
  }

  if (UUID_REGEX.test(id)) {
    const res = await api(`/api/routines/${id}`, { method: 'DELETE' })
    if (res === true) {
      const cached = loadUserRoutinesCache(user.id).filter(r => r.id !== id)
      writeUserCache(user.id, 'routines', cached)
      return
    }
  }

  const cached = loadUserRoutinesCache(user.id).filter(r => r.id !== id)
  writeUserCache(user.id, 'routines', cached)
  markPendingUserChanges(user.id, true)
}
