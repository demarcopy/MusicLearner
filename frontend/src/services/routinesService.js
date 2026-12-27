import { api } from './api'

const LS_KEY = 'misRutinasMusicales'
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function loadLocal() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LS_KEY)) || []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveLocal(routines) {
  localStorage.setItem(LS_KEY, JSON.stringify(routines))
}

export async function getRoutines() {
  const data = await api('/api/routines')
  if (Array.isArray(data)) {
    return data
  }
  return loadLocal()
}

export async function createRoutine(routine) {
  const data = await api('/api/routines', {
    method: 'POST',
    body: JSON.stringify(routine)
  })
  if (data) return data

  const local = loadLocal()
  const newRoutine = { ...routine, id: Date.now().toString() }
  local.push(newRoutine)
  saveLocal(local)
  return newRoutine
}

export async function updateRoutine(id, updates) {
  if (UUID_REGEX.test(id)) {
    const data = await api(`/api/routines/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    })
    if (data) return data
  }

  const local = loadLocal()
  let updatedRoutine = null
  const next = local.map(r => {
    if (r.id === id) {
      updatedRoutine = { ...r, ...updates }
      return updatedRoutine
    }
    return r
  })
  saveLocal(next)
  return updatedRoutine || { id, ...updates }
}

export async function deleteRoutine(id) {
  if (UUID_REGEX.test(id)) {
    const res = await api(`/api/routines/${id}`, { method: 'DELETE' })
    if (res === true) return
  }
  const local = loadLocal().filter(r => r.id !== id)
  saveLocal(local)
}
