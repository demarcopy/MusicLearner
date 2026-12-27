import { useEffect } from 'react'

let activeSentinel = null

export async function requestWakeLock() {
  if (typeof navigator === 'undefined' || !navigator.wakeLock) return false
  if (document.visibilityState !== 'visible') return false
  try {
    if (activeSentinel && !activeSentinel.released) return true
    activeSentinel = await navigator.wakeLock.request('screen')
    activeSentinel.addEventListener('release', () => {
      activeSentinel = null
    })
    return true
  } catch {
    return false
  }
}

export async function releaseWakeLock() {
  if (!activeSentinel) return
  try {
    await activeSentinel.release()
  } catch {
    // Ya liberado
  } finally {
    activeSentinel = null
  }
}

export function useWakeLock(active) {
  useEffect(() => {
    if (!active) {
      releaseWakeLock()
      return undefined
    }

    requestWakeLock()

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        requestWakeLock()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      releaseWakeLock()
    }
  }, [active])
}
