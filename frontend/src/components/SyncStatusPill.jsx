import { useState, useEffect } from 'react'
import { getAuthState, subscribeAuth } from '../services/authService'

export default function SyncStatusPill({ online, variant = 'pill' }) {
  const [auth, setAuth] = useState(() => getAuthState())

  useEffect(() => subscribeAuth(setAuth), [])

  const isAuthenticated = Boolean(auth.user)

  let label = 'Modo invitado (local)'
  let stateClass = 'guest'
  let tooltip = 'Iniciá sesión para sincronizar tus datos entre dispositivos'

  if (isAuthenticated && online) {
    label = 'Sincronizado en la nube'
    stateClass = 'online'
    tooltip = 'Tus cambios se guardan automáticamente en tu cuenta'
  } else if (isAuthenticated && !online) {
    label = 'Sin conexión (guardado local)'
    stateClass = 'offline-auth'
    tooltip = 'Sin conexión con el servidor; tus cambios quedan respaldados en este navegador'
  }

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
