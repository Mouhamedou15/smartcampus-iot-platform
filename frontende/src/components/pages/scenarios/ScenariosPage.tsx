'use client'

import { useScenario } from '@/lib/hooks/useScenario'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faClockRotateLeft,
  faSun,
  faCloudSun,
  faMoon,
  faUtensils,
  faBolt,
  faCircleCheck,
  faTriangleExclamation,
  faToggleOn,
  faToggleOff,
  faSliders,
  faChalkboardUser,
  faBookBookmark,
  faSquareParking,
  faArrowsRotate,
} from '@fortawesome/free-solid-svg-icons'
import { Banner }                     from '@/components/ui/Banner'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Badge }                      from '@/components/ui/Badge'
import { LoadingSpinner }             from '@/components/ui/LoadingSpinner'
import type { ScenarioKey }           from '@/types'
import { useState } from 'react'

// ── Config scénarios ──────────────────────────────────────────
const SCENARIOS: {
  key: ScenarioKey
  label: string
  hours: string
  icon: typeof faSun
  gradient: string
  zone1: number
  zone2: number
  zone3: number
  desc: string
}[] = [
  {
    key: 'morning',
    label: 'Matinée Cours',
    hours: '08h00 – 12h00',
    icon: faSun,
    gradient: 'from-amber-400 to-orange-500',
    zone1: 80,
    zone2: 35,
    zone3: 85,
    desc: 'Forte affluence en salles de cours · Parking presque plein',
  },
  {
    key: 'lunch',
    label: 'Pause Déjeuner',
    hours: '12h00 – 14h00',
    icon: faUtensils,
    gradient: 'from-violet-500 to-purple-600',
    zone1: 15,
    zone2: 85,
    zone3: 70,
    desc: 'Salles vides · Bibliothèque bondée · Rotation parking',
  },
  {
    key: 'afternoon',
    label: 'Après-midi',
    hours: '14h00 – 18h00',
    icon: faCloudSun,
    gradient: 'from-sky-400 to-cyan-500',
    zone1: 60,
    zone2: 60,
    zone3: 65,
    desc: 'Occupation moyenne sur l\'ensemble du campus',
  },
  {
    key: 'night',
    label: 'Soirée / Nuit',
    hours: '18h00 – 08h00',
    icon: faMoon,
    gradient: 'from-slate-600 to-slate-800',
    zone1: 5,
    zone2: 20,
    zone3: 15,
    desc: 'Campus en veille · Activité minimale',
  },
]

// ── Helpers ───────────────────────────────────────────────────
function OccBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="progress-bar">
      <div className={`progress-fill ${color}`} style={{ width: `${value}%` }} />
    </div>
  )
}

// ── Page principale ───────────────────────────────────────────
export function ScenariosPage() {
  const { currentScenario, mode, loading: hookLoading, error, setScenario, toggleMode, refresh } = useScenario()
  
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [msg, setMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  // Handler activation scénario
  async function handleSetScenario(key: ScenarioKey) {
    if (mode === 'auto') {
      showMsg('Passez en mode manuel pour changer de scénario', 'error')
      return
    }
    
    setActionLoading(key)
    try {
      await setScenario(key)
      showMsg(`Scénario "${SCENARIOS.find(s => s.key === key)?.label}" activé`, 'success')
    } catch {
      showMsg('Erreur lors de l\'activation du scénario', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  // Handler toggle mode
  async function handleToggleMode() {
    setActionLoading('mode')
    try {
      await toggleMode()
      const newMode = mode === 'auto' ? 'manuel' : 'automatique'
      showMsg(`Mode ${newMode} activé`, 'success')
    } catch {
      showMsg('Erreur lors du changement de mode', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  function showMsg(text: string, type: 'success' | 'error') {
    setMsg({ text, type })
    setTimeout(() => setMsg(null), 3500)
  }

  const current = SCENARIOS.find(s => s.key === currentScenario)!

  if (hookLoading && !current) return <LoadingSpinner fullPage text="Chargement scénarios..." />

  return (
    <div className="page-enter">

      {/* Banner */}
      <Banner
        icon={<FontAwesomeIcon icon={faClockRotateLeft} />}
        title="Moteur de Scénarios IoT"
        subtitle="4 scénarios temporels · Transitions automatiques · Contrôle MQTT simulation"
        gradient="from-slate-700 via-slate-800 to-slate-900"
        stat={{ value: mode === 'auto' ? 'AUTO' : 'MANUEL', label: 'Mode actuel' }}
        action={
          <button onClick={refresh} className="btn-ghost text-white border-white/30 hover:bg-white/10 text-sm py-2">
            <FontAwesomeIcon icon={faArrowsRotate} className="mr-2" />
            Actualiser
          </button>
        }
      />

      {/* Message */}
      {msg && (
        <div className={`
          px-4 py-3 rounded-xl border text-sm font-semibold flex items-center gap-2
          ${msg.type === 'success'
            ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
            : 'bg-rose-50 border-rose-200 text-rose-700'}
        `}>
          <FontAwesomeIcon icon={msg.type === 'success' ? faCircleCheck : faTriangleExclamation} />
          {msg.text}
        </div>
      )}

      {/* Erreur */}
      {error && (
        <div className="px-4 py-3 rounded-xl border bg-rose-50 border-rose-200 text-rose-700 text-sm font-semibold">
          <FontAwesomeIcon icon={faTriangleExclamation} className="mr-2" />
          {error}
        </div>
      )}

      {/* Mode Auto/Manuel */}
      <Card>
        <CardHeader
          title="Mode de Fonctionnement"
          icon={<FontAwesomeIcon icon={faSliders} className="text-[#1E40AF] text-sm" />}
          iconBg="bg-[#dbeafe]"
          action={
            <Badge variant={mode === 'auto' ? 'emerald' : 'amber'} dot={mode === 'auto'} pulse={mode === 'auto'}>
              {mode === 'auto' ? 'Automatique' : 'Manuel'}
            </Badge>
          }
        />
        <CardBody>
          <div className="flex items-center justify-between p-4 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC]">
            <div>
              <div className="text-sm font-bold text-[#0F172A]">
                {mode === 'auto' ? 'Mode Automatique actif' : 'Mode Manuel actif'}
              </div>
              <div className="text-xs text-[#6B7280] mt-0.5">
                {mode === 'auto'
                  ? 'Le moteur bascule automatiquement selon l\'heure système'
                  : 'Vous contrôlez manuellement le scénario actif'}
              </div>
            </div>
            <button
              onClick={handleToggleMode}
              disabled={actionLoading === 'mode'}
              className="flex items-center gap-2 px-4 py-2 rounded-xl border
                text-sm font-semibold transition-all duration-150
                bg-white border-[#E5E7EB] hover:border-[#1E40AF]/30 hover:bg-[#F8FAFC]
                disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {actionLoading === 'mode' ? (
                <>
                  <FontAwesomeIcon icon={faArrowsRotate} className="text-[#9CA3AF] text-lg animate-spin" />
                  Changement...
                </>
              ) : (
                <>
                  <FontAwesomeIcon
                    icon={mode === 'auto' ? faToggleOn : faToggleOff}
                    className={mode === 'auto' ? 'text-emerald-500 text-lg' : 'text-[#9CA3AF] text-lg'}
                  />
                  {mode === 'auto' ? 'Passer en manuel' : 'Passer en auto'}
                </>
              )}
            </button>
          </div>
        </CardBody>
      </Card>

      {/* Grille scénarios */}
      <div className="grid-2">
        {SCENARIOS.map(scenario => {
          const isActive = currentScenario === scenario.key
          const isLoading = actionLoading === scenario.key

          return (
            <div
              key={scenario.key}
              onClick={() => mode === 'manual' && handleSetScenario(scenario.key)}
              className={`
                relative rounded-2xl border-2 overflow-hidden
                transition-all duration-200
                ${mode === 'manual' && !isActive ? 'cursor-pointer hover:-translate-y-1' : 'cursor-default'}
                ${isActive
                  ? 'border-[#1E40AF] shadow-[0_4px_20px_rgba(30,64,175,0.2)]'
                  : 'border-[#E5E7EB] hover:border-[#1E40AF]/30'}
              `}
            >
              {/* Header gradient */}
              <div className={`bg-gradient-to-r ${scenario.gradient} p-5`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/20 border border-white/30
                      flex items-center justify-center text-white text-lg">
                      <FontAwesomeIcon icon={scenario.icon} />
                    </div>
                    <div>
                      <div className="text-white font-black text-base leading-tight">
                        {scenario.label}
                      </div>
                      <div className="text-white/70 text-xs font-mono mt-0.5">
                        {scenario.hours}
                      </div>
                    </div>
                  </div>
                  {isActive && (
                    <div className="flex items-center gap-1.5 bg-white/20 border border-white/30
                      px-2.5 py-1 rounded-full text-white text-xs font-bold">
                      <FontAwesomeIcon icon={faCircleCheck} />
                      Actif
                    </div>
                  )}
                </div>
                <p className="text-white/80 text-xs leading-relaxed">{scenario.desc}</p>
              </div>

              {/* Métriques zones */}
              <div className="bg-white p-4 space-y-3">
                {/* Zone 1 */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#374151]">
                      <FontAwesomeIcon icon={faChalkboardUser} className="text-sky-500 text-[11.5px]" />
                      Salles de Cours
                    </span>
                    <span className="text-xs font-bold text-sky-600">{scenario.zone1}%</span>
                  </div>
                  <OccBar value={scenario.zone1} color="bg-sky-500" />
                </div>

                {/* Zone 2 */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#374151]">
                      <FontAwesomeIcon icon={faBookBookmark} className="text-violet-500 text-[11.5px]" />
                      Bibliothèque
                    </span>
                    <span className="text-xs font-bold text-violet-600">{scenario.zone2}%</span>
                  </div>
                  <OccBar value={scenario.zone2} color="bg-violet-500" />
                </div>

                {/* Zone 3 */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#374151]">
                      <FontAwesomeIcon icon={faSquareParking} className="text-amber-500 text-[11.5px]" />
                      Parking
                    </span>
                    <span className="text-xs font-bold text-amber-600">{scenario.zone3}%</span>
                  </div>
                  <OccBar value={scenario.zone3} color="bg-amber-500" />
                </div>

                {/* Bouton activer si manuel et pas actif */}
                {mode === 'manual' && !isActive && (
                  <button
                    onClick={(e) => { e.stopPropagation(); handleSetScenario(scenario.key) }}
                    disabled={!!actionLoading}
                    className="btn-primary w-full py-2 text-xs mt-2"
                  >
                    <FontAwesomeIcon
                      icon={isLoading ? faArrowsRotate : faBolt}
                      className={isLoading ? 'animate-spin' : ''}
                    />
                    {isLoading ? 'Activation...' : 'Activer ce scénario'}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Info MQTT */}
      <Card>
        <CardHeader
          title="Contrôle MQTT — Simulation"
          icon={<FontAwesomeIcon icon={faBolt} className="text-amber-500 text-sm" />}
          iconBg="bg-amber-50"
        />
        <CardBody>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Topic contrôle',   value: 'campus/simulation/control' },
              { label: 'Topic statut',     value: 'campus/simulation/status' },
              { label: 'Broker MQTT',      value: 'localhost:1883' },
              { label: 'Scénario actuel',  value: currentScenario },
              { label: 'Mode',             value: mode },
            ].map(item => (
              <div key={item.label} className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB]">
                <div className="text-[11.5px] font-bold uppercase tracking-wider text-[#9CA3AF] mb-1">
                  {item.label}
                </div>
                <div className="code-tag text-xs">{item.value}</div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

export default ScenariosPage
