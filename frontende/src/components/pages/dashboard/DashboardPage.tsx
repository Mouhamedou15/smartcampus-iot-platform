'use client'

import { useMemo, memo } from 'react'
import { useDashboard } from '@/lib/hooks/useDashboard'
import { useScenario } from '@/lib/hooks/useScenario'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faWind,
  faUsers,
  faSquareParking,
  faBookOpenReader,
  faMicrochip,
  faPlugCircleCheck,
  faBell,
  faTriangleExclamation,
  faMap,
  faChalkboardUser,
  faBookBookmark,
  faCarSide,
  faLeaf,
  faMoon,
  faSun,
  faCloudSun,
  faUtensils,
  faCircleExclamation,
  faCircleCheck,
  faClockRotateLeft,
} from '@fortawesome/free-solid-svg-icons'
import { KpiCard }            from '@/components/ui/KpiCard'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Badge }              from '@/components/ui/Badge'
import { AlertItem }          from '@/components/ui/AlertItem'
import { LoadingSpinner }     from '@/components/ui/LoadingSpinner'
import { Banner }             from '@/components/ui/Banner'
import type { ScenarioKey }   from '@/types'

// ── Configuration des scénarios ──────────────────────────────

const SCENARIO_CONFIG: Record<ScenarioKey, {
  label: string
  sub: string
  gradient: string
  icon: typeof faSun
}> = {
  morning: {
    label: 'Matinée — Cours',
    sub: 'Forte occupation salles · Parking presque plein · Prochain : Pause déjeuner à 12h00',
    gradient: 'from-amber-500 via-orange-500 to-rose-500',
    icon: faSun,
  },
  lunch: {
    label: 'Pause Déjeuner',
    sub: 'Salles vides · Bibliothèque bondée · Prochain : Après-midi à 14h00',
    gradient: 'from-violet-600 via-purple-600 to-indigo-600',
    icon: faUtensils,
  },
  afternoon: {
    label: 'Après-midi',
    sub: 'Occupation moyenne partout · Prochain : Soirée/Nuit à 18h00',
    gradient: 'from-sky-500 via-cyan-500 to-teal-600',
    icon: faCloudSun,
  },
  night: {
    label: 'Soirée / Nuit',
    sub: 'Campus en veille · Activité minimale · Prochain : Cours à 08h00',
    gradient: 'from-slate-700 via-slate-800 to-slate-900',
    icon: faMoon,
  },
}

// ── Helpers ──────────────────────────────────────────────────

function formatTime(dateStr: string) {
  try {
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000)
    if (diff < 1)  return 'À l\'instant'
    if (diff < 60) return `${diff} min`
    return `${Math.floor(diff / 60)}h`
  } catch { return '—' }
}

function getSeverity(eventType: string): 'critical' | 'warning' | 'info' {
  if (eventType?.includes('co2') || eventType?.includes('critical')) return 'critical'
  if (eventType?.includes('noise') || eventType?.includes('full'))   return 'warning'
  return 'info'
}

// ── Zone Progress Bar (mémoïsé) ────────────────────────────────
const ZoneBar = memo(function ZoneBar({
  icon, label, current, total, unit, color, onClick,
}: {
  icon: typeof faUsers
  label: string
  current: number
  total: number
  unit: string
  color: string
  onClick?: () => void
}) {
  const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0
  const bgMap: Record<string, string> = {
    'text-sky-500':    'bg-sky-500',
    'text-violet-500': 'bg-violet-500',
    'text-amber-500':  'bg-amber-500',
  }

  return (
    <div
      onClick={onClick}
      className={`
        px-6 py-5 rounded-xl border border-[#E5E7EB]
        bg-white hover:bg-[#F8FAFC]
        transition-all duration-150
        ${onClick ? 'cursor-pointer hover:border-[#1E40AF]/30 hover:shadow-sm' : ''}
      `}
    >
      <div className="flex items-center justify-between mb-3.5">
        <span className="flex items-center gap-2.5 text-[15px] font-semibold text-[#374151]">
          <FontAwesomeIcon icon={icon} className={`text-sm ${color}`} />
          {label}
        </span>
        <div className="flex items-center gap-2.5">
          <span className="text-[13px] font-bold text-[#374151]">
            {current} / {total}
            <span className="text-[#9CA3AF] font-normal ml-1">{unit}</span>
          </span>
          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
            pct > 80 ? 'bg-rose-100 text-rose-600' :
            pct > 50 ? 'bg-amber-100 text-amber-600' :
                       'bg-emerald-100 text-emerald-600'
          }`}>
            {pct}%
          </span>
        </div>
      </div>
      <div className="progress-bar">
        <div
          className={`progress-fill ${bgMap[color] ?? 'bg-indigo-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
})

// ── Stat Row (santé système, mémoïsé) ──────────────────────────
const StatRow = memo(function StatRow({
  icon, label, value, color,
}: {
  icon: typeof faMicrochip
  label: string
  value: string | number
  color: string
}) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-[#F1F5F9] last:border-0">
      <span className="flex items-center gap-3.5 text-[14px] text-[#374151]">
        <span className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm ${color}`}>
          <FontAwesomeIcon icon={icon} />
        </span>
        {label}
      </span>
      <span className="text-[14px] font-bold text-[#0F172A]">{value}</span>
    </div>
  )
})

// ── Page ─────────────────────────────────────────────────────
export function DashboardPage() {
  // Hook pour les données IoT
  const {
    zone1, zone2, zone3,
    devicesStats,
    activeAlerts,
    recentEvents,
    health,
    loading,
    error,
    lastUpdate,
  } = useDashboard(10000)

  // Hook pour le scénario actuel (polling 10s pour limiter les requêtes)
  const { currentScenario, mode } = useScenario(10000)
  
  // Récupérer la config du scénario actuel
  const scenario = SCENARIO_CONFIG[currentScenario] || SCENARIO_CONFIG.afternoon

  // KPI calculations (useMemo pour éviter recalcul à chaque render)
  const {
    avgCO2,
    totalOcc,
    libOcc,
    libFree,
    parkOcc,
    parkFree,
    onlineDevices,
    totalDevices,
    alertsCount,
  } = useMemo(() => {
    const z1 = zone1?.sensors ?? []
    const z2 = zone2?.sensors ?? []
    const z3 = zone3?.sensors ?? []
    const co2Sensors = z1.filter(s => s.sensorType === 'co2')
    const avgCO2 = co2Sensors.length
      ? Math.round(co2Sensors.reduce((a, s) => a + s.value, 0) / co2Sensors.length)
      : 0
    const totalOcc = z1
      .filter(s => s.sensorType === 'occupation')
      .reduce((a, s) => a + s.value, 0)
    const libOcc = z2.find(s => s.sensorType === 'occupation')?.value ?? 0
    const parkOcc = z3.filter(s => s.sensorType === 'presence' && s.value === 1).length
    return {
      avgCO2,
      totalOcc,
      libOcc,
      libFree: 60 - libOcc,
      parkOcc,
      parkFree: 30 - parkOcc,
      onlineDevices: devicesStats?.onlineDevices ?? 0,
      totalDevices: devicesStats?.totalDevices ?? 60,
      alertsCount: activeAlerts?.length ?? 0,
    }
  }, [zone1, zone2, zone3, devicesStats, activeAlerts])

  if (loading) return <LoadingSpinner fullPage text="Chargement du dashboard..." />

  return (
    <div className="page-enter">

      {/* ── Banner scénario avec indicateur mode ── */}
      <Banner
        icon={<FontAwesomeIcon icon={scenario.icon} />}
        title={`Scénario Actuel — ${scenario.label}`}
        subtitle={`${scenario.sub}${mode === 'manual' ? ' · ⚙️ Mode Manuel' : ' · 🤖 Mode Auto'}`}
        gradient={scenario.gradient}
        stat={lastUpdate ? {
          value: lastUpdate.toLocaleTimeString('fr-FR', {
            hour: '2-digit', minute: '2-digit', second: '2-digit'
          }),
          label: 'Dernière mise à jour',
        } : undefined}
      />

      {/* ── Erreur backend ── */}
      {error && (
        <AlertItem
          severity="warning"
          icon={<FontAwesomeIcon icon={faTriangleExclamation} />}
          title="Backend non accessible"
          description="Vérifiez que Spring Boot est démarré sur le port 8080"
        />
      )}

      {/* ── KPIs ── */}
      <div className="grid-4">
        <KpiCard
          accent="sky"
          icon={<FontAwesomeIcon icon={faWind} />}
          value={avgCO2 || '—'}
          label="CO₂ Moyen Campus (ppm)"
          footer={
            <span className="flex items-center gap-1.5">
              <FontAwesomeIcon icon={faLeaf} className="text-emerald-500" />
              {avgCO2 < 1000 ? 'Qualité excellente' :
               avgCO2 < 1500 ? 'Qualité acceptable' : 'Attention requise'}
            </span>
          }
          loading={loading}
        />
        <KpiCard
          accent="indigo"
          icon={<FontAwesomeIcon icon={faUsers} />}
          value={totalOcc || '—'}
          label="Personnes sur campus"
          footer={
            <span className="flex items-center gap-1.5">
              <FontAwesomeIcon icon={faChalkboardUser} className="text-indigo-400" />
              Zone 1 — 5 salles de cours
            </span>
          }
          loading={loading}
        />
        <KpiCard
          accent="amber"
          icon={<FontAwesomeIcon icon={faSquareParking} />}
          value={parkFree}
          label="Places parking libres"
          footer={
            <span className="flex items-center gap-1.5">
              <FontAwesomeIcon icon={faCircleCheck} className="text-emerald-500" />
              {parkFree} / 30 disponibles
            </span>
          }
          loading={loading}
        />
        <KpiCard
          accent="violet"
          icon={<FontAwesomeIcon icon={faBookOpenReader} />}
          value={libFree}
          label="Places bibliothèque libres"
          footer={
            <span className="flex items-center gap-1.5">
              <FontAwesomeIcon icon={faCircleCheck} className="text-emerald-500" />
              {libFree} / 60 disponibles
            </span>
          }
          loading={loading}
        />
      </div>

      {/* ── Row 2 : Zones + Santé système ── */}
      <div className="grid-2">

        {/* Statut zones */}
        <Card>
          <CardHeader
            title="Statut des Zones"
            icon={<FontAwesomeIcon icon={faMap} className="text-[#1E40AF] text-sm" />}
            iconBg="bg-[#dbeafe]"
            action={
              <Badge variant="emerald" dot pulse>
                3 actives
              </Badge>
            }
          />
          <CardBody className="space-y-3">
            <ZoneBar
              icon={faChalkboardUser}
              label="Zone 1 · Salles de Cours"
              current={totalOcc}
              total={250}
              unit="personnes"
              color="text-sky-500"
            />
            <ZoneBar
              icon={faBookBookmark}
              label="Zone 2 · Bibliothèque"
              current={libOcc}
              total={60}
              unit="places"
              color="text-violet-500"
            />
            <ZoneBar
              icon={faCarSide}
              label="Zone 3 · Parking"
              current={parkOcc}
              total={30}
              unit="véhicules"
              color="text-amber-500"
            />
            <div className="divider" />
            <ZoneBar
              icon={faPlugCircleCheck}
              label="Devices IoT en ligne"
              current={onlineDevices}
              total={totalDevices}
              unit="devices"
              color="text-sky-500"
            />
          </CardBody>
        </Card>

        {/* Santé système */}
        <Card>
          <CardHeader
            title="Santé du Système"
            icon={<FontAwesomeIcon icon={faMicrochip} className="text-[#0F766E] text-sm" />}
            iconBg="bg-[#ccfbf1]"
            action={
              <Badge variant={alertsCount > 0 ? 'rose' : 'emerald'}>
                {alertsCount > 0 ? `${alertsCount} alertes` : 'Système OK'}
              </Badge>
            }
          />
          <CardBody className="p-0">
            <div className="px-5 py-1">
              <StatRow
                icon={faMicrochip}
                label="Total dispositifs IoT"
                value={totalDevices}
                color="bg-[#dbeafe] text-[#1E40AF]"
              />
              <StatRow
                icon={faPlugCircleCheck}
                label="Dispositifs en ligne"
                value={`${onlineDevices} / ${totalDevices}`}
                color="bg-[#d1fae5] text-[#059669]"
              />
              <StatRow
                icon={faBell}
                label="Alertes actives"
                value={alertsCount}
                color={alertsCount > 0
                  ? "bg-[#fee2e2] text-[#DC2626]"
                  : "bg-[#d1fae5] text-[#059669]"
                }
              />
              <StatRow
                icon={faClockRotateLeft}
                label="Événements non traités"
                value={health?.unprocessedEvents ?? 0}
                color="bg-[#fef3c7] text-[#D97706]"
              />
              <StatRow
                icon={faCircleCheck}
                label="Souscriptions actives"
                value="—"
                color="bg-[#ede9fe] text-[#7C3AED]"
              />
            </div>
          </CardBody>
        </Card>
      </div>

      {/* ── Row 3 : Alertes + Événements récents ── */}
      <div className="grid-2">

        {/* Alertes actives */}
        <Card>
          <CardHeader
            title="Alertes Actives"
            icon={<FontAwesomeIcon icon={faBell} className="text-[#DC2626] text-sm" />}
            iconBg="bg-[#fee2e2]"
            action={
              alertsCount > 0
                ? <Badge variant="rose">{alertsCount} non traitées</Badge>
                : <Badge variant="emerald">Aucune alerte</Badge>
            }
          />
          <CardBody className="space-y-2">
            {activeAlerts.length === 0 ? (
              <div className="text-center py-8">
                <FontAwesomeIcon
                  icon={faCircleCheck}
                  className="text-emerald-400 text-3xl mb-3"
                />
                <p className="text-[15px] text-[#6B7280]">Aucune alerte active</p>
              </div>
            ) : (
              activeAlerts.slice(0, 4).map((alert) => (
                <AlertItem
                  key={alert.id ?? alert.deviceId}
                  severity={alert.status === 'critical' ? 'critical' : 'warning'}
                  icon={<FontAwesomeIcon icon={faTriangleExclamation} />}
                  title={`${alert.status === 'critical' ? 'Critique' : 'Avertissement'} — ${alert.deviceId}`}
                  description={`${alert.value} ${alert.unit} · ${alert.location}`}
                  time={formatTime(alert.timestamp)}
                />
              ))
            )}
          </CardBody>
        </Card>

        {/* Événements récents */}
        <Card>
          <CardHeader
            title="Événements Récents"
            icon={<FontAwesomeIcon icon={faClockRotateLeft} className="text-[#D97706] text-sm" />}
            iconBg="bg-[#fef3c7]"
            action={
              <Badge variant="amber" dot>
                {recentEvents.length} événements
              </Badge>
            }
          />
          <CardBody className="space-y-2">
            {recentEvents.length === 0 ? (
              <div className="text-center py-8">
                <FontAwesomeIcon
                  icon={faCircleCheck}
                  className="text-emerald-400 text-3xl mb-3"
                />
                <p className="text-[15px] text-[#6B7280]">Aucun événement récent</p>
              </div>
            ) : (
              recentEvents.slice(0, 5).map((evt) => (
                <AlertItem
                  key={evt.id}
                  severity={getSeverity(evt.eventType)}
                  icon={<FontAwesomeIcon
                    icon={evt.severity === 'critical' ? faCircleExclamation : faCircleCheck}
                  />}
                  title={evt.description || evt.eventType}
                  description={`Zone ${evt.zone} · ${evt.location}`}
                  time={formatTime(evt.timestamp)}
                />
              ))
            )}
          </CardBody>
        </Card>
      </div>

    </div>
  )
}

export default DashboardPage
