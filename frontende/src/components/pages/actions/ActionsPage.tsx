'use client'

import { useState } from 'react'
import { actionsApi } from '@/lib/api/actions'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faSliders,
  faFan,
  faLightbulb,
  faRoad,
  faLockOpen,
  faLock,
  faCircleCheck,
  faTriangleExclamation,
  faBolt,
  faChalkboardUser,
  faBookBookmark,
  faSquareParking,
  faPlay,
  faStop,
  faSun,
  faMoon,
  faClockRotateLeft,
} from '@fortawesome/free-solid-svg-icons'
import { Banner }                     from '@/components/ui/Banner'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Badge }                      from '@/components/ui/Badge'
import { LoadingSpinner }             from '@/components/ui/LoadingSpinner'

// ── Types ─────────────────────────────────────────────────────
interface ActionLog {
  id:        string
  time:      string
  action:    string
  target:    string
  status:    'success' | 'error' | 'pending'
  message:   string
}

// ── Composant ActionCard ──────────────────────────────────────
function ActionCard({
  icon, title, subtitle, iconBg, children,
}: {
  icon: typeof faFan
  title: string
  subtitle: string
  iconBg: string
  children: React.ReactNode
}) {
  return (
    <Card>
      <CardHeader
        title={title}
        icon={<FontAwesomeIcon icon={icon} className="text-sm" />}
        iconBg={iconBg}
        action={<span className="text-xs text-[#9CA3AF]">{subtitle}</span>}
      />
      <CardBody className="space-y-3">
        {children}
      </CardBody>
    </Card>
  )
}

// ── Composant bouton action ───────────────────────────────────
function ActionBtn({
  icon, label, color, onClick, loading, disabled,
}: {
  icon: typeof faPlay
  label: string
  color: 'primary' | 'emerald' | 'rose' | 'amber'
  onClick: () => void
  loading?: boolean
  disabled?: boolean
}) {
  const colorMap = {
    primary: 'btn-primary',
    emerald: 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-[0_2px_8px_rgba(5,150,105,0.3)]',
    rose:    'bg-rose-500 hover:bg-rose-600 text-white shadow-[0_2px_8px_rgba(220,38,38,0.3)]',
    amber:   'bg-amber-500 hover:bg-amber-600 text-white shadow-[0_2px_8px_rgba(217,119,6,0.3)]',
  }

  return (
    <button
      onClick={onClick}
      disabled={loading || disabled}
      className={`
        flex items-center justify-center gap-2
        px-4 py-2.5 rounded-xl text-sm font-semibold
        transition-all duration-150
        ${colorMap[color]}
        ${(loading || disabled) ? 'opacity-60 cursor-not-allowed' : 'hover:-translate-y-0.5'}
      `}
    >
      <FontAwesomeIcon
        icon={icon}
        className={loading ? 'animate-spin' : ''}
      />
      {label}
    </button>
  )
}

// ── Composant ligne historique ────────────────────────────────
function LogRow({ log }: { log: ActionLog }) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-[#F1F5F9] last:border-0">
      <div className={`
        w-8 h-8 rounded-lg flex items-center justify-center text-xs flex-shrink-0
        ${log.status === 'success' ? 'bg-emerald-50 text-emerald-600' :
          log.status === 'error'   ? 'bg-rose-50 text-rose-600' :
                                     'bg-amber-50 text-amber-600'}
      `}>
        <FontAwesomeIcon icon={
          log.status === 'success' ? faCircleCheck :
          log.status === 'error'   ? faTriangleExclamation : faBolt
        } />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-xs font-semibold text-[#374151] truncate">{log.action}</div>
        <div className="text-xs text-[#9CA3AF] truncate">{log.message}</div>
      </div>
      <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
        <span className="text-[11.5px] text-[#6B7280] font-mono">{log.time}</span>
        <span className="code-tag text-[11.5px]">{log.target}</span>
      </div>
    </div>
  )
}

// ── Page principale ───────────────────────────────────────────
export function ActionsPage() {
  const [loading, setLoading]   = useState<string | null>(null)
  const [logs,    setLogs]      = useState<ActionLog[]>([])
  const [barrierOpen, setBarrierOpen] = useState(false)

  // Salle sélectionnée pour ventilation / lumières
  const [selectedRoom,  setSelectedRoom]  = useState('A101')
  const [lightIntensity, setLightIntensity] = useState(80)

  const ROOMS = ['A101', 'A102', 'A103', 'A104', 'A105']

  function addLog(action: string, target: string, status: 'success' | 'error', message: string) {
    const log: ActionLog = {
      id:      Date.now().toString(),
      time:    new Date().toLocaleTimeString('fr-FR'),
      action, target, status, message,
    }
    setLogs(prev => [log, ...prev].slice(0, 20))
  }

  // ── Handlers ──
  async function handleVentilation(action: 'start' | 'stop') {
    const key = `vent-${action}`
    setLoading(key)
    try {
      if (action === 'start') {
        await actionsApi.activateVentilation(selectedRoom, 10)
      } else {
        await actionsApi.execute({
          deviceId:    `VENTILATION_${selectedRoom}`,
          action:      'stop',
          requestedBy: 'admin',
        })
      }
      addLog(
        `Ventilation ${action === 'start' ? 'démarrée' : 'arrêtée'}`,
        `Salle ${selectedRoom}`,
        'success',
        action === 'start'
          ? `Ventilation activée 10 min · Salle ${selectedRoom}`
          : `Ventilation arrêtée · Salle ${selectedRoom}`,
      )
    } catch {
      addLog('Ventilation', `Salle ${selectedRoom}`, 'error', 'Erreur de commande')
    } finally { setLoading(null) }
  }

  async function handleLights(action: 'on' | 'off') {
    const key = `lights-${action}`
    setLoading(key)
    try {
      await actionsApi.controlLights(selectedRoom, action, lightIntensity)
      addLog(
        `Lumières ${action === 'on' ? 'allumées' : 'éteintes'}`,
        `Salle ${selectedRoom}`,
        'success',
        `Intensité ${lightIntensity}% · Salle ${selectedRoom}`,
      )
    } catch {
      addLog('Lumières', `Salle ${selectedRoom}`, 'error', 'Erreur de commande')
    } finally { setLoading(null) }
  }

  async function handleBarrier(action: 'open' | 'close') {
    setLoading(`barrier-${action}`)
    try {
      if (action === 'open') {
        await actionsApi.openBarrier()
        setBarrierOpen(true)
        addLog('Barrière ouverte', 'Parking', 'success', 'Auto-fermeture dans 5s')
        setTimeout(() => {
          setBarrierOpen(false)
          addLog('Barrière fermée', 'Parking', 'success', 'Fermeture automatique')
        }, 5000)
      } else {
        await actionsApi.closeBarrier()
        setBarrierOpen(false)
        addLog('Barrière fermée', 'Parking', 'success', 'Fermeture manuelle')
      }
    } catch {
      addLog('Barrière', 'Parking', 'error', 'Erreur de commande')
    } finally { setLoading(null) }
  }

  async function handleAllLights(action: 'on' | 'off') {
    setLoading(`all-lights-${action}`)
    try {
      await Promise.all(
        ROOMS.map(r => actionsApi.controlLights(r, action, lightIntensity))
      )
      addLog(
        `Toutes lumières ${action === 'on' ? 'allumées' : 'éteintes'}`,
        'Zone 1 — 5 salles',
        'success',
        `Action groupée · ${ROOMS.length} salles · Intensité ${lightIntensity}%`,
      )
    } catch {
      addLog('Lumières globales', 'Zone 1', 'error', 'Erreur action groupée')
    } finally { setLoading(null) }
  }

  return (
    <div className="page-enter">

      {/* Banner */}
      <Banner
        icon={<FontAwesomeIcon icon={faSliders} />}
        title="Actions & Contrôle Actionneurs"
        subtitle="Commandes MQTT temps réel · Ventilation · Lumières · Barrière parking"
        gradient="from-[#0F766E] via-[#0891b2] to-[#1E40AF]"
        stat={{ value: logs.length, label: 'Actions exécutées' }}
      />

      <div className="grid-2">

        {/* ── Zone 1 : Ventilation ── */}
        <ActionCard
          icon={faFan}
          title="Ventilation — Zone 1"
          subtitle="Salles de cours"
          iconBg="bg-sky-50"
        >
          {/* Sélection salle */}
          <div>
            <label className="text-[13px] font-bold text-[#374151] mb-1.5 flex items-center gap-1.5">
              <FontAwesomeIcon icon={faChalkboardUser} className="text-sky-500" />
              Salle cible
            </label>
            <select
              value={selectedRoom}
              onChange={e => setSelectedRoom(e.target.value)}
              className="smart-input py-2 text-sm cursor-pointer"
            >
              {ROOMS.map(r => (
                <option key={r} value={r}>Salle {r}</option>
              ))}
            </select>
          </div>

          {/* Boutons */}
          <div className="flex gap-2">
            <ActionBtn
              icon={faPlay}
              label="Démarrer"
              color="primary"
              onClick={() => handleVentilation('start')}
              loading={loading === 'vent-start'}
              disabled={!!loading}
            />
            <ActionBtn
              icon={faStop}
              label="Arrêter"
              color="rose"
              onClick={() => handleVentilation('stop')}
              loading={loading === 'vent-stop'}
              disabled={!!loading}
            />
          </div>

          <div className="text-xs text-[#9CA3AF] bg-[#F8FAFC] rounded-lg p-2.5 border border-[#E5E7EB]">
            <FontAwesomeIcon icon={faBolt} className="text-amber-400 mr-1.5" />
            Durée automatique : 10 minutes · Topic MQTT campus/zone1/actuators
          </div>
        </ActionCard>

        {/* ── Zone 1 : Lumières ── */}
        <ActionCard
          icon={faLightbulb}
          title="Éclairage — Zone 1"
          subtitle="Contrôle individuel & groupé"
          iconBg="bg-amber-50"
        >
          {/* Salle + intensité */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[13px] font-bold text-[#374151] mb-1.5 block">Salle</label>
              <select
                value={selectedRoom}
                onChange={e => setSelectedRoom(e.target.value)}
                className="smart-input py-2 text-sm cursor-pointer"
              >
                {ROOMS.map(r => (
                  <option key={r} value={r}>Salle {r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[13px] font-bold text-[#374151] mb-1.5 block">
                Intensité · {lightIntensity}%
              </label>
              <input
                type="range"
                min={0} max={100} step={10}
                value={lightIntensity}
                onChange={e => setLightIntensity(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Boutons salle */}
          <div className="flex gap-2">
            <ActionBtn
              icon={faSun}
              label="Allumer salle"
              color="amber"
              onClick={() => handleLights('on')}
              loading={loading === 'lights-on'}
              disabled={!!loading}
            />
            <ActionBtn
              icon={faMoon}
              label="Éteindre"
              color="rose"
              onClick={() => handleLights('off')}
              loading={loading === 'lights-off'}
              disabled={!!loading}
            />
          </div>

          {/* Boutons globaux */}
          <div className="pt-2 border-t border-[#F1F5F9]">
            <div className="text-xs font-bold text-[#9CA3AF] mb-2 uppercase tracking-wider">
              Action groupée — 5 salles
            </div>
            <div className="flex gap-2">
              <ActionBtn
                icon={faSun}
                label="Toutes allumer"
                color="emerald"
                onClick={() => handleAllLights('on')}
                loading={loading === 'all-lights-on'}
                disabled={!!loading}
              />
              <ActionBtn
                icon={faMoon}
                label="Toutes éteindre"
                color="rose"
                onClick={() => handleAllLights('off')}
                loading={loading === 'all-lights-off'}
                disabled={!!loading}
              />
            </div>
          </div>
        </ActionCard>

        {/* ── Barrière Parking ── */}
        <ActionCard
          icon={faRoad}
          title="Barrière — Zone 3"
          subtitle="Contrôle parking"
          iconBg="bg-[#dbeafe]"
        >
          {/* État visuel */}
          <div className={`
            rounded-xl p-5 text-center border-2 transition-all duration-500
            ${barrierOpen
              ? 'bg-emerald-50 border-emerald-300'
              : 'bg-[#F8FAFC] border-[#E5E7EB]'}
          `}>
            <FontAwesomeIcon
              icon={barrierOpen ? faLockOpen : faLock}
              className={`text-3xl mb-2 transition-colors duration-300 ${
                barrierOpen ? 'text-emerald-500' : 'text-[#9CA3AF]'
              }`}
            />
            <div className={`text-sm font-black ${barrierOpen ? 'text-emerald-600' : 'text-[#374151]'}`}>
              Barrière {barrierOpen ? 'Ouverte' : 'Fermée'}
            </div>
            <div className="text-xs text-[#6B7280] mt-1">
              {barrierOpen ? 'Fermeture auto dans 5s' : 'Prête à l\'ouverture'}
            </div>
          </div>

          {/* Boutons */}
          <div className="flex gap-2">
            <ActionBtn
              icon={faLockOpen}
              label="Ouvrir"
              color="emerald"
              onClick={() => handleBarrier('open')}
              loading={loading === 'barrier-open'}
              disabled={!!loading || barrierOpen}
            />
            <ActionBtn
              icon={faLock}
              label="Fermer"
              color="rose"
              onClick={() => handleBarrier('close')}
              loading={loading === 'barrier-close'}
              disabled={!!loading || !barrierOpen}
            />
          </div>

          <div className="text-xs text-[#9CA3AF] bg-[#F8FAFC] rounded-lg p-2.5 border border-[#E5E7EB]">
            <FontAwesomeIcon icon={faBolt} className="text-amber-400 mr-1.5" />
            Topic MQTT : campus/zone3/actuators/BARRIER_ENTRANCE
          </div>
        </ActionCard>

        {/* ── Historique actions ── */}
        <Card>
          <CardHeader
            title="Historique des Actions"
            icon={<FontAwesomeIcon icon={faClockRotateLeft} className="text-[#0F766E] text-sm" />}
            iconBg="bg-[#ccfbf1]"
            action={
              <Badge variant="teal">{logs.length} actions</Badge>
            }
          />
          <CardBody className="p-0 max-h-[360px] overflow-y-auto">
            {logs.length === 0 ? (
              <div className="p-8 text-center">
                <FontAwesomeIcon icon={faClockRotateLeft} className="text-[#9CA3AF] text-2xl mb-2" />
                <p className="text-sm text-[#6B7280]">Aucune action exécutée</p>
                <p className="text-xs text-[#9CA3AF] mt-1">
                  Les actions apparaissent ici en temps réel
                </p>
              </div>
            ) : (
              <div className="px-4">
                {logs.map(log => (
                  <LogRow key={log.id} log={log} />
                ))}
              </div>
            )}
          </CardBody>
        </Card>

      </div>
    </div>
  )
}

export default ActionsPage