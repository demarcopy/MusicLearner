import { api } from './api'
import { getCurrentUser } from './authService'
import {
  GUEST_SONGS_KEY,
  readUserCache,
  writeUserCache,
  markPendingUserChanges
} from './syncService'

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

function loadGuestSongs() {
  try {
    const parsed = JSON.parse(localStorage.getItem(GUEST_SONGS_KEY)) || []
    return Array.isArray(parsed) ? parsed.map(normalizeSong) : []
  } catch {
    return []
  }
}

function saveGuestSongs(songs) {
  localStorage.setItem(GUEST_SONGS_KEY, JSON.stringify(songs))
}

function loadUserSongsCache(userId) {
  const cached = readUserCache(userId, 'songs', [])
  return Array.isArray(cached) ? cached.map(normalizeSong) : []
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
  const user = getCurrentUser()
  if (!user) {
    return loadGuestSongs()
  }

  try {
    const data = await api('/api/songs')
    if (Array.isArray(data)) {
      const normalized = data.map(normalizeSong)
      writeUserCache(user.id, 'songs', normalized)
      return normalized
    }
  } catch (err) {
    if (err?.status === 401) {
      return loadUserSongsCache(user.id)
    }
    throw err
  }
  return loadUserSongsCache(user.id)
}

export async function createSong(song) {
  const payload = {
    title: song.title,
    artist: song.artist,
    content: song.content || '',
    songsterrId: song.songsterrId ?? null
  }

  const user = getCurrentUser()
  if (!user) {
    const local = loadGuestSongs()
    const newSong = normalizeSong({
      ...payload,
      id: Date.now().toString()
    })
    local.unshift(newSong)
    saveGuestSongs(local)
    return newSong
  }

  const data = await api('/api/songs', {
    method: 'POST',
    body: JSON.stringify(payload)
  })
  if (data) {
    const saved = normalizeSong(data)
    const cached = loadUserSongsCache(user.id)
    writeUserCache(user.id, 'songs', [saved, ...cached.filter(s => s.id !== saved.id)])
    return saved
  }

  const cached = loadUserSongsCache(user.id)
  const offlineSong = normalizeSong({
    ...payload,
    id: Date.now().toString()
  })
  writeUserCache(user.id, 'songs', [offlineSong, ...cached])
  markPendingUserChanges(user.id, true)
  return offlineSong
}

export async function updateSong(id, updates) {
  const user = getCurrentUser()
  if (!user) {
    const local = loadGuestSongs()
    let updatedSong = null
    const next = local.map(s => {
      if (s.id === id) {
        updatedSong = normalizeSong({ ...s, ...updates })
        return updatedSong
      }
      return s
    })
    saveGuestSongs(next)
    return updatedSong
  }

  if (UUID_REGEX.test(id)) {
    const data = await api(`/api/songs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    })
    if (data) {
      const saved = normalizeSong(data)
      const cached = loadUserSongsCache(user.id)
      writeUserCache(user.id, 'songs', cached.map(s => (s.id === id ? saved : s)))
      return saved
    }
  }

  const cached = loadUserSongsCache(user.id)
  let updatedSong = null
  const next = cached.map(s => {
    if (s.id === id) {
      updatedSong = normalizeSong({ ...s, ...updates })
      return updatedSong
    }
    return s
  })
  writeUserCache(user.id, 'songs', next)
  markPendingUserChanges(user.id, true)
  return updatedSong
}

export async function deleteSong(id) {
  const user = getCurrentUser()
  if (!user) {
    const local = loadGuestSongs().filter(s => s.id !== id)
    saveGuestSongs(local)
    return
  }

  if (UUID_REGEX.test(id)) {
    const res = await api(`/api/songs/${id}`, { method: 'DELETE' })
    if (res === true) {
      const cached = loadUserSongsCache(user.id).filter(s => s.id !== id)
      writeUserCache(user.id, 'songs', cached)
      return
    }
  }

  const cached = loadUserSongsCache(user.id).filter(s => s.id !== id)
  writeUserCache(user.id, 'songs', cached)
  markPendingUserChanges(user.id, true)
}

export async function searchSongs(query) {
  const data = await api(`/api/search?q=${encodeURIComponent(query)}`, { auth: false })
  if (Array.isArray(data)) {
    return data
  }

  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=20`
  const res = await fetch(url)
  if (!res.ok) {
    throw new Error('El catálogo musical no respondió correctamente')
  }
  const fallbackData = await res.json()
  return formatItunesResults(Array.isArray(fallbackData?.results) ? fallbackData.results : [])
}
