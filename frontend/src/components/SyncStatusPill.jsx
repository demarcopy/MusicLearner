import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { getAuthState, subscribeAuth } from '../services/authService'

export default function SyncStatusPill({ online, variant = 'pill' }) {
  const location = useLocation()
  const [auth, setAuth] = useState(() => getAuthState())

  useEffect(() => subscribeAuth(setAuth), [])

  const isAuthenticated = Boolean(auth.user)

  if (!isAuthenticated) {
    if (variant === 'text') {
      return (
        <Link
          to="/acceso"
          state={{ from: location.pathname }}
          className="khan-sync-label khan-sync-link"
          title="Iniciá sesión para guardar y sincronizar tus datos en la nube"
        >
          En este dispositivo · <span className="sync-pill-cta">Iniciá sesión</span>
        </Link>
      )
    }

    return (
      <Link
        to="/acceso"
        state={{ from: location.pathname }}
        className="sync-pill guest"
        title="Tus cambios se guardan en este navegador. Iniciá sesión para sincronizarlos entre dispositivos."
      >
        <span className="sync-dot" aria-hidden="true" />
        <span>
          En este dispositivo · <strong className="sync-pill-cta">Iniciá sesión para sincronizar</strong>
        </span>
      </Link>
    )
  }

  const label = online ? 'Sincronizado en la nube' : 'Sin conexión (guardado local)'
  const stateClass = online ? 'online' : 'offline-auth'
  const tooltip = online
    ? 'Tus cambios se guardan automáticamente en tu cuenta'
    : 'Sin conexión con el servidor; tus cambios quedan respaldados en este navegador'

  if (variant === 'text') {
    return (
      <span className="khan-sync-label" title={tooltip}>
        {label}
      </span>
    )
  }

  return (
    <span className={`sync-pill ${stateClass}`} title={tooltip}>
      <span className="sync-dot" aria-hidden="true" />
      {label}
    </span>
  )
}
