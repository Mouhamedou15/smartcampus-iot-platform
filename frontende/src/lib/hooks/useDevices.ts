// ============================================================
// HOOK DEVICES — Données des dispositifs IoT
// ============================================================

import { useState, useCallback } from 'react'
import { devicesApi } from '@/lib/api/devices'
import { usePolling } from './usePolling'
import type { Device, SystemOverview } from '@/types'

interface UseDevicesReturn {
  devices: Device[]
  overview: SystemOverview | null
  loading: boolean
  error: string | null
  refresh: () => void
}

export function useDevices(
  zone?: string,
  pollingInterval = 10000
): UseDevicesReturn {
  const [devices, setDevices] = useState<Device[]>([])
  const [overview, setOverview] = useState<SystemOverview | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchDevices = useCallback(async () => {
    try {
      setError(null)

      // Fetch devices (par zone ou tous)
      const res = zone
        ? await devicesApi.getByZone(zone)
        : await devicesApi.getAll()

      if (res.success) {
        setDevices(res.data)
      }

      // Fetch overview uniquement si pas de zone
      if (!zone) {
        const overviewRes = await devicesApi.getOverview()
        if (overviewRes.success) {
          setOverview(overviewRes.data)
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur chargement devices')
    } finally {
      setLoading(false)
    }
  }, [zone])

  usePolling(fetchDevices, { interval: pollingInterval })

  return {
    devices,
    overview,
    loading,
    error,
    refresh: fetchDevices,
  }
}

export default useDevices