// ============================================================
// HOOK DASHBOARD — Vue d'ensemble globale
// ============================================================

import { useState, useCallback } from 'react'
import { smartcampusApi } from '@/lib/api/smartcampus'
import { eventsApi } from '@/lib/api/events'
import { usePolling } from './usePolling'
import type {
  ZoneState,
  SystemOverview,
  SensorData,
  Event,
  SystemHealth,
} from '@/types'

interface DashboardState {
  zone1: ZoneState | null
  zone2: ZoneState | null
  zone3: ZoneState | null
  devicesStats: SystemOverview | null
  activeAlerts: SensorData[]
  recentEvents: Event[]
  health: SystemHealth | null
  loading: boolean
  error: string | null
  lastUpdate: Date | null
}

export function useDashboard(pollingInterval = 10000) {
  const [state, setState] = useState<DashboardState>({
    zone1: null,
    zone2: null,
    zone3: null,
    devicesStats: null,
    activeAlerts: [],
    recentEvents: [],
    health: null,
    loading: true,
    error: null,
    lastUpdate: null,
  })

  const fetchDashboard = useCallback(async () => {
    try {
      setState(prev => ({ ...prev, error: null }))

      // Fetch en parallèle pour performance
      const [dashRes, healthRes, eventsRes] = await Promise.allSettled([
        smartcampusApi.getDashboard(),
        smartcampusApi.getHealth(),
        eventsApi.getRecent(),
      ])

      setState(prev => {
        const next = { ...prev, loading: false, lastUpdate: new Date() }

        if (dashRes.status === 'fulfilled' && dashRes.value.success) {
          const d = dashRes.value.data
          next.zone1 = d.zonesOverview?.zone1 ?? null
          next.zone2 = d.zonesOverview?.zone2 ?? null
          next.zone3 = d.zonesOverview?.zone3 ?? null
          next.devicesStats = d.devicesStats ?? null
          next.activeAlerts = d.activeAlerts ?? []
        }

        if (healthRes.status === 'fulfilled' && healthRes.value.success) {
          next.health = healthRes.value.data
        }

        if (eventsRes.status === 'fulfilled' && eventsRes.value.success) {
          next.recentEvents = eventsRes.value.data ?? []
        }

        return next
      })
    } catch (err) {
      setState(prev => ({
        ...prev,
        loading: false,
        error: err instanceof Error ? err.message : 'Erreur dashboard',
      }))
    }
  }, [])

  usePolling(fetchDashboard, { interval: pollingInterval })

  return state
}

export default useDashboard