import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Navbar from './components/Navbar'
import Library from './pages/Library'
import Theory from './pages/Theory'
import Practice from './pages/Practice'
import Routines from './pages/Routines'
import Auth from './pages/Auth'
import {
  initAuth,
  getAuthState,
  subscribeAuth,
  dismissSessionExpired
} from './services/authService'
import { syncPendingUserCache } from './services/syncService'
import './App.css'

function App() {
  const [auth, setAuth] = useState(() => getAuthState())

  useEffect(() => {
    initAuth()
    return subscribeAuth(setAuth)
  }, [])

  useEffect(() => {
    const userId = auth.user?.id
    if (!userId) return undefined

    syncPendingUserCache(userId)
    const handleOnline = () => {
      syncPendingUserCache(userId)
    }
    window.addEventListener('online', handleOnline)
    return () => window.removeEventListener('online', handleOnline)
  }, [auth.user?.id])

  const userScopeKey = auth.user?.id || 'guest'

  return (
    <BrowserRouter>
      <div className="app-main-layout">
        <Navbar />
        {auth.sessionExpired && (
          <div className="session-banner" role="alert">
            <div className="session-banner-inner">
              <span>
                Tu sesión venció. Tus datos locales siguen visibles, pero iniciá sesión de nuevo para sincronizar con la nube.
              </span>
              <div className="session-banner-actions">
                <Link to="/acceso" className="btn-quiet session-banner-cta">
                  Iniciar sesión
                </Link>
                <button
                  type="button"
                  className="inline-alert-close"
                  onClick={dismissSessionExpired}
                  aria-label="Descartar aviso"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>
        )}
        <div className="pages-container">
          <Routes>
            <Route path="/" element={<Library key={userScopeKey} />} />
            <Route path="/teoria" element={<Theory key={userScopeKey} />} />
            <Route path="/practica" element={<Practice />} />
            <Route path="/rutinas" element={<Routines key={userScopeKey} />} />
            <Route path="/acceso" element={<Auth />} />
            <Route path="/login" element={<Auth />} />
            <Route path="/recuperar" element={<Auth />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  )
}

export default App
