import { supabase, isAuthConfigured } from './supabaseClient'

const listeners = new Set()

let initialized = false
let authState = {
  user: null,
  session: null,
  loading: isAuthConfigured,
  sessionExpired: false,
  recoveryMode: false
}

function emit() {
  const snapshot = { ...authState }
  for (const listener of listeners) {
    listener(snapshot)
  }
}

function setState(patch) {
  authState = { ...authState, ...patch }
  emit()
}

export function clearUserCache(userId) {
  if (!userId) return
  const prefix = `ml_u_${userId}_`
  try {
    const keysToRemove = []
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i)
      if (key && key.startsWith(prefix)) {
        keysToRemove.push(key)
      }
    }
    for (const key of keysToRemove) {
      localStorage.removeItem(key)
    }
  } catch {
    // Ignorar errores de almacenamiento del navegador
  }
}

function translateAuthError(error, context = 'generic') {
  const raw = (error?.message || '').toLowerCase()

  if (raw.includes('rate limit') || raw.includes('too many requests') || error?.status === 429) {
    return 'Demasiados intentos en poco tiempo. Esperá un momento y volvé a probar.'
  }
  if (raw.includes('network') || raw.includes('failed to fetch')) {
    return 'No se pudo conectar con el servicio de cuentas. Revisá tu conexión.'
  }

  if (context === 'signIn') {
    if (raw.includes('email not confirmed')) {
      return 'Tu cuenta todavía no fue confirmada. Revisá tu casilla de correo.'
    }
    return 'Email o contraseña incorrectos.'
  }

  if (context === 'signUp') {
    if (raw.includes('password') && raw.includes('character')) {
      return 'La contraseña debe tener al menos 8 caracteres.'
    }
    if (raw.includes('valid email') || raw.includes('invalid email')) {
      return 'Ingresá un correo electrónico válido.'
    }
    return 'No se pudo crear la cuenta. Revisá los datos e intentá nuevamente.'
  }

  if (context === 'updatePassword') {
    if (raw.includes('different from the old password')) {
      return 'La nueva contraseña debe ser distinta a la anterior.'
    }
    return 'No se pudo actualizar la contraseña. Solicitá un nuevo enlace de recuperación.'
  }

  return 'Ocurrió un error al procesar la solicitud.'
}

export function initAuth() {
  if (initialized) return
  initialized = true

  if (!supabase) {
    setState({ user: null, session: null, loading: false })
    return
  }

  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') {
      setState({
        user: session?.user ?? null,
        session: session ?? null,
        loading: false,
        sessionExpired: false,
        recoveryMode: true
      })
      return
    }

    if (event === 'SIGNED_OUT') {
      setState({
        user: null,
        session: null,
        loading: false,
        recoveryMode: false
      })
      return
    }

    setState({
      user: session?.user ?? null,
      session: session ?? null,
      loading: false,
      sessionExpired: session ? false : authState.sessionExpired
    })
  })

  supabase.auth.getSession()
    .then(({ data }) => {
      const session = data?.session ?? null
      setState({
        user: session?.user ?? null,
        session,
        loading: false
      })
    })
    .catch(() => {
      setState({ user: null, session: null, loading: false })
    })
}

export function getAuthState() {
  return { ...authState }
}

export function getCurrentUser() {
  return authState.user
}

export function getAccessToken() {
  return authState.session?.access_token || null
}

export function subscribeAuth(listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export async function refreshAccessToken() {
  if (!supabase) return null
  try {
    const { data, error } = await supabase.auth.refreshSession()
    if (error || !data?.session) {
      return null
    }
    setState({
      user: data.session.user,
      session: data.session,
      sessionExpired: false
    })
    return data.session.access_token
  } catch {
    return null
  }
}

export function notifySessionExpired() {
  if (!authState.sessionExpired) {
    setState({ sessionExpired: true })
  }
}

export function dismissSessionExpired() {
  if (authState.sessionExpired) {
    setState({ sessionExpired: false })
  }
}

export async function signIn(email, password) {
  if (!supabase) {
    throw new Error('El sistema de cuentas aún no está configurado en este entorno.')
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password
  })
  if (error) {
    throw new Error(translateAuthError(error, 'signIn'))
  }
  setState({
    user: data.user,
    session: data.session,
    loading: false,
    sessionExpired: false,
    recoveryMode: false
  })
  return { user: data.user, session: data.session }
}

export async function signUp(email, password) {
  if (!supabase) {
    throw new Error('El sistema de cuentas aún no está configurado en este entorno.')
  }
  const redirectTo = `${window.location.origin}/acceso`
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { emailRedirectTo: redirectTo }
  })
  if (error) {
    throw new Error(translateAuthError(error, 'signUp'))
  }

  const hasSession = Boolean(data?.session)
  if (hasSession) {
    setState({
      user: data.user,
      session: data.session,
      loading: false,
      sessionExpired: false,
      recoveryMode: false
    })
  }

  return {
    user: data?.user ?? null,
    session: data?.session ?? null,
    needsEmailConfirmation: !hasSession
  }
}

export async function signOut() {
  const prevUserId = authState.user?.id
  clearUserCache(prevUserId)

  if (supabase) {
    try {
      await supabase.auth.signOut()
    } catch {
      // Continuamos limpiando el estado local aunque falle la red
    }
  }

  setState({
    user: null,
    session: null,
    loading: false,
    sessionExpired: false,
    recoveryMode: false
  })
}

export async function resetPassword(email) {
  if (!supabase) {
    throw new Error('El sistema de cuentas aún no está configurado en este entorno.')
  }
  const redirectTo = `${window.location.origin}/recuperar`
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo })
  if (error && (error.status === 429 || (error.message || '').toLowerCase().includes('rate limit'))) {
    throw new Error(translateAuthError(error, 'reset'))
  }
  return true
}

export async function updatePassword(newPassword) {
  if (!supabase) {
    throw new Error('El sistema de cuentas aún no está configurado en este entorno.')
  }
  const { data, error } = await supabase.auth.updateUser({ password: newPassword })
  if (error) {
    throw new Error(translateAuthError(error, 'updatePassword'))
  }
  setState({
    user: data?.user ?? authState.user,
    recoveryMode: false,
    sessionExpired: false
  })
  return data?.user ?? null
}

export { isAuthConfigured }
