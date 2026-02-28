// ============================================================
// HOOK POLLING — Refresh automatique des données
// ============================================================

import { useEffect, useRef, useCallback } from 'react'

interface UsePollingOptions {
  interval?: number   // ms — défaut 10000 (10s)
  enabled?: boolean   // activer/désactiver le polling
  immediate?: boolean // appel immédiat au mount
}

export function usePolling(
  callback: () => void | Promise<void>,
  options: UsePollingOptions = {}
) {
  const {
    interval = Number(process.env.NEXT_PUBLIC_POLLING_INTERVAL) || 10000,
    enabled = true,
    immediate = true,
  } = options

  const callbackRef = useRef(callback)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Toujours garder la dernière version du callback
  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  const stop = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const start = useCallback(() => {
    stop()
    timerRef.current = setInterval(() => {
      callbackRef.current()
    }, interval)
  }, [interval, stop])

  useEffect(() => {
    if (!enabled) {
      stop()
      return
    }

    // Appel immédiat au mount
    if (immediate) {
      callbackRef.current()
    }

    start()

    return () => stop()
  }, [enabled, immediate, start, stop])

  return { stop, start }
}

export default usePolling