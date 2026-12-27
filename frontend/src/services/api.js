import { getAccessToken, refreshAccessToken, notifySessionExpired } from './authService'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

let backendOnline = false

export function isBackendOnline() {
  return backendOnline
}

async function performFetch(endpoint, options, token) {
  const { auth: _auth, ...fetchOptions } = options
  const headers = {
    'Content-Type': 'application/json',
    ...fetchOptions.headers
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const signal = fetchOptions.signal || (typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(8000) : undefined)
  return fetch(`${BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
    signal
  })
}

export async function api(endpoint, options = {}) {
  const useAuth = options.auth !== false

  try {
    let token = useAuth ? getAccessToken() : null
    let res = await performFetch(endpoint, options, token)
    backendOnline = true

    if (res.status === 401 && useAuth) {
      const refreshedToken = await refreshAccessToken()
      if (refreshedToken) {
        token = refreshedToken
        res = await performFetch(endpoint, options, token)
      }
      if (res.status === 401) {
        notifySessionExpired()
        throw { status: 401, message: 'Tu sesión venció. Iniciá sesión de nuevo para sincronizar.' }
      }
    }

    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      const firstValidationMsg = Array.isArray(body.errors) ? body.errors[0]?.msg : null
      throw { status: res.status, message: body.error || firstValidationMsg || 'Error en la API' }
    }
    if (res.status === 204) return true
    return await res.json()
  } catch (err) {
    if (err && typeof err === 'object' && 'status' in err) throw err
    backendOnline = false
    return null
  }
}

export async function checkBackendHealth() {
  const result = await api('/api/health', { auth: false })
  return result?.status === 'ok'
}
