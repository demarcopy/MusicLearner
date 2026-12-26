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

function formatItunesResults(rawResults) {
  const seen = new Set()
  const results = []
  for (const item of rawResults) {
    if (!item.trackName || !item.artistName) continue
    const key = `${item.trackName.toLowerCase().trim()}::${item.artistName.toLowerCase().trim()}`
    if (seen.has(key)) continue
    seen.add(key)
    results.push({
      id: item.trackId,
      title: item.trackName,
      artist: item.artistName,
      album: item.collectionName || ''
    })
    if (results.length >= 10) break
  }
  return results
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
  local.unshift(newSong)
  saveLocal(local)
  return newSong
}

export async function updateSong(id, updates) {
  if (UUID_REGEX.test(id)) {
    const data = await api(`/api/songs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    })
    if (data) return normalizeSong(data)
  }

  const local = loadLocal()
  let updatedSong = null
  const next = local.map(s => {
    if (s.id === id) {
      updatedSong = normalizeSong({ ...s, ...updates })
      return updatedSong
    }
    return s
  })
  saveLocal(next)
  return updatedSong
}

export async function deleteSong(id) {
  if (UUID_REGEX.test(id)) {
    const res = await api(`/api/songs/${id}`, { method: 'DELETE' })
    if (res === true) return
  }
  const local = loadLocal().filter(s => s.id !== id)
  saveLocal(local)
}

export async function searchSongs(query) {
  const data = await api(`/api/search?q=${encodeURIComponent(query)}`)
  if (Array.isArray(data)) {
    return data
  }

  // Fallback directo a iTunes Search API cuando el backend no está disponible
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=20`
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error('El catálogo musical no respondió correctamente')
  }
  const fallbackData = await res.json()
  return formatItunesResults(Array.isArray(fallbackData?.results) ? fallbackData.results : [])
}
