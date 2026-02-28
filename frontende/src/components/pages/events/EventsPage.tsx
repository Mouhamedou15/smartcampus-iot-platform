'use client'

import { useState, useCallback, useMemo, memo } from 'react'
import { usePolling } from '@/lib/hooks/usePolling'
import { useDebouncedValue } from '@/lib/hooks/useDebounce'
import { eventsApi } from '@/lib/api/events'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faClockRotateLeft,
  faTriangleExclamation,
  faCircleCheck,
  faCircleExclamation,
  faCircleInfo,
  faMagnifyingGlass,
  faFilter,
  faArrowsRotate,
  faCheck,
  faLayerGroup,
  faBolt,
} from '@fortawesome/free-solid-svg-icons'
import { Banner }                     from '@/components/ui/Banner'
import { KpiCard }                    from '@/components/ui/KpiCard'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Badge }                      from '@/components/ui/Badge'
import { LoadingSpinner }             from '@/components/ui/LoadingSpinner'
import type { Event }                 from '@/types'

// ── Helpers ───────────────────────────────────────────────────
function formatTime(dateStr: string) {
  try {
    const d    = new Date(dateStr)
    const diff = Math.floor((Date.now() - d.getTime()) / 60000)
    if (diff < 1)  return 'À l\'instant'
    if (diff < 60) return `${diff} min`
    if (diff < 1440) return `${Math.floor(diff / 60)}h`
    return d.toLocaleDateString('fr-FR')
  } catch { return '—' }
}

function getSeverityConfig(severity: string) {
  switch (severity) {
    case 'critical': return {
      badge:   'rose' as const,
      icon:    faCircleExclamation,
      text:    'text-rose-600',
      bg:      'bg-rose-50',
      border:  'border-rose-200',
      label:   'Critique',
    }
    case 'warning': return {
      badge:   'amber' as const,
      icon:    faTriangleExclamation,
      text:    'text-amber-600',
      bg:      'bg-amber-50',
      border:  'border-amber-200',
      label:   'Avertissement',
    }
    default: return {
      badge:   'sky' as const,
      icon:    faCircleInfo,
      text:    'text-sky-600',
      bg:      'bg-sky-50',
      border:  'border-sky-200',
      label:   'Information',
    }
  }
}

function getZoneBadge(zone: string) {
  const map: Record<string, 'sky' | 'violet' | 'amber'> = {
    zone1: 'sky',
    zone2: 'violet',
    zone3: 'amber',
  }
  return map[zone] ?? 'sky'
}

// Limite d'affichage pour éviter de surcharger le DOM
const DISPLAY_LIMIT = 100

// ── Composant ligne événement (mémoïsé) ───────────────────────
const EventRow = memo(function EventRow({
  event,
  onProcess,
  processing,
}: {
  event: Event
  onProcess: (id: string) => void
  processing: string | null
}) {
  const cfg = getSeverityConfig(event.severity)

  return (
    <tr className={event.processed ? 'opacity-50' : ''}>

      {/* Sévérité */}
      <td>
        <div className={`
          w-8 h-8 rounded-lg flex items-center justify-center text-xs
          ${cfg.bg} ${cfg.text}
        `}>
          <FontAwesomeIcon icon={cfg.icon} />
        </div>
      </td>

      {/* Type événement */}
      <td>
        <div className="text-sm font-semibold text-[#0F172A] leading-tight">
          {event.eventType?.replace(/_/g, ' ') ?? '—'}
        </div>
        <div className="text-xs text-[#9CA3AF] mt-0.5 truncate max-w-[200px]">
          {event.description || 'Aucune description'}
        </div>
      </td>

      {/* Sévérité badge */}
      <td>
        <Badge variant={cfg.badge}>{cfg.label}</Badge>
      </td>

      {/* Zone */}
      <td>
        <Badge variant={getZoneBadge(event.zone)}>
          {event.zone?.toUpperCase() ?? '—'}
        </Badge>
      </td>

      {/* Localisation */}
      <td>
        <span className="text-sm text-[#374151]">{event.location || '—'}</span>
      </td>

      {/* Device */}
      <td>
        <span className="code-tag text-xs">{event.deviceId || '—'}</span>
      </td>

      {/* Temps */}
      <td>
        <span className="text-xs font-mono text-[#9CA3AF]">
          {formatTime(event.timestamp)}
        </span>
      </td>

      {/* Statut + action */}
      <td>
        {event.processed ? (
          <span className="flex items-center gap-1.5 text-xs text-emerald-600 font-semibold">
            <FontAwesomeIcon icon={faCircleCheck} />
            Traité
          </span>
        ) : (
          <button
            onClick={() => onProcess(event.id)}
            disabled={processing === event.id}
            className="btn-ghost py-1.5 px-3 text-xs hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200"
          >
            <FontAwesomeIcon
              icon={processing === event.id ? faArrowsRotate : faCheck}
              className={`mr-1.5 ${processing === event.id ? 'animate-spin' : ''}`}
            />
            Traiter
          </button>
        )}
      </td>
    </tr>
  )
})

// ── Page principale ───────────────────────────────────────────
export function EventsPage() {
  const [events,     setEvents]     = useState<Event[]>([])
  const [loading,    setLoading]    = useState(true)
  const [processing, setProcessing] = useState<string | null>(null)
  const [search,     setSearch]     = useState('')
  const [filterSev,  setFilterSev]  = useState('all')
  const [filterZone, setFilterZone] = useState('all')
  const [filterProc, setFilterProc] = useState('all')

  // Recherche debouncée (300ms) pour éviter les re-renders à chaque frappe
  const debouncedSearch = useDebouncedValue(search, 300)

  const fetchEvents = useCallback(async () => {
    try {
      const res = await eventsApi.getAll()
      if (res.success) setEvents(res.data ?? [])
    } catch { /* silencieux */ }
    finally  { setLoading(false) }
  }, [])

  usePolling(fetchEvents, { interval: 10000 })

  // Marquer comme traité (useCallback pour stabilité des props)
  const handleProcess = useCallback(async (id: string) => {
    setProcessing(id)
    try {
      await eventsApi.markAsProcessed(id)
      setEvents(prev =>
        prev.map(e => e.id === id ? { ...e, processed: true } : e)
      )
    } catch { /* silencieux */ }
    finally { setProcessing(null) }
  }, [])

  // Filtres (useMemo pour éviter recalcul à chaque render)
  const filtered = useMemo(() => {
    return events.filter(e => {
      const matchSearch = debouncedSearch === '' ||
        e.eventType?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        e.description?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        e.location?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        e.deviceId?.toLowerCase().includes(debouncedSearch.toLowerCase())
      const matchSev  = filterSev  === 'all' || e.severity === filterSev
      const matchZone = filterZone === 'all' || e.zone     === filterZone
      const matchProc =
        filterProc === 'all'         ? true :
        filterProc === 'processed'   ? e.processed :
        filterProc === 'unprocessed' ? !e.processed : true
      return matchSearch && matchSev && matchZone && matchProc
    })
  }, [events, debouncedSearch, filterSev, filterZone, filterProc])

  // Stats (useMemo — un seul passage sur events)
  const { critical, warnings, unprocessed, processed } = useMemo(() => {
    let c = 0, w = 0, u = 0, p = 0
    for (const e of events) {
      if (e.severity === 'critical') c++
      else if (e.severity === 'warning') w++
      if (e.processed) p++
      else u++
    }
    return { critical: c, warnings: w, unprocessed: u, processed: p }
  }, [events])

  // Limiter l'affichage pour éviter de surcharger le DOM
  const displayed = useMemo(
    () => filtered.slice(0, DISPLAY_LIMIT),
    [filtered]
  )
  const hasMore = filtered.length > DISPLAY_LIMIT

  if (loading) return <LoadingSpinner fullPage text="Chargement des événements..." />

  return (
    <div className="page-enter">

      {/* Banner */}
      <Banner
        icon={<FontAwesomeIcon icon={faClockRotateLeft} />}
        title="Journal des Événements IoT"
        subtitle="Historique complet · Filtres avancés · Traitement & résolution des alertes"
        gradient="from-[#1E40AF] via-[#2563EB] to-[#0F766E]"
        stat={{ value: events.length, label: 'Événements total' }}
      />

      {/* KPIs */}
      <div className="grid-4">
        <KpiCard
          accent="rose"
          icon={<FontAwesomeIcon icon={faCircleExclamation} />}
          value={critical}
          label="Critiques"
          footer={<span>Nécessitent une action immédiate</span>}
        />
        <KpiCard
          accent="amber"
          icon={<FontAwesomeIcon icon={faTriangleExclamation} />}
          value={warnings}
          label="Avertissements"
          footer={<span>À surveiller</span>}
        />
        <KpiCard
          accent="rose"
          icon={<FontAwesomeIcon icon={faBolt} />}
          value={unprocessed}
          label="Non traités"
          footer={<span>En attente de traitement</span>}
        />
        <KpiCard
          accent="emerald"
          icon={<FontAwesomeIcon icon={faCircleCheck} />}
          value={processed}
          label="Traités"
          footer={<span>Résolus avec succès</span>}
        />
      </div>

      {/* Tableau */}
      <Card hover={false}>
        <CardHeader
          title="Journal Complet des Événements"
          icon={<FontAwesomeIcon icon={faLayerGroup} className="text-[#1E40AF] text-sm" />}
          iconBg="bg-[#dbeafe]"
          action={
            <div className="flex items-center gap-2">
              {critical > 0 && (
                <Badge variant="rose" dot pulse>{critical} critiques</Badge>
              )}
              <Badge variant="amber">{unprocessed} non traités</Badge>
            </div>
          }
        />

        {/* Filtres */}
        <div className="px-6 py-3 border-b border-[#E5E7EB] bg-[#F8FAFC] flex items-center gap-3 flex-wrap">
          {/* Recherche */}
          <div className="relative flex-1 min-w-[180px]">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] text-xs"
            />
            <input
              type="text"
              placeholder="Rechercher..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="smart-input pl-8 py-2 text-sm"
            />
          </div>

          {/* Sévérité */}
          <div className="relative">
            <FontAwesomeIcon
              icon={faFilter}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9CA3AF] text-xs"
            />
            <select
              value={filterSev}
              onChange={e => setFilterSev(e.target.value)}
              className="smart-input pl-8 py-2 text-sm w-[160px] cursor-pointer"
            >
              <option value="all">Toutes sévérités</option>
              <option value="critical">Critique</option>
              <option value="warning">Avertissement</option>
              <option value="info">Information</option>
            </select>
          </div>

          {/* Zone */}
          <select
            value={filterZone}
            onChange={e => setFilterZone(e.target.value)}
            className="smart-input py-2 text-sm w-[140px] cursor-pointer"
          >
            <option value="all">Toutes zones</option>
            <option value="zone1">Zone 1</option>
            <option value="zone2">Zone 2</option>
            <option value="zone3">Zone 3</option>
          </select>

          {/* Statut traitement */}
          <select
            value={filterProc}
            onChange={e => setFilterProc(e.target.value)}
            className="smart-input py-2 text-sm w-[160px] cursor-pointer"
          >
            <option value="all">Tous les statuts</option>
            <option value="unprocessed">Non traités</option>
            <option value="processed">Traités</option>
          </select>

          {/* Refresh */}
          <button onClick={fetchEvents} className="btn-ghost py-2 px-3 text-sm">
            <FontAwesomeIcon icon={faArrowsRotate} />
          </button>

          {/* Résultats */}
          <span className="text-xs text-[#6B7280] ml-auto">
            {filtered.length} résultat{filtered.length > 1 ? 's' : ''}
          </span>
        </div>

        {/* Tableau */}
        <div className="overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="p-10 text-center">
              <FontAwesomeIcon
                icon={faCircleCheck}
                className="text-emerald-400 text-3xl mb-3"
              />
              <p className="text-sm text-[#6B7280]">Aucun événement trouvé</p>
            </div>
          ) : (
            <table className="smart-table">
              <thead>
                <tr>
                  <th style={{ width: 48 }} />
                  <th>Événement</th>
                  <th>Sévérité</th>
                  <th>Zone</th>
                  <th>Localisation</th>
                  <th>Device</th>
                  <th>Temps</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {displayed.map(evt => (
                  <EventRow
                    key={evt.id}
                    event={evt}
                    onProcess={handleProcess}
                    processing={processing}
                  />
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        {filtered.length > 0 && (
          <div className="px-6 py-3 border-t border-[#E5E7EB] bg-[#F8FAFC]
                          flex items-center justify-between">
            <span className="text-xs text-[#6B7280]">
              {displayed.length} affiché{displayed.length > 1 ? 's' : ''}
              {hasMore && ` sur ${filtered.length} (max ${DISPLAY_LIMIT})`}
            </span>
            <span className="flex items-center gap-1.5 text-xs text-emerald-600">
              <FontAwesomeIcon icon={faCircleCheck} className="text-[8px] animate-pulse" />
              Polling actif · 10s
            </span>
          </div>
        )}
      </Card>
    </div>
  )
}

export default EventsPage