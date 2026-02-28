'use client'

import { useZone } from '@/lib/hooks/useZone'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBookBookmark,
  faCouch,
  faVolumeHigh,
  faIdCardClip,
  faRightToBracket,
  faRightFromBracket,
  faBan,
  faTriangleExclamation,
  faCircleCheck,
  faArrowsRotate,
  faCircleExclamation,
  faChartPie,
} from '@fortawesome/free-solid-svg-icons'
import { Banner }                     from '@/components/ui/Banner'
import { KpiCard }                    from '@/components/ui/KpiCard'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Badge }                      from '@/components/ui/Badge'
import { AlertItem }                  from '@/components/ui/AlertItem'
import { LoadingSpinner }             from '@/components/ui/LoadingSpinner'

// ── Constantes ────────────────────────────────────────────────
const TOTAL_SEATS  = 60
const NOISE_WARN   = 55
const NOISE_CRIT   = 65

// ── Helpers ───────────────────────────────────────────────────
function getNoiseStatus(val: number): 'normal' | 'warning' | 'critical' {
  if (val >= NOISE_CRIT) return 'critical'
  if (val >= NOISE_WARN) return 'warning'
  return 'normal'
}

function getNoiseColor(val: number) {
  const s = getNoiseStatus(val)
  if (s === 'critical') return { text: 'text-rose-600',    bg: 'bg-rose-500',    light: 'bg-rose-50 border-rose-200' }
  if (s === 'warning')  return { text: 'text-amber-600',   bg: 'bg-amber-500',   light: 'bg-amber-50 border-amber-200' }
  return                       { text: 'text-emerald-600', bg: 'bg-emerald-500', light: 'bg-emerald-50 border-emerald-200' }
}

function getOccColor(pct: number) {
  if (pct > 85) return { text: 'text-rose-600',    bg: 'bg-rose-500' }
  if (pct > 60) return { text: 'text-amber-600',   bg: 'bg-amber-500' }
  return               { text: 'text-violet-600',  bg: 'bg-violet-500' }
}

function formatTime(dateStr: string) {
  try {
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000)
    if (diff < 1)  return 'À l\'instant'
    if (diff < 60) return `${diff} min`
    return `${Math.floor(diff / 60)}h`
  } catch { return '—' }
}

// ── Composant Jauge circulaire simple ─────────────────────────
function OccGauge({ value, total }: { value: number; total: number }) {
  const pct    = Math.min(100, Math.round((value / total) * 100))
  const radius = 40
  const circ   = 2 * Math.PI * radius
  const offset = circ - (pct / 100) * circ
  const color  = pct > 85 ? '#DC2626' : pct > 60 ? '#D97706' : '#7C3AED'

  return (
    <div className="flex flex-col items-center">
      <svg width="100" height="100" className="-rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#F1F5F9" strokeWidth="10" />
        <circle
          cx="50" cy="50" r={radius} fill="none"
          stroke={color} strokeWidth="10"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="mt-2 text-center">
        <div className="text-2xl font-black text-[#0F172A]">{pct}%</div>
        <div className="text-xs text-[#6B7280]">{value} / {total} places</div>
      </div>
    </div>
  )
}

// ── Composant ligne flux RFID ─────────────────────────────────
function RfidRow({
  eventType, badgeId, info, time, authorized,
}: {
  eventType: 'entry' | 'exit' | 'deny'
  badgeId: string
  info: string
  time: string
  authorized: boolean
}) {
  const config = {
    entry: { icon: faRightToBracket,  color: 'text-emerald-500', bg: 'bg-emerald-50' },
    exit:  { icon: faRightFromBracket, color: 'text-amber-500',  bg: 'bg-amber-50' },
    deny:  { icon: faBan,              color: 'text-rose-500',   bg: 'bg-rose-50' },
  }
  const c = config[eventType]

  return (
    <div className="feed-row">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs flex-shrink-0 ${c.bg} ${c.color}`}>
        <FontAwesomeIcon icon={c.icon} />
      </div>
      <span className="code-tag text-xs flex-shrink-0">{badgeId}</span>
      <span className="flex-1 text-xs text-[#374151] truncate">{info}</span>
      {!authorized && (
        <Badge variant="rose" size="sm">Refusé</Badge>
      )}
      <span className="text-[11.5px] font-mono text-[#9CA3AF] flex-shrink-0">{time}</span>
    </div>
  )
}

// ── Page principale ───────────────────────────────────────────
export function Zone2Page() {
  const { zoneState, events, loading, error, refresh } = useZone('zone2')

  // Valeurs capteurs
  const occSensor   = zoneState?.sensors?.find(s => s.sensorType === 'occupation')
  const noiseSensor = zoneState?.sensors?.find(s => s.sensorType === 'noise')
  const rfidSensor  = zoneState?.sensors?.find(s => s.sensorType === 'rfid')

  const occVal   = occSensor?.value   ?? 0
  const noiseVal = noiseSensor?.value ?? 0
  const occFree  = TOTAL_SEATS - occVal
  const occPct   = Math.round((occVal / TOTAL_SEATS) * 100)

  const noiseStatus = getNoiseStatus(noiseVal)
  const noiseCol    = getNoiseColor(noiseVal)
  const occCol      = getOccColor(occPct)

  // Événements RFID depuis events
  const rfidEvents = events?.filter(e =>
    e.eventType?.includes('rfid') || e.eventType?.includes('badge')
  ) ?? []

  // DEBUG: Log pour voir ce qui arrive
  console.log('[Zone2Page] events:', events?.length ?? 0)
  console.log('[Zone2Page] rfidEvents:', rfidEvents.length)
  if (events && events.length > 0) {
    console.log('[Zone2Page] Sample event:', events[0])
  }

  const critAlerts = events?.filter(e =>
    e.severity === 'critical' && !e.processed
  ).length ?? 0

  if (loading) return <LoadingSpinner fullPage text="Chargement Zone 2..." />

  return (
    <div className="page-enter">

      {/* Banner */}
      <Banner
        icon={<FontAwesomeIcon icon={faBookBookmark} />}
        title="Zone 2 — Bibliothèque Universitaire"
        subtitle="60 places assises · 3 dispositifs · Occupation · Bruit · RFID temps réel"
        gradient="from-violet-600 via-purple-600 to-indigo-600"
        stat={{ value: `${occFree}/60`, label: 'Places disponibles' }}
        action={
          <button onClick={refresh} className="btn-ghost text-white border-white/30 hover:bg-white/10 text-sm py-2">
            <FontAwesomeIcon icon={faArrowsRotate} className="mr-2" />
            Actualiser
          </button>
        }
      />

      {/* Erreur */}
      {error && (
        <AlertItem
          severity="warning"
          icon={<FontAwesomeIcon icon={faTriangleExclamation} />}
          title="Données non disponibles"
          description={error}
        />
      )}

      {/* KPIs */}
      <div className="grid-3">
        <KpiCard
          accent="violet"
          icon={<FontAwesomeIcon icon={faCouch} />}
          value={occVal}
          label="Places occupées / 60"
          footer={
            <span className="flex items-center gap-1.5">
              <FontAwesomeIcon icon={faCircleCheck} className="text-emerald-500" />
              {occFree} places disponibles
            </span>
          }
        />
        <KpiCard
          accent={noiseStatus === 'critical' ? 'rose' : noiseStatus === 'warning' ? 'amber' : 'emerald'}
          icon={<FontAwesomeIcon icon={faVolumeHigh} />}
          value={`${noiseVal}`}
          label="Niveau Sonore (dB)"
          footer={
            <span className="flex items-center gap-1.5">
              {noiseStatus === 'normal'
                ? <><FontAwesomeIcon icon={faCircleCheck} className="text-emerald-500" /> Silence · Normal</>
                : <><FontAwesomeIcon icon={faTriangleExclamation} className="text-amber-500" /> Bruit élevé</>
              }
            </span>
          }
        />
        <KpiCard
          accent="sky"
          icon={<FontAwesomeIcon icon={faIdCardClip} />}
          value={rfidEvents.length || '—'}
          label="Événements RFID"
          footer={
            <span className="flex items-center gap-1.5">
              <FontAwesomeIcon icon={faRightToBracket} className="text-sky-400" />
              Entrées · Sorties · Refus
            </span>
          }
        />
      </div>

      {/* Row : Occupation + Bruit */}
      <div className="grid-2">

        {/* Occupation & Ambiance */}
        <Card>
          <CardHeader
            title="Occupation & Ambiance"
            icon={<FontAwesomeIcon icon={faChartPie} className="text-violet-500 text-sm" />}
            iconBg="bg-violet-50"
            action={
              <Badge variant={occPct > 85 ? 'rose' : occPct > 60 ? 'amber' : 'violet'}>
                {occPct}% occupé
              </Badge>
            }
          />
          <CardBody>
            {/* Jauge */}
            <div className="flex items-center gap-6 mb-5">
              <OccGauge value={occVal} total={TOTAL_SEATS} />
              <div className="flex-1 space-y-3">
                <div className={`p-4 rounded-xl border ${occPct > 85 ? 'bg-rose-50 border-rose-200' : 'bg-[#F8FAFC] border-[#E5E7EB]'}`}>
                  <div className="text-xs text-[#6B7280] mb-0.5">Places occupées</div>
                  <div className={`text-xl font-black ${occCol.text}`}>{occVal}</div>
                </div>
                <div className="p-4 rounded-xl border bg-emerald-50 border-emerald-200">
                  <div className="text-xs text-[#6B7280] mb-0.5">Places libres</div>
                  <div className="text-xl font-black text-emerald-600">{occFree}</div>
                </div>
              </div>
            </div>

            {/* Bruit */}
            <div className={`p-4 rounded-xl border ${noiseCol.light}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="flex items-center gap-2 text-[13px] font-semibold text-[#374151]">
                  <FontAwesomeIcon icon={faVolumeHigh} className={noiseCol.text} />
                  Niveau Sonore
                </span>
                <span className={`text-sm font-black font-mono-val ${noiseCol.text}`}>
                  {noiseVal} dB
                </span>
              </div>
              <div className="progress-bar">
                <div
                  className={`progress-fill ${noiseCol.bg}`}
                  style={{ width: `${Math.min(100, (noiseVal / 80) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[11.5px] text-[#9CA3AF] mt-1">
                <span>0 dB</span>
                <span className="text-amber-500">Seuil: {NOISE_WARN} dB</span>
                <span className="text-rose-500">Critique: {NOISE_CRIT} dB</span>
                <span>80 dB</span>
              </div>
            </div>

            {/* Alerte bruit */}
            {noiseStatus !== 'normal' && (
              <div className="mt-3">
                <AlertItem
                  severity={noiseStatus}
                  icon={<FontAwesomeIcon icon={faCircleExclamation} />}
                  title={`Bruit ${noiseStatus === 'critical' ? 'critique' : 'élevé'} — ${noiseVal} dB`}
                  description={`Seuil ${noiseStatus === 'critical' ? 'critique' : 'avertissement'} dépassé · Bibliothèque bruyante`}
                />
              </div>
            )}
          </CardBody>
        </Card>

        {/* Flux RFID */}
        <Card>
          <CardHeader
            title="Flux RFID — Accès Bibliothèque"
            icon={<FontAwesomeIcon icon={faIdCardClip} className="text-violet-500 text-sm" />}
            iconBg="bg-violet-50"
            action={
              <Badge variant="violet" dot pulse>Direct</Badge>
            }
          />
          <CardBody className="p-0">
            {rfidEvents.length === 0 ? (
              <div className="p-8 text-center">
                <FontAwesomeIcon icon={faIdCardClip} className="text-[#9CA3AF] text-2xl mb-2" />
                <p className="text-sm text-[#6B7280]">Aucun événement RFID récent</p>
                <p className="text-xs text-[#9CA3AF] mt-1">
                  Les événements apparaissent en temps réel
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#F1F5F9]">
                {rfidEvents.slice(0, 8).map((evt, i) => {
                  const meta = evt.metadata as Record<string, unknown>
                  const badgeId   = String(meta?.badge_id   ?? `STU-${1000 + i}`)
                  const evtType   = String(meta?.event_type ?? 'entry') as 'entry' | 'exit' | 'deny'
                  const authorized = meta?.authorized !== false

                  return (
                    <div key={i} className="px-4">
                      <RfidRow
                        eventType={authorized ? evtType : 'deny'}
                        badgeId={badgeId}
                        info={
                          evtType === 'entry' ? `Entrée · ${authorized ? 'Autorisé' : 'Refusé'}` :
                          evtType === 'exit'  ? `Sortie · Durée ${meta?.duration_minutes ?? '?'}min` :
                          'Badge non reconnu'
                        }
                        time={formatTime(evt.timestamp)}
                        authorized={authorized}
                      />
                    </div>
                  )
                })}
              </div>
            )}

            {/* Légende */}
            <div className="px-4 py-3 border-t border-[#F1F5F9] bg-[#F8FAFC] flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                <FontAwesomeIcon icon={faRightToBracket} className="text-emerald-500" />
                Entrée autorisée
              </span>
              <span className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                <FontAwesomeIcon icon={faRightFromBracket} className="text-amber-500" />
                Sortie
              </span>
              <span className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                <FontAwesomeIcon icon={faBan} className="text-rose-500" />
                Badge refusé
              </span>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Alertes zone 2 */}
      {critAlerts > 0 && (
        <Card>
          <CardHeader
            title="Alertes Zone 2"
            icon={<FontAwesomeIcon icon={faTriangleExclamation} className="text-rose-500 text-sm" />}
            iconBg="bg-rose-50"
            action={<Badge variant="rose">{critAlerts} critique{critAlerts > 1 ? 's' : ''}</Badge>}
          />
          <CardBody className="space-y-2">
            {events?.filter(e => e.severity === 'critical').slice(0, 3).map((evt, i) => (
              <AlertItem
                key={i}
                severity="critical"
                icon={<FontAwesomeIcon icon={faCircleExclamation} />}
                title={evt.description || evt.eventType}
                description={evt.location}
                time={formatTime(evt.timestamp)}
              />
            ))}
          </CardBody>
        </Card>
      )}

    </div>
  )
}

export default Zone2Page