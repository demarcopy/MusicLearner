import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  getAuthState,
  subscribeAuth,
  signIn,
  signUp,
  resetPassword,
  updatePassword,
  isAuthConfigured
} from '../services/authService'
import {
  getGuestLocalSummary,
  importGuestDataToCloud,
  discardGuestLocalData
} from '../services/syncService'
import './Auth.css'

function sanitizeReturnPath(path) {
  if (typeof path !== 'string') return '/'
  if (!path.startsWith('/') || path.startsWith('//')) return '/'
  if (path === '/acceso' || path === '/login' || path === '/recuperar') return '/'
  return path
}

export default function Auth() {
  const location = useLocation()
  const navigate = useNavigate()
  const returnTo = sanitizeReturnPath(location.state?.from)

  const [auth, setAuth] = useState(() => getAuthState())
  const [mode, setMode] = useState(() => (location.pathname === '/recuperar' ? 'forgot' : 'login'))

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [infoMsg, setInfoMsg] = useState('')
  const [guestSummary, setGuestSummary] = useState(() => getGuestLocalSummary())
  const [migrating, setMigrating] = useState(false)

  useEffect(() => subscribeAuth(setAuth), [])

  useEffect(() => {
    if (!auth.loading && auth.user && !auth.recoveryMode && !guestSummary.hasData) {
      navigate(returnTo, { replace: true })
    }
  }, [auth.loading, auth.user, auth.recoveryMode, guestSummary.hasData, navigate, returnTo])

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setErrorMsg('')
    setInfoMsg('')
    setPassword('')
    setConfirmPassword('')
  }

  const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setInfoMsg('')

    if (!validateEmail(email)) {
      setErrorMsg('Ingresá un correo electrónico válido.')
      return
    }
    if (!password) {
      setErrorMsg('Ingresá tu contraseña.')
      return
    }

    setSubmitting(true)
    try {
      await signIn(email, password)
      const summary = getGuestLocalSummary()
      setGuestSummary(summary)
      if (!summary.hasData) {
        navigate(returnTo, { replace: true })
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Email o contraseña incorrectos.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleSignUpSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setInfoMsg('')

    if (!validateEmail(email)) {
      setErrorMsg('Ingresá un correo electrónico válido.')
      return
    }
    if (password.length < 8) {
      setErrorMsg('La contraseña debe tener al menos 8 caracteres.')
      return
    }
    if (password !== confirmPassword) {
      setErrorMsg('Las contraseñas no coinciden.')
      return
    }

    setSubmitting(true)
    try {
      const result = await signUp(email, password)
      if (result.needsEmailConfirmation) {
        setInfoMsg('Te enviamos un correo de confirmación. Revisá tu casilla (y la carpeta de spam), abrí el enlace y luego iniciá sesión.')
        setPassword('')
        setConfirmPassword('')
      } else {
        const summary = getGuestLocalSummary()
        setGuestSummary(summary)
        if (!summary.hasData) {
          navigate(returnTo, { replace: true })
        }
      }
    } catch (err) {
      setErrorMsg(err?.message || 'No se pudo crear la cuenta.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleForgotSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setInfoMsg('')

    if (!validateEmail(email)) {
      setErrorMsg('Ingresá un correo electrónico válido.')
      return
    }

    setSubmitting(true)
    try {
      await resetPassword(email)
      setInfoMsg('Si existe una cuenta con ese correo, te enviamos un enlace para restablecer tu contraseña.')
    } catch (err) {
      setErrorMsg(err?.message || 'No se pudo enviar el enlace de recuperación.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleUpdatePasswordSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setInfoMsg('')

    if (password.length < 8) {
      setErrorMsg('La nueva contraseña debe tener al menos 8 caracteres.')
      return
    }
    if (password !== confirmPassword) {
      setErrorMsg('Las contraseñas no coinciden.')
      return
    }

    setSubmitting(true)
    try {
      await updatePassword(password)
      setInfoMsg('Contraseña actualizada. Ya podés usar tu cuenta.')
      setPassword('')
      setConfirmPassword('')
      navigate(returnTo, { replace: true })
    } catch (err) {
      setErrorMsg(err?.message || 'No se pudo actualizar la contraseña.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleImportGuestData = async () => {
    setErrorMsg('')
    setMigrating(true)
    try {
      await importGuestDataToCloud()
      setGuestSummary(getGuestLocalSummary())
      navigate(returnTo, { replace: true })
    } catch (err) {
      setErrorMsg(err?.message || 'No se pudieron importar los datos locales.')
    } finally {
      setMigrating(false)
    }
  }

  const handleDiscardGuestData = () => {
    discardGuestLocalData()
    setGuestSummary(getGuestLocalSummary())
    navigate(returnTo, { replace: true })
  }

  // Vista 1: Restablecer nueva contraseña tras volver desde el enlace de correo
  if (auth.recoveryMode) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <h1 className="auth-title">Nueva contraseña</h1>
            <p className="auth-subtitle">
              Elegí una nueva contraseña para tu cuenta de MusicLearner.
            </p>
          </div>

          {errorMsg && <div className="inline-alert error" role="alert"><span>{errorMsg}</span></div>}
          {infoMsg && <div className="auth-info-box" role="status">{infoMsg}</div>}

          <form onSubmit={handleUpdatePasswordSubmit} className="auth-form" noValidate>
            <div className="auth-field">
              <label htmlFor="auth-new-password">Nueva contraseña</label>
              <div className="auth-password-wrap">
                <input
                  id="auth-new-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Mínimo 8 caracteres"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-toggle-pw"
                  onClick={() => setShowPassword(prev => !prev)}
                  aria-pressed={showPassword}
                >
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="auth-confirm-new-password">Confirmar contraseña</label>
              <input
                id="auth-confirm-new-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Repetí tu nueva contraseña"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="auth-submit-btn" disabled={submitting}>
              {submitting ? 'Guardando...' : 'Guardar nueva contraseña'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // Vista 2: Usuario autenticado con datos locales de invitado listos para importar
  if (auth.user && guestSummary.hasData) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-header">
            <h1 className="auth-title">Importar tus datos locales</h1>
            <p className="auth-subtitle">
              Encontramos datos guardados en modo invitado en este navegador. ¿Querés sumarlos a <strong>{auth.user.email}</strong>?
            </p>
          </div>

          <ul className="auth-migration-list">
            {guestSummary.songsCount > 0 && (
              <li>
                <strong>{guestSummary.songsCount}</strong> {guestSummary.songsCount === 1 ? 'canción' : 'canciones'} en Biblioteca
              </li>
            )}
            {guestSummary.routinesCount > 0 && (
              <li>
                <strong>{guestSummary.routinesCount}</strong> {guestSummary.routinesCount === 1 ? 'rutina' : 'rutinas'} de estudio
              </li>
            )}
            {guestSummary.progressCount > 0 && (
              <li>
                <strong>{guestSummary.progressCount}</strong> {guestSummary.progressCount === 1 ? 'paso completado' : 'pasos completados'} en Teoría
              </li>
            )}
          </ul>

          <p className="auth-migration-note">
            La importación combina tus datos sin sobrescribir lo que ya tengas en la nube.
          </p>

          {errorMsg && <div className="inline-alert error" role="alert"><span>{errorMsg}</span></div>}

          <div className="auth-migration-actions">
            <button
              type="button"
              className="auth-submit-btn"
              onClick={handleImportGuestData}
              disabled={migrating}
            >
              {migrating ? 'Importando...' : 'Importar y sincronizar'}
            </button>
            <button
              type="button"
              className="btn-quiet auth-secondary-btn"
              onClick={handleDiscardGuestData}
              disabled={migrating}
            >
              Descartar datos locales
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Vista 3: Usuario ya autenticado sin datos pendientes (redirige en useEffect)
  if (auth.user) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <p className="auth-subtitle">Redirigiendo a tu cuenta...</p>
        </div>
      </div>
    )
  }

  // Vista 4: Login, Registro o Recuperación
  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <h1 className="auth-title">
            {mode === 'forgot'
              ? 'Recuperar contraseña'
              : mode === 'signup'
                ? 'Crear cuenta'
                : 'Iniciar sesión'}
          </h1>
          <p className="auth-subtitle">
            {mode === 'forgot'
              ? 'Ingresá tu correo y te enviaremos un enlace para restablecer tu acceso.'
              : 'Sincronizá tu repertorio, rutinas y progreso de teoría en todos tus dispositivos.'}
          </p>
        </div>

        {!isAuthConfigured && (
          <div className="inline-alert warn auth-config-warn" role="status">
            <span>
              El acceso con cuenta todavía no está configurado en este entorno. Configurá{' '}
              <code>VITE_SUPABASE_URL</code> y <code>VITE_SUPABASE_ANON_KEY</code> en <code>frontend/.env</code>{' '}
              o seguí usando MusicLearner en modo invitado.
            </span>
          </div>
        )}

        {mode !== 'forgot' && (
          <div className="auth-tabs" role="tablist" aria-label="Tipo de acceso">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Iniciar sesión
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              className={`auth-tab ${mode === 'signup' ? 'active' : ''}`}
              onClick={() => switchMode('signup')}
            >
              Crear cuenta
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="inline-alert error" role="alert">
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="auth-info-box" role="status">
            {infoMsg}
          </div>
        )}

        {mode === 'forgot' ? (
          <form onSubmit={handleForgotSubmit} className="auth-form" noValidate>
            <div className="auth-field">
              <label htmlFor="auth-forgot-email">Correo electrónico</label>
              <input
                id="auth-forgot-email"
                type="email"
                autoComplete="email"
                placeholder="tu@correo.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                disabled={!isAuthConfigured || submitting}
                required
              />
            </div>

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={!isAuthConfigured || submitting}
            >
              {submitting ? 'Enviando...' : 'Enviar enlace de recuperación'}
            </button>

            <button
              type="button"
              className="back-btn auth-link-btn"
              onClick={() => switchMode('login')}
            >
              ← Volver a iniciar sesión
            </button>
          </form>
        ) : (
          <form
            onSubmit={mode === 'login' ? handleLoginSubmit : handleSignUpSubmit}
            className="auth-form"
            noValidate
          >
            <div className="auth-field">
              <label htmlFor="auth-email">Correo electrónico</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="email"
                placeholder="tu@correo.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                disabled={!isAuthConfigured || submitting}
                required
              />
            </div>

            <div className="auth-field">
              <div className="auth-label-row">
                <label htmlFor="auth-password">Contraseña</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    className="auth-forgot-link"
                    onClick={() => switchMode('forgot')}
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                )}
              </div>
              <div className="auth-password-wrap">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder={mode === 'signup' ? 'Mínimo 8 caracteres' : 'Tu contraseña'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  disabled={!isAuthConfigured || submitting}
                  required
                />
                <button
                  type="button"
                  className="auth-toggle-pw"
                  onClick={() => setShowPassword(prev => !prev)}
                  aria-pressed={showPassword}
                >
                  {showPassword ? 'Ocultar' : 'Mostrar'}
                </button>
              </div>
            </div>

            {mode === 'signup' && (
              <div className="auth-field">
                <label htmlFor="auth-confirm-password">Confirmar contraseña</label>
                <input
                  id="auth-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  placeholder="Repetí tu contraseña"
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  disabled={!isAuthConfigured || submitting}
                  required
                />
              </div>
            )}

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={!isAuthConfigured || submitting}
            >
              {submitting
                ? (mode === 'login' ? 'Ingresando...' : 'Creando cuenta...')
                : (mode === 'login' ? 'Iniciar sesión' : 'Crear cuenta')}
            </button>
          </form>
        )}

        <div className="auth-footer">
          <Link to={returnTo} className="back-btn auth-guest-link">
            ← Seguir en modo invitado
          </Link>
        </div>
      </div>
    </div>
  )
}
