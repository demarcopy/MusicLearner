const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001'

let backendOnline = false

export function isBackendOnline() {
  return backendOnline
}

export async function api(endpoint, options = {}) {
  try {
    const signal = options.signal || (typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(8000) : undefined)
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
      signal
    })
    backendOnline = true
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
  const result = await api('/api/health')
  return result?.status === 'ok'
}
