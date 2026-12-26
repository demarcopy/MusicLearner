import { useState, useEffect } from 'react'
import { getSongs, createSong, deleteSong, searchSongsterr } from '../services/songsService'
import { isBackendOnline } from '../services/api'

export default function Library() {
  const [songs, setSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [online, setOnline] = useState(false)

  // Buscar en Songsterr API pública
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [isSearching, setIsSearching] = useState(false)
  const [searchError, setSearchError] = useState('')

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

  const handleSearchSongsterr = async (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    setIsSearching(true)
    setSearchError('')
    setSearchResults([])

    try {
      const data = await searchSongsterr(searchQuery.trim())
      setOnline(isBackendOnline())
      if (data && data.length > 0) {
        setSearchResults(data.slice(0, 10))
      } else {
        setSearchError('No se encontraron tablaturas con ese nombre. Prueba con algo más corto o solo el artista.')
      }
    } catch (err) {
      console.error('Error buscando en Songsterr: ', err)
      setSearchError('Hubo un error contactando a la base mundial de Songsterr.')
    } finally {
      setIsSearching(false)
    }
  }

  const handleSaveFromApi = async (apiSong) => {
    try {
      const saved = await createSong({
        title: apiSong.title,
        artist: apiSong.artist?.name || 'Desconocido',
        content: '',
        songsterrId: apiSong.id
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

  return (
    <div className="library-page">
      {/* BUSCADOR EXTERNO */}
      <div className="form-card">
        <h2>🔍 Buscar Canción o Artista</h2>
        <p className="helper-text">
          Buscamos directo en la extensa base mundial de Songsterr {online ? 'vía nuestro servidor API.' : '(modo offline vía proxy público).'}
        </p>
        <form onSubmit={handleSearchSongsterr} className="search-form">
          <input
            type="text"
            placeholder="Ej: Pink Floyd, Metallica, The Beatles..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
          <button type="submit" disabled={isSearching}>
            {isSearching ? 'Buscando en la Nube...' : 'Buscar Tablatura'}
          </button>
        </form>

        {searchError && <p className="error" style={{ textAlign: 'center', marginTop: '15px' }}>{searchError}</p>}

        {searchResults.length > 0 && (
          <div className="results-list">
            {searchResults.map(apiSong => (
              <div key={apiSong.id} className="result-item">
                <div className="result-info">
                  <strong>{apiSong.title}</strong>
                  <span>🎤 {apiSong.artist?.name || 'Artista desconocido'}</span>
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
        {(!loading && songs.length === 0) ? <p style={{ color: '#888' }}>No tienes tablaturas guardadas. ¡Busca una arriba!</p> : null}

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
                {song.songsterrId ? (
                  <div className="songsterr-link-container">
                    <p>✅ Enlazada correctamente a la API.</p>
                    <a
                      href={`https://www.songsterr.com/a/wa/song?id=${song.songsterrId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="play-btn"
                    >
                      ▶️ Abrir Tablatura Oficial
                    </a>
                  </div>
                ) : (
                  <pre>{song.content || 'Sin acordes agregados'}</pre>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
