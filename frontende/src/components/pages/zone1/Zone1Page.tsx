'use client'

import { useState } from 'react'
import { useZone } from '@/lib/hooks/useZone'
import { actionsApi } from '@/lib/api/actions'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChalkboardUser,
  faUsers,
  faWind,
  faSun,
  faFan,
  faLightbulb,
  faTriangleExclamation,
  faCircleCheck,
  faCircleExclamation,
  faDoorOpen,
  faArrowsRotate,
  faLeaf,
  faBolt,
  faSliders,
} from '@fortawesome/free-solid-svg-icons'
import { Banner }             from '@/components/ui/Banner'
import { KpiCard }            from '@/components/ui/KpiCard'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Badge }              from '@/components/ui/Badge'
import { AlertItem }          from '@/components/ui/AlertItem'
import { LoadingSpinner }     from '@/components/ui/LoadingSpinner'

// ── Constantes ────────────────────────────────────────────────
const ROOMS      = ['A101', 'A102', 'A103', 'A104', 'A105']
const MAX_CAP    = 50
const CO2_WARN   = 1000
const CO2_CRIT   = 1500

// ── Helpers ───────────────────────────────────────────────────
function getCO2Status(val: number): 'normal' | 'warning' | 'critical' {
  if (val >= CO2_CRIT) return 'critical'
  if (val >= CO2_WARN) return 'warning'
  return 'normal'
}

function getCO2Color(val: number) {
  const s = getCO2Status(val)
  if (s === 'critical') return { text: 'text-rose-600',   bg: 'bg-rose-500' }
  if (s === 'warning')  return { text: 'text-amber-600',  bg: 'bg-amber-500' }
  return                       { text: 'text-emerald-600', bg: 'bg-emerald-500' }
}

function getOccColor(pct: number) {
  if (pct > 80) return { text: 'text-rose-600',   bg: 'bg-rose-500' }
  if (pct > 50) return { text: 'text-amber-600',  bg: 'bg-amber-500' }
  return               { text: 'text-emerald-600', bg: 'bg-emerald-500' }
}

// ── Composant Carte Salle ─────────────────────────────────────
function RoomCard({ roomId, occupation, co2, light, onVentilation, onLights, actionLoading }: {
  roomId: string; occupation: number; co2: number; light: number
  onVentilation: (roomId: string, action: 'start' | 'stop') => void
  onLights: (roomId: string, action: 'on' | 'off') => void
  actionLoading: string | null
}) {
  const [ventOn, setVentOn] = useState(false)
  const [lightOn, setLightOn] = useState(false)

  const occPct    = Math.round((occupation / MAX_CAP) * 100)
  const co2Status = getCO2Status(co2)
  const co2Col    = getCO2Color(co2)
  const occCol    = getOccColor(occPct)
  const isCrit    = co2Status === 'critical'
  const isWarn    = co2Status === 'warning'

  return (
    <div className={`
      bg-white rounded-2xl border overflow-hidden
      shadow-[0_2px_10px_rgba(0,0,0,0.05)]
      transition-all duration-200
      hover:shadow-[0_6px_20px_rgba(0,0,0,0.08)] hover:-translate-y-0.5
      ${isCrit ? 'border-rose-300' : isWarn ? 'border-amber-300' : 'border-[#E2E8F0]'}
    `}>

      {/* Header */}
      <div className={`
        px-5 py-4 flex items-center justify-between
        border-b
        ${isCrit ? 'bg-rose-50 border-rose-200' :
          isWarn ? 'bg-amber-50 border-amber-200' :
                   'bg-[#F8FAFC] border-[#E2E8F0]'}
      `}>
        <div className="flex items-center gap-3">
          <div className={`
            w-9 h-9 rounded-xl flex items-center justify-center text-sm flex-shrink-0
            ${isCrit ? 'bg-rose-100 text-rose-600' :
              isWarn ? 'bg-amber-100 text-amber-600' :
                       'bg-blue-100 text-blue-700'}
          `}>
            <FontAwesomeIcon icon={faDoorOpen} />
          </div>
          <div>
            <div className="text-[14px] font-black text-[#0F172A] leading-tight">Salle {roomId}</div>
            <div className="text-[12px] text-[#94A3B8] font-medium mt-0.5">Capacité · {MAX_CAP} pers.</div>
          </div>
        </div>
        {isCrit
          ? <Badge variant="rose" dot pulse>CO₂ Critique</Badge>
          : isWarn
          ? <Badge variant="amber" dot>CO₂ Élevé</Badge>
          : <Badge variant="emerald" dot>Normal</Badge>
        }
      </div>

      {/* Métriques */}
      <div className="px-5 py-5 space-y-4">

        {/* Occupation */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-[13px] font-semibold text-[#374151]">
              <FontAwesomeIcon icon={faUsers} className="text-indigo-500 w-3.5" />
              Occupation
            </span>
            <span className={`text-[12px] font-bold font-mono-val ${occCol.text}`}>
              {occupation} / {MAX_CAP} pers. ({occPct}%)
            </span>
          </div>
          <div className="progress-bar">
            <div className={`progress-fill ${occCol.bg}`} style={{ width: `${occPct}%` }} />
          </div>
        </div>

        {/* CO2 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-[13px] font-semibold text-[#374151]">
              <FontAwesomeIcon icon={faWind} className="text-sky-500 w-3.5" />
              CO₂
            </span>
            <span className={`text-[12px] font-bold font-mono-val ${co2Col.text}`}>
              {co2 || '—'} ppm
            </span>
          </div>
          <div className="progress-bar">
            <div className={`progress-fill ${co2Col.bg}`} style={{ width: `${Math.min(100,(co2/2000)*100)}%` }} />
          </div>
        </div>

        {/* Luminosité */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-[13px] font-semibold text-[#374151]">
              <FontAwesomeIcon icon={faSun} className="text-amber-500 w-3.5" />
              Luminosité
            </span>
            <span className="text-[12px] font-bold font-mono-val text-amber-600">
              {light || '—'} lux
            </span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill bg-amber-400" style={{ width: `${Math.min(100,(light/1000)*100)}%` }} />
          </div>
        </div>

      </div>

      {/* Actionneurs */}
      <div className="px-5 pb-5 pt-1">
        <div className="rounded-xl border border-[#E2E8F0] overflow-hidden">
          <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-[#E2E8F0]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8] flex items-center gap-2">
              <FontAwesomeIcon icon={faSliders} />
              Contrôle Actionneurs
            </span>
          </div>

          {/* Ventilation */}
          <div className={`
            flex items-center justify-between px-4 py-3.5
            border-b border-[#F1F5F9] transition-all duration-150
            ${ventOn ? 'bg-sky-50' : 'bg-white'}
          `}>
            <div className="flex items-center gap-3">
              <FontAwesomeIcon
                icon={faFan}
                className={`text-base ${ventOn ? 'text-sky-500' : 'text-[#CBD5E1]'}`}
                style={ventOn ? { animation: 'spin 2s linear infinite' } : {}}
              />
              <div>
                <div className="text-[13px] font-semibold text-[#374151]">Ventilation</div>
                <div className={`text-[11.5px] ${ventOn ? 'text-sky-600' : 'text-[#94A3B8]'}`}>
                  {ventOn ? 'Active — 80%' : 'Arrêtée'}
                </div>
              </div>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" checked={ventOn}
                onChange={() => { const n = !ventOn; setVentOn(n); onVentilation(roomId, n ? 'start' : 'stop') }}
                disabled={actionLoading === roomId} />
              <span className="toggle-slider" />
            </label>
          </div>

          {/* Lumières */}
          <div className={`
            flex items-center justify-between px-4 py-3.5
            transition-all duration-150
            ${lightOn ? 'bg-amber-50' : 'bg-white'}
          `}>
            <div className="flex items-center gap-3">
              <FontAwesomeIcon
                icon={faLightbulb}
                className={`text-base ${lightOn ? 'text-amber-500' : 'text-[#CBD5E1]'}`}
              />
              <div>
                <div className="text-[13px] font-semibold text-[#374151]">Lumières</div>
                <div className={`text-[11.5px] ${lightOn ? 'text-amber-600' : 'text-[#94A3B8]'}`}>
                  {lightOn ? 'Allumées — 80%' : 'Éteintes'}
                </div>
              </div>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" checked={lightOn}
                onChange={() => { const n = !lightOn; setLightOn(n); onLights(roomId, n ? 'on' : 'off') }}
                disabled={actionLoading === roomId} />
              <span className="toggle-slider" />
            </label>
          </div>
        </div>
      </div>

    </div>
  )
}

// ── Page principale ───────────────────────────────────────────
export function Zone1Page() {
  const { zoneState, events, loading, error, refresh } = useZone('zone1')
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [actionMsg, setActionMsg]         = useState<string | null>(null)

  // Récupérer valeurs capteurs par salle
  function getSensorValue(roomId: string, type: string): number {
    const sensor = zoneState?.sensors?.find(
      s => s.deviceId.includes(roomId) && s.sensorType === type
    )
    return sensor?.value ?? 0
  }

  // Handler ventilation
  async function handleVentilation(roomId: string, action: 'start' | 'stop') {
    setActionLoading(roomId)
    setActionMsg(null)
    try {
      if (action === 'start') {
        await actionsApi.activateVentilation(roomId, 10)
        setActionMsg(`Ventilation démarrée — Salle ${roomId}`)
      } else {
        await actionsApi.execute({
          deviceId: `VENTILATION_${roomId}`,
          action: 'stop',
          requestedBy: 'admin',
        })
        setActionMsg(`Ventilation arrêtée — Salle ${roomId}`)
      }
    } catch {
      setActionMsg(`Erreur action ventilation — Salle ${roomId}`)
    } finally {
      setActionLoading(null)
      setTimeout(() => setActionMsg(null), 3000)
    }
  }

  // Handler lumières
  async function handleLights(roomId: string, action: 'on' | 'off') {
    setActionLoading(roomId)
    try {
      await actionsApi.controlLights(roomId, action, 80)
      setActionMsg(`Lumières ${action === 'on' ? 'allumées' : 'éteintes'} — Salle ${roomId}`)
    } catch {
      setActionMsg(`Erreur action lumières — Salle ${roomId}`)
    } finally {
      setActionLoading(null)
      setTimeout(() => setActionMsg(null), 3000)
    }
  }

  // KPIs globaux
  const totalOcc = ROOMS.reduce((a, r) => a + getSensorValue(r, 'occupation'), 0)
  const avgCO2   = ROOMS.length
    ? Math.round(ROOMS.reduce((a, r) => a + getSensorValue(r, 'co2'), 0) / ROOMS.length)
    : 0
  const critAlerts = events?.filter(e =>
    e.severity === 'critical' && !e.processed
  ).length ?? 0

  if (loading) return <LoadingSpinner fullPage text="Chargement Zone 1..." />

  return (
    <div className="page-enter">

      {/* Banner */}
      <Banner
        icon={<FontAwesomeIcon icon={faChalkboardUser} />}
        title="Zone 1 — Salles de Cours"
        subtitle="5 salles · 25 dispositifs · CO₂ · Occupation · Lumière · Ventilation · Éclairage"
        gradient="from-sky-500 via-blue-600 to-indigo-600"
        stat={{ value: `${totalOcc}/250`, label: 'Personnes présentes' }}
        action={
          <button onClick={refresh} className="btn-ghost text-white border-white/30 hover:bg-white/10 text-sm py-2">
            <FontAwesomeIcon icon={faArrowsRotate} className="mr-2" />
            Actualiser
          </button>
        }
      />

      {/* Message action */}
      {actionMsg && (
        <div className="px-4 py-3 rounded-xl bg-[#dbeafe] border border-[#bfdbfe] text-sm font-semibold text-[#1E40AF] flex items-center gap-2">
          <FontAwesomeIcon icon={faBolt} />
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
      <div className="grid-3">
        <KpiCard
          accent="indigo"
          icon={<FontAwesomeIcon icon={faUsers} />}
          value={totalOcc}
          label="Présents (5 salles)"
          footer={
            <span className="flex items-center gap-1.5">
              <FontAwesomeIcon icon={faChalkboardUser} className="text-indigo-400" />
              Sur 250 places totales
            </span>
          }
        />
        <KpiCard
          accent="sky"
          icon={<FontAwesomeIcon icon={faWind} />}
          value={avgCO2 || '—'}
          label="CO₂ Moyen Zone 1 (ppm)"
          footer={
            <span className="flex items-center gap-1.5">
              <FontAwesomeIcon icon={faLeaf} className="text-emerald-500" />
              {avgCO2 < CO2_WARN ? 'Qualité excellente' :
               avgCO2 < CO2_CRIT ? 'Qualité acceptable' : 'Attention requise'}
            </span>
          }
        />
        <KpiCard
          accent={critAlerts > 0 ? 'rose' : 'emerald'}
          icon={<FontAwesomeIcon icon={critAlerts > 0 ? faCircleExclamation : faCircleCheck} />}
          value={critAlerts}
          label="Alertes Actives"
          footer={
            <span className="flex items-center gap-1.5">
              {critAlerts > 0
                ? <><FontAwesomeIcon icon={faTriangleExclamation} className="text-rose-500" /> CO₂ critique</>
                : <><FontAwesomeIcon icon={faCircleCheck} className="text-emerald-500" /> Tout normal</>
              }
            </span>
          }
        />
      </div>

      {/* Grille des 5 salles */}
      <div>
        <h3 className="text-sm font-bold text-[#374151] mb-3 flex items-center gap-2">
          <FontAwesomeIcon icon={faDoorOpen} className="text-[#1E40AF]" />
          État Temps Réel des 5 Salles
          <Badge variant="emerald" dot pulse>Live · 10s</Badge>
        </h3>
        <div className="grid-3">
          {ROOMS.map(roomId => (
            <RoomCard
              key={roomId}
              roomId={roomId}
              occupation={getSensorValue(roomId, 'occupation')}
              co2={getSensorValue(roomId, 'co2')}
              light={getSensorValue(roomId, 'light')}
              onVentilation={handleVentilation}
              onLights={handleLights}
              actionLoading={actionLoading}
            />
          ))}
        </div>
      </div>

      {/* Événements zone 1 */}
      {events && events.length > 0 && (
        <Card>
          <CardHeader
            title="Événements Récents — Zone 1"
            icon={<FontAwesomeIcon icon={faTriangleExclamation} className="text-amber-500 text-sm" />}
            iconBg="bg-amber-50"
            action={<Badge variant="amber">{events.length} événements</Badge>}
          />
          <CardBody className="space-y-2">
            {events.slice(0, 5).map((evt, i) => (
              <AlertItem
                key={i}
                severity={evt.severity as 'critical' | 'warning' | 'info'}
                icon={<FontAwesomeIcon icon={
                  evt.severity === 'critical' ? faCircleExclamation : faCircleCheck
                } />}
                title={evt.description || evt.eventType}
                description={`${evt.location} · ${evt.zone}`}
                time={new Date(evt.timestamp).toLocaleTimeString('fr-FR')}
              />
            ))}
          </CardBody>
        </Card>
      )}

    </div>
  )
}

export default Zone1Page