'use client'

import { useState, useCallback } from 'react'
import { usePolling }    from '@/lib/hooks/usePolling'
import { smartcampusApi } from '@/lib/api/smartcampus'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faServer,
  faCircleCheck,
  faCircleXmark,
  faPlug,
  faDatabase,
  faWifi,
  faCode,
  faCopy,
  faCheck,
} from '@fortawesome/free-solid-svg-icons'
import { Banner }                     from '@/components/ui/Banner'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Badge }                      from '@/components/ui/Badge'
import { KpiCard }                    from '@/components/ui/KpiCard'
import type { SystemHealth }          from '@/types'

// ── Config endpoints ──────────────────────────────────────────
const ENDPOINTS = [
  {
    group: 'Devices IoT',
    color: 'sky',
    items: [
      { method: 'GET',    path: '/api/devices',                    desc: 'Tous les devices enregistrés' },
      { method: 'POST',   path: '/api/devices/register',           desc: 'Enregistrer un nouveau device' },
      { method: 'GET',    path: '/api/devices/zone/{zone}',        desc: 'Devices par zone' },
      { method: 'GET',    path: '/api/devices/status/online',      desc: 'Devices en ligne' },
      { method: 'GET',    path: '/api/devices/stats/overview',     desc: 'Statistiques globales' },
      { method: 'PATCH',  path: '/api/devices/{id}/status',        desc: 'Modifier statut device' },
      { method: 'DELETE', path: '/api/devices/{id}',               desc: 'Supprimer un device' },
    ],
  },
  {
    group: 'Données Capteurs',
    color: 'emerald',
    items: [
      { method: 'GET', path: '/api/data/{deviceId}/latest',        desc: 'Dernières mesures' },
      { method: 'GET', path: '/api/data/{deviceId}/last',          desc: 'Mesure la plus récente' },
      { method: 'GET', path: '/api/data/{deviceId}/history',       desc: 'Historique avec dates' },
      { method: 'GET', path: '/api/data/zone/{zone}/current',      desc: 'État actuel d\'une zone' },
      { method: 'GET', path: '/api/data/overview',                 desc: 'Vue d\'ensemble 3 zones' },
      { method: 'GET', path: '/api/data/alerts',                   desc: 'Données en état d\'alerte' },
    ],
  },
  {
    group: 'Événements',
    color: 'amber',
    items: [
      { method: 'GET',   path: '/api/events',                      desc: 'Tous les événements' },
      { method: 'GET',   path: '/api/events/recent',               desc: 'Événements récents' },
      { method: 'GET',   path: '/api/events/severity/{severity}',  desc: 'Par sévérité' },
      { method: 'GET',   path: '/api/events/zone/{zone}',          desc: 'Par zone' },
      { method: 'GET',   path: '/api/events/unprocessed',          desc: 'Non traités' },
      { method: 'PATCH', path: '/api/events/{id}/process',         desc: 'Marquer comme traité' },
    ],
  },
  {
    group: 'Actions Actionneurs',
    color: 'violet',
    items: [
      { method: 'POST', path: '/api/actions/execute',              desc: 'Exécuter une action MQTT' },
      { method: 'POST', path: '/api/actions/ventilation',          desc: 'Contrôle ventilation' },
      { method: 'POST', path: '/api/actions/lights',               desc: 'Contrôle éclairage' },
      { method: 'POST', path: '/api/actions/barrier/open',         desc: 'Ouvrir la barrière' },
      { method: 'POST', path: '/api/actions/barrier/close',        desc: 'Fermer la barrière' },
    ],
  },
  {
    group: 'Souscriptions',
    color: 'teal',
    items: [
      { method: 'POST',   path: '/api/events/subscriptions',              desc: 'Créer une souscription' },
      { method: 'GET',    path: '/api/events/subscriptions/{userId}',     desc: 'Souscriptions utilisateur' },
      { method: 'GET',    path: '/api/events/subscriptions/{userId}/active', desc: 'Souscriptions actives' },
      { method: 'PATCH',  path: '/api/events/subscriptions/{id}/toggle',  desc: 'Activer/Désactiver' },
      { method: 'DELETE', path: '/api/events/subscriptions/{id}',         desc: 'Supprimer souscription' },
    ],
  },
  {
    group: 'Notifications',
    color: 'rose',
    items: [
      { method: 'GET',   path: '/api/events/notifications/{userId}',      desc: 'Toutes les notifications' },
      { method: 'GET',   path: '/api/events/notifications/{userId}/unread', desc: 'Non lues' },
      { method: 'GET',   path: '/api/events/notifications/{userId}/count', desc: 'Compteur non lues' },
      { method: 'PATCH', path: '/api/events/notifications/{id}/read',      desc: 'Marquer comme lue' },
      { method: 'PATCH', path: '/api/events/notifications/{userId}/read-all', desc: 'Tout marquer lu' },
      { method: 'DELETE', path: '/api/events/notifications/{id}',          desc: 'Supprimer notification' },
    ],
  },
  {
    group: 'SmartCampus',
    color: 'indigo',
    items: [
      { method: 'GET', path: '/api/smartcampus/dashboard',               desc: 'Dashboard complet' },
      { method: 'GET', path: '/api/smartcampus/classrooms/availability', desc: 'Disponibilité salles' },
      { method: 'GET', path: '/api/smartcampus/library/status',          desc: 'Statut bibliothèque' },
      { method: 'GET', path: '/api/smartcampus/parking/availability',    desc: 'Disponibilité parking' },
      { method: 'GET', path: '/api/smartcampus/alerts',                  desc: 'Alertes actives' },
      { method: 'GET', path: '/api/smartcampus/health',                  desc: 'Santé du système' },
    ],
  },
]

// ── Méthode badge ─────────────────────────────────────────────
function MethodBadge({ method }: { method: string }) {
  const config: Record<string, string> = {
    GET:    'bg-emerald-100 text-emerald-700 border-emerald-200',
    POST:   'bg-sky-100 text-sky-700 border-sky-200',
    PATCH:  'bg-amber-100 text-amber-700 border-amber-200',
    DELETE: 'bg-rose-100 text-rose-700 border-rose-200',
  }
  return (
    <span className={`
      inline-flex items-center px-2.5 py-1 rounded-md
      text-[11px] font-black border tracking-wider font-mono
      ${config[method] ?? 'bg-gray-100 text-gray-700 border-gray-200'}
    `}>
      {method}
    </span>
  )
}

// ── Composant endpoint row ────────────────────────────────────
function EndpointRow({
  method, path, desc,
}: {
  method: string
  path: string
  desc: string
}) {
  const [copied, setCopied] = useState(false)
  const fullUrl = `http://localhost:8080${path}`

  function handleCopy() {
    navigator.clipboard.writeText(fullUrl).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <div className="flex items-center gap-4 py-3 border-b border-[#F1F5F9] last:border-0 group">
      <MethodBadge method={method} />
      <code className="flex-1 text-[13px] font-mono text-[#1E40AF] truncate">
        {path}
      </code>
      <span className="text-[13px] text-[#6B7280] hidden lg:block min-w-[220px]">
        {desc}
      </span>
      <button
        onClick={handleCopy}
        className="opacity-0 group-hover:opacity-100 transition-opacity
          w-8 h-8 rounded-lg flex items-center justify-center text-sm
          bg-[#F1F5F9] text-[#6B7280] hover:bg-[#dbeafe] hover:text-[#1E40AF]"
        title="Copier l'URL"
      >
        <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
      </button>
    </div>
  )
}

// ── Page principale ───────────────────────────────────────────
export function ServicesPage() {
  const [health,   setHealth]   = useState<SystemHealth | null>(null)
  const [online,   setOnline]   = useState(false)
  const [loading,  setLoading]  = useState(true)

  const checkHealth = useCallback(async () => {
    try {
      const res = await smartcampusApi.getHealth()
      if (res.success) {
        setHealth(res.data)
        setOnline(true)
      }
    } catch {
      setOnline(false)
      setHealth(null)
    } finally { setLoading(false) }
  }, [])

  usePolling(checkHealth, { interval: 15000 })

  const totalEndpoints = ENDPOINTS.reduce((a, g) => a + g.items.length, 0)

  return (
    <div className="page-enter">

      {/* Banner */}
      <Banner
        icon={<FontAwesomeIcon icon={faServer} />}
        title="Services API — Spring Boot"
        subtitle={`${totalEndpoints} endpoints REST · Port 8080 · MongoDB · MQTT Mosquitto`}
        gradient="from-slate-700 via-slate-800 to-[#1E40AF]"
        stat={{ value: online ? 'En ligne' : 'Hors ligne', label: 'Statut backend' }}
      />

      {/* KPIs santé */}
      <div className="grid-4">
        <KpiCard
          accent={online ? 'emerald' : 'rose'}
          icon={<FontAwesomeIcon icon={online ? faCircleCheck : faCircleXmark} />}
          value={online ? 'Connecté' : 'Déconnecté'}
          label="Backend Spring Boot"
          footer={<span>localhost:8080</span>}
          loading={loading}
        />
        <KpiCard
          accent="indigo"
          icon={<FontAwesomeIcon icon={faPlug} />}
          value={health?.devicesOnline ?? '—'}
          label="Devices connectés"
          footer={<span>Via MQTT broker</span>}
          loading={loading}
        />
        <KpiCard
          accent="amber"
          icon={<FontAwesomeIcon icon={faDatabase} />}
          value={health?.unprocessedEvents ?? '—'}
          label="Événements en attente"
          footer={<span>MongoDB · En cours</span>}
          loading={loading}
        />
        <KpiCard
          accent="sky"
          icon={<FontAwesomeIcon icon={faCode} />}
          value={totalEndpoints}
          label="Endpoints REST"
          footer={<span>GET · POST · PATCH · DELETE</span>}
        />
      </div>

      {/* Statut services */}
      <Card>
        <CardHeader
          title="État des Services"
          icon={<FontAwesomeIcon icon={faWifi} className="text-[#1E40AF] text-sm" />}
          iconBg="bg-[#dbeafe]"
          action={
            <Badge variant={online ? 'emerald' : 'rose'} dot={online} pulse={online}>
              {online ? 'Tous opérationnels' : 'Backend hors ligne'}
            </Badge>
          }
        />
        <CardBody>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Spring Boot API',  port: '8080', online },
              { label: 'MongoDB',          port: '27017', online },
              { label: 'MQTT Mosquitto',   port: '1883', online },
            ].map(svc => (
              <div key={svc.label}
                className={`
                  flex items-center gap-4 p-5 rounded-xl border transition-all
                  ${svc.online
                    ? 'bg-emerald-50 border-emerald-200'
                    : 'bg-rose-50 border-rose-200'}
                `}
              >
                <FontAwesomeIcon
                  icon={svc.online ? faCircleCheck : faCircleXmark}
                  className={`text-xl ${svc.online ? 'text-emerald-500' : 'text-rose-500'}`}
                />
                <div>
                  <div className="text-[15px] font-bold text-[#0F172A]">{svc.label}</div>
                  <div className="text-xs font-mono text-[#6B7280] mt-0.5">
                    localhost:{svc.port}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Documentation endpoints */}
      {ENDPOINTS.map(group => (
        <Card key={group.group} hover={false}>
          <CardHeader
            title={group.group}
            icon={<FontAwesomeIcon icon={faCode} className="text-[11px]" />}
            iconBg={`bg-${group.color}-50`}
            action={
              <Badge variant={group.color as 'sky' | 'emerald' | 'amber' | 'violet' | 'teal' | 'rose' | 'indigo'}>
                {group.items.length} endpoints
              </Badge>
            }
          />
          <div className="px-6">
            {group.items.map(item => (
              <EndpointRow
                key={item.path}
                method={item.method}
                path={item.path}
                desc={item.desc}
              />
            ))}
          </div>
        </Card>
      ))}

    </div>
  )
}

export default ServicesPage
