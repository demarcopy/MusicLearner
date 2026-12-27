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
  const [confirmDeleteId, setConfirmDeleteId] = useState(null)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    let active = true
    async function fetchMyLibrary() {
      try {
        const data = await getSongs()
        if (!active) return
        setSongs(data)
        setOnline(isBackendOnline())
      } catch (err) {
        if (!active) return
        setActionError(err?.message || 'No se pudo cargar tu biblioteca.')
      } finally {
        if (active) setLoading(false)
      }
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
    setActionError('')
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
      setSearchError(err?.message || 'No se pudo guardar la canción en tu biblioteca.')
    }
  }

  const startEditingNotes = (song) => {
    setActionError('')
    setEditingId(song.id)
    setEditingContent(song.content || '')
  }

  const handleSaveNotes = async (songId) => {
    setActionError('')
    try {
      const updated = await updateSong(songId, { content: editingContent })
      setOnline(isBackendOnline())
      if (updated) {
        setSongs(prev => prev.map(s => (s.id === songId ? updated : s)))
      }
      setEditingId(null)
      setEditingContent('')
    } catch (err) {
      setActionError(err?.message || 'No se pudieron guardar las notas de la canción.')
    }
  }

  const handleDelete = async (id) => {
    setActionError('')
    try {
      await deleteSong(id)
      setOnline(isBackendOnline())
      setSongs(prev => prev.filter(s => s.id !== id))
      setConfirmDeleteId(null)
    } catch (err) {
      setActionError(err?.message || 'No se pudo borrar la canción.')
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
      <div className="library-topbar">
        <div>
          <h1 className="library-title">Biblioteca</h1>
          <p className="library-subtitle">
            Armá tu repertorio de guitarra con tus acordes, notas y acceso rápido a tablaturas.
          </p>
        </div>

        {!loading && (
          <span className={`sync-pill ${online ? 'online' : ''}`}>
            <span className="sync-dot" aria-hidden="true" />
            {online ? 'Sincronizado en la nube' : 'Guardado local'}
          </span>
        )}
      </div>

      <div className="library-workspace">
        {/* PANEL LATERAL: BUSCADOR DE CATÁLOGO */}
        <aside className="library-search-panel">
          <div className="form-card">
            <h2>Buscar canción o artista</h2>
            <p className="helper-text">
              Buscá en el catálogo abierto y sumá temas directamente a tu repertorio.
            </p>
            <form onSubmit={handleSearch} className="search-form">
              <input
                type="text"
                placeholder="Ej: Pink Floyd, Metallica, Soda Stereo..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
              <button type="submit" disabled={isSearching}>
                {isSearching ? 'Buscando...' : 'Buscar'}
              </button>
            </form>

            {searchError && <p className="error search-error">{searchError}</p>}

            {searchResults.length > 0 && (
              <div className="results-list">
                {searchResults.map(apiSong => (
                  <div key={apiSong.id} className="result-item">
                    <div className="result-info">
                      <strong title={apiSong.title}>{apiSong.title}</strong>
                      <span title={apiSong.album ? `${apiSong.artist} · ${apiSong.album}` : apiSong.artist}>
                        {apiSong.artist}{apiSong.album ? ` · ${apiSong.album}` : ''}
                      </span>
                    </div>
                    <button onClick={() => handleSaveFromApi(apiSong)} className="add-btn">
                      + Sumar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>

        {/* COLUMNA PRINCIPAL: REPERTORIO GUARDADO */}
        <section className="songs-container">
          <div className="library-section-head">
            <h2>Mi repertorio</h2>
            {!loading && (
              <span className="library-count">
                {songs.length} {songs.length === 1 ? 'canción' : 'canciones'}
              </span>
            )}
          </div>

          {actionError && (
            <div className="inline-alert error" role="alert">
              <span>{actionError}</span>
              <button
                type="button"
                className="inline-alert-close"
                onClick={() => setActionError('')}
                aria-label="Cerrar error"
              >
                ✕
              </button>
            </div>
          )}

          {loading ? (
            <div className="library-empty-card">
              <p>Cargando tus canciones...</p>
            </div>
          ) : songs.length === 0 ? (
            <div className="library-empty-card">
              <p>Todavía no tenés canciones guardadas. Buscá una en el panel izquierdo para empezar tu repertorio.</p>
            </div>
          ) : (
            <div className="songs-grid">
              {songs.map(song => (
                <article key={song.id} className="song-card">
                  <div className="card-header">
                    <div className="card-header-meta">
                      <h3>{song.title}</h3>
                      <p className="artist">{song.artist}</p>
                    </div>
                    {confirmDeleteId === song.id ? (
                      <div className="inline-confirm">
                        <button
                          type="button"
                          className="inline-confirm-danger"
                          onClick={() => handleDelete(song.id)}
                        >
                          Sí, borrar
                        </button>
                        <button
                          type="button"
                          className="btn-quiet inline-confirm-cancel"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => setConfirmDeleteId(song.id)}
                        title="Borrar canción"
                        aria-label={`Borrar ${song.title}`}
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <div className="song-content">
                    {editingId === song.id ? (
                      <div className="song-notes-editor">
                        <textarea
                          rows={4}
                          placeholder="Ej: Afinación estándar · Capo 2 · Verso: Em - G - D - A"
                          value={editingContent}
                          onChange={e => setEditingContent(e.target.value)}
                        />
                        <div className="song-notes-actions">
                          <button type="button" onClick={() => handleSaveNotes(song.id)}>
                            Guardar notas
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="btn-quiet"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {song.content ? (
                          <pre>{song.content}</pre>
                        ) : (
                          <p className="song-notes-empty">
                            Sin acordes ni notas guardadas todavía.
                          </p>
                        )}

                        <div className="song-card-actions">
                          <button
                            type="button"
                            onClick={() => startEditingNotes(song)}
                            className="btn-quiet song-edit-btn"
                          >
                            {song.content ? 'Editar notas' : '+ Acordes / notas'}
                          </button>
                          <a
                            href={getSongsterrUrl(song)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="songsterr-link"
                          >
                            Tablatura ↗
                          </a>
                        </div>
                      </>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
