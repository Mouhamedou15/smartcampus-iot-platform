// ============================================================
// HOOK SCENARIOS — Gestion intelligente auto/manual
// ============================================================

import { useState, useCallback, useEffect } from 'react'
import { scenariosApi } from '@/lib/api/scenarios'
import type { ScenarioKey } from '@/types'

interface UseScenarioReturn {
  currentScenario: ScenarioKey
  mode: 'auto' | 'manual'
  loading: boolean
  error: string | null
  setScenario: (scenario: ScenarioKey) => Promise<void>
  toggleMode: () => Promise<void>
  refresh: () => void
}

/**
 * Hook pour gérer les scénarios avec logique intelligente :
 * - Mode AUTO : affiche le scénario basé sur l'heure système
 * - Mode MANUAL : affiche le scénario choisi par l'utilisateur
 */
export function useScenario(pollingInterval = 5000): UseScenarioReturn {
  const [currentScenario, setCurrentScenario] = useState<ScenarioKey>('afternoon')
  const [mode, setMode] = useState<'auto' | 'manual'>('auto')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Récupérer le statut depuis le backend
  const fetchStatus = useCallback(async () => {
    try {
      const res = await scenariosApi.getStatus()
      if (res.success && res.data) {
        setCurrentScenario(res.data.currentScenario as ScenarioKey)
        setMode(res.data.mode)
        setError(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur scénarios')
    } finally {
      setLoading(false)
    }
  }, [])

  // Définir un scénario (active automatiquement le mode manual)
  const setScenario = useCallback(async (scenario: ScenarioKey) => {
    setLoading(true)
    try {
      const res = await scenariosApi.setScenario(scenario)
      if (res.success) {
        setCurrentScenario(scenario)
        setMode('manual') // Backend passe automatiquement en manual
        setError(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur activation scénario')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  // Basculer entre auto et manual
  const toggleMode = useCallback(async () => {
    const newMode = mode === 'auto' ? 'manual' : 'auto'
    setLoading(true)
    try {
      const res = await scenariosApi.setMode(newMode)
      if (res.success && res.data) {
        setMode(res.data.mode as 'auto' | 'manual')
        setCurrentScenario(res.data.currentScenario as ScenarioKey)
        setError(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur changement mode')
      throw err
    } finally {
      setLoading(false)
    }
  }, [mode])

  // Polling pour synchroniser avec le backend
  useEffect(() => {
    fetchStatus()
    const interval = setInterval(fetchStatus, pollingInterval)
    return () => clearInterval(interval)
  }, [fetchStatus, pollingInterval])

  return {
    currentScenario,
    mode,
    loading,
    error,
    setScenario,
    toggleMode,
    refresh: fetchStatus,
  }
}

export default useScenario