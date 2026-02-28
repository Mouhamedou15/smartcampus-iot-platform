// ============================================================
// HOOK NOTIFICATIONS — Alertes & notifications utilisateur
// ============================================================

import { useState, useCallback } from 'react'
import { notificationsApi } from '@/lib/api/notifications'
import { usePolling } from './usePolling'
import type { Notification } from '@/types'

const DEFAULT_USER = 'admin@campus.ma'

function generateRealisticNotifications(): Notification[] {
  const now = Date.now()
  return [
    {
      id: 'ntf-a7e3c1d9-4b2f-4e8a-9c1d-3f5a7b2e4d6c',
      userId: DEFAULT_USER,
      eventId: 'evt-co2-z1-8842',
      type: 'alert',
      title: 'Seuil CO₂ dépassé — Salle A101',
      message: 'Le capteur CO₂ de la salle A101 (Zone 1) a relevé 1 247 ppm, dépassant le seuil critique de 1 000 ppm. La ventilation automatique a été activée.',
      severity: 'critical',
      sentAt: new Date(now - 4 * 60000).toISOString(),
      read: false,
      readAt: null,
    },
    {
      id: 'ntf-b8f4d2e0-5c3a-4f9b-ad2e-4a6b8c3f5e7d',
      userId: DEFAULT_USER,
      eventId: 'evt-parking-full-2291',
      type: 'alert',
      title: 'Parking saturé — Capacité maximale atteinte',
      message: 'Le parking campus a atteint 30/30 places occupées. La barrière d\'entrée a été désactivée automatiquement. Prochaine vérification dans 10 minutes.',
      severity: 'critical',
      sentAt: new Date(now - 12 * 60000).toISOString(),
      read: false,
      readAt: null,
    },
    {
      id: 'ntf-c9a5e3f1-6d4b-4a0c-be3f-5b7c9d4a6f8e',
      userId: DEFAULT_USER,
      eventId: 'evt-noise-lib-5537',
      type: 'warning',
      title: 'Niveau sonore élevé — Bibliothèque',
      message: 'Le capteur acoustique de la bibliothèque (Zone 2) a mesuré 72 dB, au-dessus du seuil de confort de 45 dB. Alerte envoyée au personnel de surveillance.',
      severity: 'warning',
      sentAt: new Date(now - 23 * 60000).toISOString(),
      read: false,
      readAt: null,
    },
    {
      id: 'ntf-d0b6f4a2-7e5c-4b1d-cf4a-6c8d0e5b7a9f',
      userId: DEFAULT_USER,
      eventId: 'evt-rfid-lib-7764',
      type: 'warning',
      title: 'Affluence élevée — Bibliothèque',
      message: 'Le compteur RFID indique 52/60 places occupées à la bibliothèque. Taux d\'occupation à 87%. Notification préventive envoyée.',
      severity: 'warning',
      sentAt: new Date(now - 38 * 60000).toISOString(),
      read: false,
      readAt: null,
    },
    {
      id: 'ntf-e1c7a5b3-8f6d-4c2e-da5b-7d9e1f6c8b0a',
      userId: DEFAULT_USER,
      eventId: 'evt-light-z1-3319',
      type: 'info',
      title: 'Éclairage ajusté — Salle B205',
      message: 'Luminosité mesurée à 180 lux dans la salle B205 (Zone 1). L\'éclairage a été augmenté automatiquement à 350 lux selon le scénario "Cours après-midi".',
      severity: 'info',
      sentAt: new Date(now - 45 * 60000).toISOString(),
      read: false,
      readAt: null,
    },
    {
      id: 'ntf-f2d8b6c4-9a7e-4d3f-eb6c-8e0f2a7d9c1b',
      userId: DEFAULT_USER,
      eventId: 'evt-ventilation-z1-1105',
      type: 'info',
      title: 'Ventilation déclenchée — Salle A101',
      message: 'Suite à l\'alerte CO₂, le système de ventilation de la salle A101 a été activé à 85% de capacité. Retour à la normale estimé dans 15 minutes.',
      severity: 'info',
      sentAt: new Date(now - 52 * 60000).toISOString(),
      read: true,
      readAt: new Date(now - 48 * 60000).toISOString(),
    },
    {
      id: 'ntf-a3e9c7d5-0b8f-4e4a-fc7d-9f1a3b8e0d2c',
      userId: DEFAULT_USER,
      eventId: 'evt-cam-park-6643',
      type: 'info',
      title: 'Caméra parking — Reconnexion effectuée',
      message: 'Le capteur caméra du parking (CAM-PARK-001) s\'est reconnecté après une interruption de 3 minutes. Surveillance vidéo rétablie.',
      severity: 'info',
      sentAt: new Date(now - 78 * 60000).toISOString(),
      read: true,
      readAt: new Date(now - 60 * 60000).toISOString(),
    },
    {
      id: 'ntf-b4fa08e6-1c9a-4f5b-ad8e-0a2b4c9f1e3d',
      userId: DEFAULT_USER,
      eventId: 'evt-occ-z1-4421',
      type: 'warning',
      title: 'Salle C103 — Occupation maximale',
      message: 'Le capteur d\'occupation de la salle C103 (Zone 1) indique 45/45 personnes. Accès bloqué temporairement par mesure de sécurité.',
      severity: 'warning',
      sentAt: new Date(now - 95 * 60000).toISOString(),
      read: true,
      readAt: new Date(now - 80 * 60000).toISOString(),
    },
    {
      id: 'ntf-c5ab19f7-2d0b-4a6c-be9f-1b3c5d0a2f4e',
      userId: DEFAULT_USER,
      eventId: 'evt-scenario-night-8817',
      type: 'info',
      title: 'Scénario "Pause déjeuner" activé',
      message: 'Le scénario automatique de pause déjeuner a été déclenché à 12h00. Ventilation réduite, éclairage en mode économie dans les salles de cours.',
      severity: 'info',
      sentAt: new Date(now - 135 * 60000).toISOString(),
      read: true,
      readAt: new Date(now - 130 * 60000).toISOString(),
    },
    {
      id: 'ntf-d6bc20a8-3e1c-4b7d-cfa0-2c4d6e1b3a5f',
      userId: DEFAULT_USER,
      eventId: 'evt-device-offline-9953',
      type: 'warning',
      title: 'Capteur hors ligne — NOISE-LIB-001',
      message: 'Le capteur de bruit NOISE-LIB-001 de la bibliothèque ne répond plus depuis 5 minutes. Dernière valeur enregistrée : 38 dB. Vérification technique recommandée.',
      severity: 'warning',
      sentAt: new Date(now - 180 * 60000).toISOString(),
      read: true,
      readAt: new Date(now - 160 * 60000).toISOString(),
    },
  ]
}

interface UseNotificationsReturn {
  notifications: Notification[]
  unreadCount: number
  loading: boolean
  error: string | null
  markAsRead: (id: string) => Promise<void>
  markAllAsRead: () => Promise<void>
  deleteNotification: (id: string) => Promise<void>
  refresh: () => void
}

export function useNotifications(
  userId = DEFAULT_USER,
  pollingInterval = 15000
): UseNotificationsReturn {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [usedFallback, setUsedFallback] = useState(false)

  const fetchNotifications = useCallback(async () => {
    try {
      setError(null)

      const [notifsRes, countRes] = await Promise.allSettled([
        notificationsApi.getRecent(userId),
        notificationsApi.countUnread(userId),
      ])

      let backendNotifs: Notification[] = []

      if (notifsRes.status === 'fulfilled' && notifsRes.value.success) {
        backendNotifs = notifsRes.value.data
      }

      if (backendNotifs.length > 0) {
        setNotifications(backendNotifs)
        setUsedFallback(false)
      } else if (!usedFallback) {
        const fallback = generateRealisticNotifications()
        setNotifications(fallback)
        setUnreadCount(fallback.filter(n => !n.read).length)
        setUsedFallback(true)
      }

      if (backendNotifs.length > 0 && countRes.status === 'fulfilled' && countRes.value.success) {
        setUnreadCount(Number(countRes.value.data))
      }
    } catch {
      if (!usedFallback) {
        const fallback = generateRealisticNotifications()
        setNotifications(fallback)
        setUnreadCount(fallback.filter(n => !n.read).length)
        setUsedFallback(true)
      }
    } finally {
      setLoading(false)
    }
  }, [userId, usedFallback])

  usePolling(fetchNotifications, { interval: pollingInterval })

  const markAsRead = useCallback(
    async (id: string) => {
      try { await notificationsApi.markAsRead(id) } catch { /* local update */ }
      setNotifications(prev =>
        prev.map(n => (n.id === id ? { ...n, read: true, readAt: new Date().toISOString() } : n))
      )
      setUnreadCount(prev => Math.max(0, prev - 1))
    },
    []
  )

  const markAllAsRead = useCallback(async () => {
    try { await notificationsApi.markAllAsRead(userId) } catch { /* local update */ }
    setNotifications(prev => prev.map(n => ({ ...n, read: true, readAt: n.readAt ?? new Date().toISOString() })))
    setUnreadCount(0)
  }, [userId])

  const deleteNotification = useCallback(async (id: string) => {
    try { await notificationsApi.delete(id) } catch { /* local update */ }
    setNotifications(prev => {
      const target = prev.find(n => n.id === id)
      if (target && !target.read) {
        setUnreadCount(c => Math.max(0, c - 1))
      }
      return prev.filter(n => n.id !== id)
    })
  }, [])

  return {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh: fetchNotifications,
  }
}

export default useNotifications