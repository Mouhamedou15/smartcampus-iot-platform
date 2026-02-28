'use client'

import { useState, useEffect } from 'react'
import { useZone } from '@/lib/hooks/useZone'
import { actionsApi } from '@/lib/api/actions'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faSquareParking,
  faCar,
  faCarRear,
  faCameraRetro,
  faRoad,
  faTriangleExclamation,
  faCircleCheck,
  faArrowsRotate,
  faLockOpen,
  faLock,
  faCircleExclamation,
  faCheck,
  faXmark,
} from '@fortawesome/free-solid-svg-icons'
import { Banner }                     from '@/components/ui/Banner'
import { KpiCard }                    from '@/components/ui/KpiCard'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Badge }                      from '@/components/ui/Badge'
import { AlertItem }                  from '@/components/ui/AlertItem'
import { LoadingSpinner }             from '@/components/ui/LoadingSpinner'

// ── Constantes ────────────────────────────────────────────────
const TOTAL_SPOTS = 30

// ── Helpers ───────────────────────────────────────────────────
function formatTime(dateStr: string) {
  try {
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000)
    if (diff < 1)  return 'À l\'instant'
    if (diff < 60) return `${diff} min`
    return `${Math.floor(diff / 60)}h`
  } catch { return '—' }
}

// ── Composant Place Parking ───────────────────────────────────
function ParkingSpot({
  spotId, occupied,
}: {
  spotId: number
  occupied: boolean
}) {
  return (
    <div
      title={`Place P${String(spotId).padStart(3, '0')} — ${occupied ? 'Occupée' : 'Libre'}`}
      className={`
        relative rounded-xl border-2 flex flex-col items-center
        justify-center p-2 aspect-[4/3]
        transition-all duration-300 cursor-default select-none
        ${occupied
          ? 'bg-rose-50 border-rose-400 shadow-[0_2px_8px_rgba(220,38,38,0.15)]'
          : 'bg-emerald-50 border-emerald-400 shadow-[0_2px_8px_rgba(5,150,105,0.12)]'
        }
      `}
    >
      {/* Numéro */}
      <div className={`
        text-[11.5px] font-black mb-1 leading-none
        ${occupied ? 'text-rose-600' : 'text-emerald-600'}
      `}>
        P{String(spotId).padStart(3, '0')}
      </div>

      {/* Icône */}
      <FontAwesomeIcon
        icon={faCar}
        className={`
          text-base transition-all duration-300
          ${occupied ? 'text-rose-500' : 'text-emerald-300'}
        `}
      />

      {/* Statut */}
      <div className={`
        text-[9px] font-bold mt-1 leading-none
        ${occupied ? 'text-rose-500' : 'text-emerald-500'}
      `}>
        {occupied ? 'Occupée' : 'Libre'}
      </div>

      {/* Indicateur coin */}
      <div className={`
        absolute top-1 right-1 w-2 h-2 rounded-full
        ${occupied ? 'bg-rose-400' : 'bg-emerald-400'}
      `} />
    </div>
  )
}

// ── Composant ligne détection caméra ─────────────────────────
function CameraRow({
  plate, direction, authorized, confidence, time,
}: {
  plate: string
  direction: 'entry' | 'exit'
  authorized: boolean
  confidence: number
  time: string
}) {
  return (
    <div className="feed-row">
      {/* Direction */}
      <div className={`
        w-8 h-8 rounded-lg flex items-center justify-center text-xs flex-shrink-0
        ${direction === 'entry' ? 'bg-sky-50 text-sky-500' : 'bg-amber-50 text-amber-500'}
      `}>
        <FontAwesomeIcon icon={direction === 'entry' ? faCar : faCarRear} />
      </div>

      {/* Plaque */}
      <span className="code-tag text-xs flex-shrink-0 tracking-widest">
        {plate}
      </span>

      {/* Direction label */}
      <span className={`text-xs font-semibold flex-shrink-0 ${
        direction === 'entry' ? 'text-sky-600' : 'text-amber-600'
      }`}>
        {direction === 'entry' ? 'Entrée' : 'Sortie'}
      </span>

      {/* Autorisation */}
      <span className={`
        flex items-center gap-1 text-xs font-bold flex-shrink-0
        ${authorized ? 'text-emerald-600' : 'text-rose-600'}
      `}>
        <FontAwesomeIcon icon={authorized ? faCheck : faXmark} className="text-[11.5px]" />
        {authorized ? 'Autorisé' : 'Refusé'}
      </span>

      {/* Confiance OCR */}
      <span className="text-[11.5px] text-[#9CA3AF] flex-shrink-0 font-mono">
        OCR {Math.round(confidence * 100)}%
      </span>

      {/* Temps */}
      <span className="text-[11.5px] font-mono text-[#9CA3AF] ml-auto flex-shrink-0">
        {time}
      </span>
    </div>
  )
}

// ── Page principale ───────────────────────────────────────────
export function Zone3Page() {
  const { zoneState, events, loading, error, refresh } = useZone('zone3')

  const [barrierOpen,   setBarrierOpen]   = useState(false)
  const [barrierLoading, setBarrierLoading] = useState(false)
  const [actionMsg,     setActionMsg]     = useState<string | null>(null)

  // Construire grille places parking depuis sensors
  const spotsOccupied: boolean[] = Array(TOTAL_SPOTS).fill(false)

  zoneState?.sensors?.forEach(s => {
    if (s.sensorType === 'presence') {
      // deviceId format: SPOT_P01, SPOT_P02 ... (genere par generate_device_id)
      const match = s.deviceId.match(/P0*(\d+)/)
      if (match) {
        const idx = parseInt(match[1], 10) - 1
        if (idx >= 0 && idx < TOTAL_SPOTS) {
          spotsOccupied[idx] = s.value === 1
        }
      }
    }
  })

  const occupiedCount = spotsOccupied.filter(Boolean).length
  const freeCount     = TOTAL_SPOTS - occupiedCount
  const occPct        = Math.round((occupiedCount / TOTAL_SPOTS) * 100)

  // Événements caméra
  const cameraEvents = events?.filter(e =>
    e.eventType?.includes('camera') || e.eventType?.includes('vehicle') ||
    e.deviceId?.includes('CAMERA')
  ) ?? []

  const critAlerts = events?.filter(e =>
    e.severity === 'critical' && !e.processed
  ).length ?? 0

  // Handler barrière
  async function handleBarrier() {
    setBarrierLoading(true)
    setActionMsg(null)
    try {
      if (barrierOpen) {
        await actionsApi.closeBarrier()
        setBarrierOpen(false)
        setActionMsg('Barrière fermée avec succès')
      } else {
        await actionsApi.openBarrier()
        setBarrierOpen(true)
        setActionMsg('Barrière ouverte — Auto-fermeture dans 5s')
        setTimeout(() => {
          setBarrierOpen(false)
          setActionMsg('Barrière fermée automatiquement')
          setTimeout(() => setActionMsg(null), 3000)
        }, 5000)
      }
    } catch {
      setActionMsg('Erreur commande barrière')
    } finally {
      setBarrierLoading(false)
      if (!barrierOpen) setTimeout(() => setActionMsg(null), 6000)
    }
  }

  if (loading) return <LoadingSpinner fullPage text="Chargement Zone 3..." />

  return (
    <div className="page-enter">

      {/* Banner */}
      <Banner
        icon={<FontAwesomeIcon icon={faSquareParking} />}
        title="Zone 3 — Parking Universitaire"
        subtitle="30 places individuelles · Caméra OCR plaques · Barrière automatique · Temps réel"
        gradient="from-amber-500 via-orange-500 to-rose-500"
        stat={{ value: `${freeCount}/30`, label: 'Places disponibles' }}
        action={
          <button onClick={refresh} className="btn-ghost text-white border-white/30 hover:bg-white/10 text-sm py-2">
            <FontAwesomeIcon icon={faArrowsRotate} className="mr-2" />
            Actualiser
          </button>
        }
      />

      {/* Message action */}
      {actionMsg && (
        <div className={`
          px-4 py-3 rounded-xl border text-sm font-semibold flex items-center gap-2
          ${barrierOpen
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
            : 'bg-[#dbeafe] border-[#bfdbfe] text-[#1E40AF]'
          }
        `}>
          <FontAwesomeIcon icon={barrierOpen ? faLockOpen : faLock} />
          {actionMsg}
        </div>
      )}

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
      <div className="grid-4">
        <KpiCard
          accent="emerald"
          icon={<FontAwesomeIcon icon={faSquareParking} />}
          value={freeCount}
          label="Places Libres"
          footer={
            <span className="flex items-center gap-1.5">
              <FontAwesomeIcon icon={faCircleCheck} className="text-emerald-500" />
              {freeCount} / {TOTAL_SPOTS} disponibles
            </span>
          }
        />
        <KpiCard
          accent={occPct > 90 ? 'rose' : 'amber'}
          icon={<FontAwesomeIcon icon={faCar} />}
          value={occupiedCount}
          label="Places Occupées"
          footer={
            <span className="flex items-center gap-1.5">
              <FontAwesomeIcon icon={faCar} className="text-amber-400" />
              {occPct}% du parking
            </span>
          }
        />
        <KpiCard
          accent="sky"
          icon={<FontAwesomeIcon icon={faCameraRetro} />}
          value={cameraEvents.length || '—'}
          label="Détections Caméra"
          footer={
            <span className="flex items-center gap-1.5">
              <FontAwesomeIcon icon={faCameraRetro} className="text-sky-400" />
              OCR plaques · Temps réel
            </span>
          }
        />
        <KpiCard
          accent={barrierOpen ? 'emerald' : 'rose'}
          icon={<FontAwesomeIcon icon={barrierOpen ? faLockOpen : faLock} />}
          value={barrierOpen ? 'Ouverte' : 'Fermée'}
          label="État Barrière"
          footer={
            <span className="flex items-center gap-1.5">
              <FontAwesomeIcon icon={faRoad} className="text-gray-400" />
              Contrôle manuel disponible
            </span>
          }
        />
      </div>

      {/* Row : Grille parking + Contrôle */}
      <div className="grid-2">

        {/* Grille places */}
        <Card>
          <CardHeader
            title="Plan du Parking — 30 Places"
            icon={<FontAwesomeIcon icon={faSquareParking} className="text-amber-500 text-sm" />}
            iconBg="bg-amber-50"
            action={
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                  <span className="w-3 h-3 rounded-sm bg-emerald-400 inline-block" />
                  {freeCount} libres
                </span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-rose-600">
                  <span className="w-3 h-3 rounded-sm bg-rose-400 inline-block" />
                  {occupiedCount} occupées
                </span>
              </div>
            }
          />
          <CardBody>
            <div className="parking-grid">
              {Array.from({ length: TOTAL_SPOTS }, (_, i) => (
                <ParkingSpot
                  key={i + 1}
                  spotId={i + 1}
                  occupied={spotsOccupied[i]}
                />
              ))}
            </div>

            {/* Légende */}
            <div className="mt-4 flex items-center justify-center gap-6 pt-3 border-t border-[#F1F5F9]">
              <span className="flex items-center gap-2 text-xs font-semibold text-emerald-600">
                <span className="w-4 h-4 rounded-md bg-emerald-100 border-2 border-emerald-400 inline-block" />
                Place libre
              </span>
              <span className="flex items-center gap-2 text-xs font-semibold text-rose-600">
                <span className="w-4 h-4 rounded-md bg-rose-100 border-2 border-rose-400 inline-block" />
                Place occupée
              </span>
            </div>
          </CardBody>
        </Card>

        {/* Contrôle barrière + Caméra */}
        <div className="space-y-4">

          {/* Contrôle barrière */}
          <Card>
            <CardHeader
              title="Contrôle Barrière"
              icon={<FontAwesomeIcon icon={faRoad} className="text-[#1E40AF] text-sm" />}
              iconBg="bg-[#dbeafe]"
              action={
                <Badge variant={barrierOpen ? 'emerald' : 'rose'} dot={barrierOpen} pulse={barrierOpen}>
                  {barrierOpen ? 'Ouverte' : 'Fermée'}
                </Badge>
              }
            />
            <CardBody>
              {/* État visuel barrière */}
              <div className={`
                relative rounded-2xl p-6 mb-4 text-center
                border-2 transition-all duration-500
                ${barrierOpen
                  ? 'bg-emerald-50 border-emerald-300'
                  : 'bg-[#F8FAFC] border-[#E5E7EB]'
                }
              `}>
                <FontAwesomeIcon
                  icon={barrierOpen ? faLockOpen : faLock}
                  className={`
                    text-4xl mb-3 transition-all duration-300
                    ${barrierOpen ? 'text-emerald-500' : 'text-[#9CA3AF]'}
                  `}
                />
                <div className={`text-sm font-black ${barrierOpen ? 'text-emerald-600' : 'text-[#374151]'}`}>
                  Barrière {barrierOpen ? 'Ouverte' : 'Fermée'}
                </div>
                <div className="text-xs text-[#6B7280] mt-1">
                  {barrierOpen
                    ? 'Auto-fermeture dans 5 secondes'
                    : 'Appuyez pour ouvrir manuellement'
                  }
                </div>
              </div>

              {/* Bouton contrôle */}
              <button
                onClick={handleBarrier}
                disabled={barrierLoading}
                className={`
                  w-full py-3 rounded-xl font-bold text-sm
                  flex items-center justify-center gap-2
                  transition-all duration-150
                  ${barrierLoading ? 'opacity-60 cursor-not-allowed' : ''}
                  ${barrierOpen
                    ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-[0_4px_14px_rgba(220,38,38,0.3)]'
                    : 'btn-primary'
                  }
                `}
              >
                <FontAwesomeIcon
                  icon={barrierOpen ? faLock : faLockOpen}
                  className={barrierLoading ? 'animate-spin' : ''}
                />
                {barrierLoading
                  ? 'Commande en cours...'
                  : barrierOpen ? 'Fermer la barrière' : 'Ouvrir la barrière'
                }
              </button>
            </CardBody>
          </Card>

          {/* Flux caméra OCR */}
          <Card>
            <CardHeader
              title="Caméra OCR — Détections"
              icon={<FontAwesomeIcon icon={faCameraRetro} className="text-amber-500 text-sm" />}
              iconBg="bg-amber-50"
              action={<Badge variant="amber" dot pulse>Direct</Badge>}
            />
            <CardBody className="p-0">
              {cameraEvents.length === 0 ? (
                <div className="p-6 text-center">
                  <FontAwesomeIcon icon={faCameraRetro} className="text-[#9CA3AF] text-2xl mb-2" />
                  <p className="text-sm text-[#6B7280]">Aucune détection récente</p>
                </div>
              ) : (
                <div className="divide-y divide-[#F1F5F9]">
                  {cameraEvents.slice(0, 5).map((evt, i) => {
                    const meta = evt.metadata as Record<string, unknown>
                    return (
                      <div key={i} className="px-4">
                        <CameraRow
                          plate={String(meta?.plate ?? 'XXX-0000')}
                          direction={String(meta?.direction ?? 'entry') as 'entry' | 'exit'}
                          authorized={meta?.authorized !== false}
                          confidence={Number(meta?.confidence ?? 0.95)}
                          time={formatTime(evt.timestamp)}
                        />
                      </div>
                    )
                  })}
                </div>
              )}
            </CardBody>
          </Card>

        </div>
      </div>

      {/* Alertes zone 3 */}
      {critAlerts > 0 && (
        <Card>
          <CardHeader
            title="Alertes Zone 3"
            icon={<FontAwesomeIcon icon={faTriangleExclamation} className="text-rose-500 text-sm" />}
            iconBg="bg-rose-50"
            action={<Badge variant="rose">{critAlerts} alerte{critAlerts > 1 ? 's' : ''}</Badge>}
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

export default Zone3Page