import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getAuthState, subscribeAuth, signOut } from '../services/authService'
import { hasPendingUserChanges } from '../services/syncService'

const NAV_ITEMS = [
  { to: '/', label: 'Biblioteca' },
  { to: '/teoria', label: 'Teoría' },
  { to: '/practica', label: 'Gimnasio' },
  { to: '/rutinas', label: 'Rutinas' }
]

export default function Navbar() {
  const location = useLocation()
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || 'light'
  )
  const [auth, setAuth] = useState(() => getAuthState())
  const [menuOpen, setMenuOpen] = useState(false)
  const [confirmSignOut, setConfirmSignOut] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => subscribeAuth(setAuth), [])

  useEffect(() => {
    if (!menuOpen) return undefined
    const handlePointerDown = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false)
        setConfirmSignOut(false)
      }
    }
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        setConfirmSignOut(false)
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [menuOpen])

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    document.documentElement.dataset.theme = next
    localStorage.setItem('musiclearnerTheme', next)
  }

  const handleRequestSignOut = async () => {
    if (auth.user && hasPendingUserChanges(auth.user.id) && !confirmSignOut) {
      setConfirmSignOut(true)
      return
    }
    setMenuOpen(false)
    setConfirmSignOut(false)
    await signOut()
  }

  const userEmail = auth.user?.email || ''
  const userPrefix = userEmail.includes('@') ? userEmail.split('@')[0] : userEmail
  const userInitial = (userPrefix[0] || 'U').toUpperCase()

  return (
    <header className="navbar-shell">
      <nav className="navbar" aria-label="Navegación principal">
        <Link to="/" className="nav-brand">
          <span className="nav-brand-dot" aria-hidden="true" />
          MusicLearner
        </Link>

        <div className="nav-right">
          <div className="nav-links">
            {NAV_ITEMS.map(item => (
              <Link
                key={item.to}
                to={item.to}
                className={location.pathname === item.to ? 'active' : ''}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="nav-actions">
            {auth.user ? (
              <div className="nav-user-wrap" ref={menuRef}>
                <button
                  type="button"
                  className="nav-user-chip"
                  onClick={() => {
                    setMenuOpen(prev => !prev)
                    setConfirmSignOut(false)
                  }}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  aria-label={`Menú de cuenta (${userEmail})`}
                >
                  <span className="nav-user-avatar" aria-hidden="true">
                    {userInitial}
                  </span>
                  <span className="nav-user-name">{userPrefix}</span>
                </button>

                {menuOpen && (
                  <div className="nav-user-menu" role="menu">
                    <div className="nav-user-menu-head">
                      <span className="nav-user-menu-label">Cuenta conectada</span>
                      <span className="nav-user-menu-email" title={userEmail}>{userEmail}</span>
                    </div>

                    {confirmSignOut ? (
                      <div className="nav-signout-confirm">
                        <p>
                          Tenés cambios guardados offline sin sincronizar. Si cerrás sesión en este equipo, esos cambios locales se descartarán.
                        </p>
                        <div className="nav-signout-confirm-actions">
                          <button
                            type="button"
                            className="inline-confirm-danger"
                            onClick={handleRequestSignOut}
                          >
                            Sí, cerrar sesión
                          </button>
                          <button
                            type="button"
                            className="btn-quiet inline-confirm-cancel"
                            onClick={() => setConfirmSignOut(false)}
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        role="menuitem"
                        className="nav-user-menu-item"
                        onClick={handleRequestSignOut}
                      >
                        Cerrar sesión
                      </button>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/acceso"
                state={{ from: location.pathname }}
                className="btn-quiet nav-login-btn"
              >
                Iniciar sesión
              </Link>
            )}

            <button
              type="button"
              className="theme-toggle-btn"
              onClick={toggleTheme}
              title={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
              aria-label={theme === 'light' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
            >
              {theme === 'light' ? '🌙' : '☀️'}
            </button>
          </div>
        </div>
      </nav>
    </header>
  )
}
