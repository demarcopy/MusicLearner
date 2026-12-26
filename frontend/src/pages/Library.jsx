import { useState, useEffect } from 'react'
import { getSongs, createSong, updateSong, deleteSong, searchSongs } from '../services/songsService'
import { isBackendOnline } from '../services/api'

export default function Library() {
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [online, setOnline] = useState(false)

  // Buscador de catálogo musical abierto (iTunes Search API)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState('')

  // Edición de notas / acordes propios por canción
  const [editingId, setEditingId] = useState(null)
  const [editingContent, setEditingContent] = useState('')

  useEffect(() => {
    let active = true
    async function fetchMyLibrary() {
      const data = await getSongs()
      if (!active) return
      setSongs(data)
      setOnline(isBackendOnline())
      setLoading(false)
    }
    fetchMyLibrary()
    return () => { active = false }
  }, [])

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    setIsSearching(true)
    setSearchError('')
    setSearchResults([])

    try {
      const data = await searchSongs(searchQuery.trim())
      setOnline(isBackendOnline())
      if (data && data.length > 0) {
        setSearchResults(data.slice(0, 10))
      } else {
        setSearchError('No se encontraron canciones con ese nombre. Prueba con otro título o artista.')
      }
    } catch (err) {
      console.error('Error buscando canciones: ', err)
      setSearchError('Hubo un error consultando el catálogo musical.')
    } finally {
      setIsSearching(false)
    }
  }

  const handleSaveFromApi = async (apiSong) => {
    try {
      const saved = await createSong({
        title: apiSong.title,
        artist: apiSong.artist || 'Desconocido',
        content: ''
      })
      setOnline(isBackendOnline())
      setSongs(prev => [saved, ...prev])
      setSearchResults([])
      setSearchQuery('')
    } catch (err) {
      console.error('Error guardando canción: ', err)
      setSearchError('No se pudo guardar la canción en tu biblioteca.')
    }
  }

  const startEditingNotes = (song) => {
    setEditingId(song.id)
    setEditingContent(song.content || '')
  }

  const handleSaveNotes = async (songId) => {
    try {
      const updated = await updateSong(songId, { content: editingContent })
      setOnline(isBackendOnline())
      if (updated) {
        setSongs(prev => prev.map(s => (s.id === songId ? updated : s)))
      }
      setEditingId(null)
      setEditingContent('')
    } catch (err) {
      console.error('Error actualizando notas: ', err)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('¿Seguro quieres borrar esta canción de tu biblioteca personal?')) {
      try {
        await deleteSong(id)
        setOnline(isBackendOnline())
        setSongs(prev => prev.filter(s => s.id !== id))
      } catch (err) {
        console.error('Error borrando canción: ', err)
      }
    }
  }

  const getSongsterrUrl = (song) => {
    if (song.songsterrId) {
      return `https://www.songsterr.com/a/wa/song?id=${song.songsterrId}`
    }
    return `https://www.songsterr.com/?pattern=${encodeURIComponent(`${song.artist} ${song.title}`)}`
  }

  return (
    <div className="library-page">
      {/* BUSCADOR EXTERNO */}
      <div className="form-card">
        <h2>🔍 Buscar Canción o Artista</h2>
        <p className="helper-text">
          Busca canciones en el catálogo abierto y guárdalas en tu repertorio con tus acordes y acceso directo a tablaturas.
        </p>
        <form onSubmit={handleSearch} className="search-form">
          <input
            type="text"
            placeholder="Ej: Pink Floyd, Metallica, Soda Stereo..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          <button type="submit" disabled={isSearching}>
            {isSearching ? 'Buscando...' : 'Buscar Canción'}
          </button>
        </form>

        {searchError && <p className="error" style={{ textAlign: 'center', marginTop: '15px' }}>{searchError}</p>}

        {searchResults.length > 0 && (
          <div className="results-list">
            {searchResults.map(apiSong => (
              <div key={apiSong.id} className="result-item">
                <div className="result-info">
                  <strong>{apiSong.title}</strong>
                  <span>🎤 {apiSong.artist}{apiSong.album ? ` · 💿 ${apiSong.album}` : ''}</span>
                </div>
                <button onClick={() => handleSaveFromApi(apiSong)} className="add-btn">
                  + A mi Biblioteca
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* BIBLIOTECA DEL USUARIO */}
      <div className="songs-container">
        <h2>
          📚 Mi Biblioteca Guardada{' '}
          <span style={{ fontSize: '0.9rem', fontWeight: 'normal', color: online ? '#1DB954' : '#888' }}>
            {loading ? '' : online ? '☁️ Conectado al Servidor' : '💾 Modo Local'}
          </span>
        </h2>
        {loading ? <p>Cargando tus canciones...</p> : null}
        {(!loading && songs.length === 0) ? <p style={{ color: '#888' }}>No tienes canciones guardadas. ¡Busca una arriba!</p> : null}

        <div className="songs-grid">
          {songs.map(song => (
            <div key={song.id} className="song-card">
              <div className="card-header">
                <div>
                  <h3>{song.title}</h3>
                  <p className="artist">🎸 {song.artist}</p>
                </div>
                <button className="delete-btn" onClick={() => handleDelete(song.id)} title="Borrar">✕</button>
              </div>

              <div className="song-content">
                {editingId === song.id ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '15px' }}>
                    <textarea
                      rows={4}
                      placeholder="Ej: Afinación estándar · Capo 2 · Verso: Em - G - D - A"
                      value={editingContent}
                      onChange={e => setEditingContent(e.target.value)}
                      style={{ width: '100%', boxSizing: 'border-box', fontSize: '0.95rem', resize: 'vertical' }}
                    />
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button onClick={() => handleSaveNotes(song.id)} style={{ padding: '8px 16px', fontSize: '0.9rem' }}>
                        💾 Guardar Notas
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="btn-quiet"
                        style={{ padding: '7px 14px', fontSize: '0.85rem' }}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ marginBottom: '12px' }}>
                    {song.content ? (
                      <pre style={{ marginBottom: '10px' }}>{song.content}</pre>
                    ) : (
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', fontStyle: 'italic', margin: '0 0 10px 0' }}>
                        Sin acordes ni notas guardadas todavía.
                      </p>
                    )}
                    <button
                      onClick={() => startEditingNotes(song)}
                      className="btn-quiet"
                      style={{ padding: '6px 12px', fontSize: '0.82rem' }}
                    >
                      ✏️ {song.content ? 'Editar acordes / notas' : 'Agregar acordes / notas'}
                    </button>
                  </div>
                )}

                <div className="songsterr-link-container">
                  <a
                    href={getSongsterrUrl(song)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="play-btn"
                  >
                    ▶️ Buscar Tablatura en Songsterr ↗
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
