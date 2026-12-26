import { api } from './api'

const LS_KEY = 'misCanciones'
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function normalizeSong(song) {
  const songsterrId = song.songsterrId ?? song.songsterr_id ?? null
  return {
    ...song,
    content: song.content || '',
    songsterrId,
    songsterr_id: songsterrId
  }
}

function loadLocal() {
  try {
    const parsed = JSON.parse(localStorage.getItem(LS_KEY)) || []
    return Array.isArray(parsed) ? parsed.map(normalizeSong) : []
  } catch {
    return []
  }
}

function saveLocal(songs) {
  localStorage.setItem(LS_KEY, JSON.stringify(songs))
}

export async function getSongs() {
  const data = await api('/api/songs')
  if (Array.isArray(data)) {
    return data.map(normalizeSong)
  }
  return loadLocal()
}

export async function createSong(song) {
  const payload = {
    title: song.title,
    artist: song.artist,
    content: song.content || '',
    songsterrId: song.songsterrId ?? null
  }

  const data = await api('/api/songs', {
    method: 'POST',
    body: JSON.stringify(payload)
  })
  if (data) return normalizeSong(data)

  const local = loadLocal()
  const newSong = normalizeSong({
    ...payload,
    id: Date.now().toString()
  })
  local.push(newSong)
  saveLocal(local)
  return newSong
}

export async function deleteSong(id) {
  if (UUID_REGEX.test(id)) {
    const res = await api(`/api/songs/${id}`, { method: 'DELETE' })
    if (res === true) return
  }
  const local = loadLocal().filter(s => s.id !== id)
  saveLocal(local)
}

export async function searchSongsterr(query) {
  const data = await api(`/api/songsterr?q=${encodeURIComponent(query)}`)
  if (Array.isArray(data)) {
    return data
  }

  // Fallback directo cuando el backend no está disponible
  const songsterrUrl = `https://www.songsterr.com/a/ra/songs.json?pattern=${encodeURIComponent(query)}`
  const proxyUrl = `https://api.allorigins.win/raw?url=${encodeURIComponent(songsterrUrl)}`

  const res = await fetch(proxyUrl)
  if (!res.ok) {
    throw new Error('El puente AllOrigins / Songsterr no respondió')
  }
  const fallbackData = await res.json()
  return Array.isArray(fallbackData) ? fallbackData.slice(0, 10) : []
}
