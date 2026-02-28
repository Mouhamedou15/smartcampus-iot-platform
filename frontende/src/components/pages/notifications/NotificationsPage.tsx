'use client'

import { useNotifications } from '@/lib/hooks/useNotifications'
import { FontAwesomeIcon }  from '@fortawesome/react-fontawesome'
import {
  faBell,
  faCircleCheck,
  faTriangleExclamation,
  faCircleInfo,
  faCircleExclamation,
  faCheck,
  faCheckDouble,
  faTrash,
  faInbox,
} from '@fortawesome/free-solid-svg-icons'
import { Banner }                     from '@/components/ui/Banner'
import { KpiCard }                    from '@/components/ui/KpiCard'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Badge }                      from '@/components/ui/Badge'
import { LoadingSpinner }             from '@/components/ui/LoadingSpinner'
import type { Notification }          from '@/types'

// ── Helpers ───────────────────────────────────────────────────
function formatTime(dateStr: string) {
  try {
    const d    = new Date(dateStr)
    const diff = Math.floor((Date.now() - d.getTime()) / 60000)
    if (diff < 1)    return 'À l\'instant'
    if (diff < 60)   return `${diff} min`
    if (diff < 1440) return `${Math.floor(diff / 60)}h`
    return d.toLocaleDateString('fr-FR')
  } catch { return '—' }
}

function getSeverityConfig(severity: string) {
  switch (severity) {
    case 'critical': return {
      icon:   faCircleExclamation,
      bg:     'bg-rose-50',
      border: 'border-rose-200',
      icon_c: 'text-rose-500',
      title:  'text-rose-700',
      badge:  'rose' as const,
      label:  'Critique',
    }
    case 'warning': return {
      icon:   faTriangleExclamation,
      bg:     'bg-amber-50',
      border: 'border-amber-200',
      icon_c: 'text-amber-500',
      title:  'text-amber-700',
      badge:  'amber' as const,
      label:  'Avertissement',
    }
    default: return {
      icon:   faCircleInfo,
      bg:     'bg-sky-50',
      border: 'border-sky-200',
      icon_c: 'text-sky-500',
      title:  'text-sky-700',
      badge:  'sky' as const,
      label:  'Information',
    }
  }
}

// ── Composant carte notification ──────────────────────────────
function NotifCard({
  notif, onRead, onDelete,
}: {
  notif: Notification
  onRead: (id: string) => void
  onDelete: (id: string) => void
}) {
  const cfg = getSeverityConfig(notif.severity)

  return (
    <div className={`
      relative flex gap-4 p-4 rounded-xl border
      transition-all duration-200
      ${notif.read
        ? 'bg-white border-[#E5E7EB] opacity-70'
        : `${cfg.bg} ${cfg.border} shadow-sm`}
    `}>
      {/* Point non lu */}
      {!notif.read && (
        <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-[#1E40AF] animate-pulse" />
      )}

      {/* Icône */}
      <div className={`
        w-10 h-10 rounded-xl flex items-center justify-center
        text-base flex-shrink-0
        ${notif.read ? 'bg-[#F1F5F9] text-[#9CA3AF]' : `${cfg.bg} ${cfg.icon_c}`}
      `}>
        <FontAwesomeIcon icon={cfg.icon} />
      </div>

      {/* Contenu */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div className={`text-sm font-bold leading-tight ${
            notif.read ? 'text-[#374151]' : cfg.title
          }`}>
            {notif.title}
          </div>
          <Badge variant={notif.read ? 'gray' : cfg.badge} size="sm">
            {cfg.label}
          </Badge>
        </div>
        <p className="text-xs text-[#6B7280] leading-relaxed mb-2">
          {notif.message}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-[11.5px] font-mono text-[#9CA3AF]">
            {formatTime(notif.sentAt)} · {notif.userId}
          </span>
          <div className="flex items-center gap-2">
            {/* Marquer lu */}
            {!notif.read && (
              <button
                onClick={() => onRead(notif.id)}
                className="flex items-center gap-1 text-xs font-semibold
                  text-[#1E40AF] hover:text-[#1e3a8a] transition-colors"
              >
                <FontAwesomeIcon icon={faCheck} className="text-[11.5px]" />
                Marquer lu
              </button>
            )}
            {/* Supprimer */}
            <button
              onClick={() => onDelete(notif.id)}
              className="flex items-center gap-1 text-xs font-semibold
                text-rose-400 hover:text-rose-600 transition-colors"
            >
              <FontAwesomeIcon icon={faTrash} className="text-[11.5px]" />
              Supprimer
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── Page principale ───────────────────────────────────────────
export function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    loading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh,
  } = useNotifications()

  const total    = notifications.length
  const readCount = total - unreadCount

  const critical = notifications.filter(n => n.severity === 'critical').length
  const warnings = notifications.filter(n => n.severity === 'warning').length

  if (loading) return <LoadingSpinner fullPage text="Chargement des notifications..." />

  return (
    <div className="page-enter">

      {/* Banner */}
      <Banner
        icon={<FontAwesomeIcon icon={faBell} />}
        title="Centre de Notifications"
        subtitle="Alertes temps réel · Notifications automatiques · Gestion des messages IoT"
        gradient="from-rose-500 via-pink-500 to-violet-600"
        stat={{ value: unreadCount, label: 'Non lues' }}
        action={
          unreadCount > 0 ? (
            <button
              onClick={markAllAsRead}
              className="btn-ghost text-white border-white/30 hover:bg-white/10 text-sm py-2"
            >
              <FontAwesomeIcon icon={faCheckDouble} className="mr-2" />
              Tout marquer lu
            </button>
          ) : undefined
        }
      />

      {/* KPIs */}
      <div className="grid-4">
        <KpiCard
          accent="indigo"
          icon={<FontAwesomeIcon icon={faBell} />}
          value={total}
          label="Total Notifications"
          footer={<span>Toutes reçues</span>}
        />
        <KpiCard
          accent="rose"
          icon={<FontAwesomeIcon icon={faCircleExclamation} />}
          value={unreadCount}
          label="Non Lues"
          footer={<span>En attente de lecture</span>}
        />
        <KpiCard
          accent="amber"
          icon={<FontAwesomeIcon icon={faTriangleExclamation} />}
          value={warnings + critical}
          label="Alertes"
          footer={<span>{critical} critiques · {warnings} avertissements</span>}
        />
        <KpiCard
          accent="emerald"
          icon={<FontAwesomeIcon icon={faCircleCheck} />}
          value={readCount}
          label="Lues"
          footer={<span>Traitées</span>}
        />
      </div>

      {/* Liste notifications */}
      <Card hover={false}>
        <CardHeader
          title="Toutes les Notifications"
          icon={<FontAwesomeIcon icon={faInbox} className="text-rose-500 text-sm" />}
          iconBg="bg-rose-50"
          action={
            <div className="flex items-center gap-2">
              {unreadCount > 0 && (
                <Badge variant="rose" dot pulse>{unreadCount} non lues</Badge>
              )}
              <button
                onClick={refresh}
                className="btn-ghost py-1.5 px-3 text-xs"
              >
                Actualiser
              </button>
            </div>
          }
        />
        <CardBody className="space-y-3">
          {error && (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-700">
              <FontAwesomeIcon icon={faTriangleExclamation} className="mr-2" />
              {error}
            </div>
          )}

          {notifications.length === 0 ? (
            <div className="py-12 text-center">
              <FontAwesomeIcon icon={faBell} className="text-[#9CA3AF] text-4xl mb-3" />
              <p className="text-sm font-semibold text-[#374151]">
                Aucune notification
              </p>
              <p className="text-xs text-[#9CA3AF] mt-1">
                Les notifications apparaissent automatiquement lors d'événements IoT
              </p>
            </div>
          ) : (
            <>
              {/* Non lues en premier */}
              {notifications.filter(n => !n.read).map(n => (
                <NotifCard
                  key={n.id}
                  notif={n}
                  onRead={markAsRead}
                  onDelete={deleteNotification}
                />
              ))}

              {/* Séparateur si mixte */}
              {notifications.some(n => !n.read) && notifications.some(n => n.read) && (
                <div className="flex items-center gap-3 py-2">
                  <div className="flex-1 h-px bg-[#E5E7EB]" />
                  <span className="text-xs text-[#9CA3AF] font-medium">
                    Notifications lues
                  </span>
                  <div className="flex-1 h-px bg-[#E5E7EB]" />
                </div>
              )}

              {/* Lues */}
              {notifications.filter(n => n.read).map(n => (
                <NotifCard
                  key={n.id}
                  notif={n}
                  onRead={markAsRead}
                  onDelete={deleteNotification}
                />
              ))}
            </>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

export default NotificationsPage