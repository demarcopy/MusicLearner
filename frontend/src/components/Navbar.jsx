import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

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

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light'
    setTheme(next)
    document.documentElement.dataset.theme = next
    localStorage.setItem('musiclearnerTheme', next)
  }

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
      </nav>
    </header>
  )
}
