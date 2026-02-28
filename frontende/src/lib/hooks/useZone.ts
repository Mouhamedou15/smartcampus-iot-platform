// ============================================================
// HOOK ZONE — Données temps réel d'une zone
// ============================================================

import { useState, useCallback } from 'react'
import { dataApi } from '@/lib/api/data'
import { eventsApi } from '@/lib/api/events'
import { devicesApi } from '@/lib/api/devices'
import { usePolling } from './usePolling'
import type { ZoneState, Event, Device } from '@/types'

interface UseZoneReturn {
  zoneState: ZoneState | null
  devices: Device[]
  events: Event[]
  loading: boolean
  error: string | null
  lastUpdate: Date | null
  refresh: () => void
}

export function useZone(
  zone: 'zone1' | 'zone2' | 'zone3',
  pollingInterval = 10000
): UseZoneReturn {
  const [zoneState, setZoneState] = useState<ZoneState | null>(null)
  const [devices, setDevices] = useState<Device[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  const fetchZone = useCallback(async () => {
    try {
      setError(null)

      const [stateRes, devicesRes, eventsRes] = await Promise.allSettled([
        dataApi.getCurrentZoneState(zone),
        devicesApi.getByZone(zone),
        eventsApi.getByZone(zone),
      ])

      if (stateRes.status === 'fulfilled' && stateRes.value.success) {
        setZoneState(stateRes.value.data)
      }

      if (devicesRes.status === 'fulfilled' && devicesRes.value.success) {
        setDevices(devicesRes.value.data)
      }

      if (eventsRes.status === 'fulfilled' && eventsRes.value.success) {
        setEvents(eventsRes.value.data)
      }

      setLastUpdate(new Date())
    } catch (err) {
      setError(
        err instanceof Error ? err.message : `Erreur chargement zone ${zone}`
      )
    } finally {
      setLoading(false)
    }
  }, [zone])

  usePolling(fetchZone, { interval: pollingInterval })

  return {
    zoneState,
    devices,
    events,
    loading,
    error,
    lastUpdate,
    refresh: fetchZone,
  }
}

export default useZone