'use client'

import { useState, useCallback } from 'react'
import { usePolling }        from '@/lib/hooks/usePolling'
import { subscriptionsApi } from '@/lib/api/subscriptions'
import { FontAwesomeIcon }   from '@fortawesome/react-fontawesome'
import {
  faEnvelopeOpen,
  faPlus,
  faTrash,
  faToggleOn,
  faToggleOff,
  faFilter,
  faCircleCheck,
  faTriangleExclamation,
  faBolt,
  faArrowsRotate,
  faUsers,
  faLayerGroup,
} from '@fortawesome/free-solid-svg-icons'
import { Banner }                     from '@/components/ui/Banner'
import { KpiCard }                    from '@/components/ui/KpiCard'
import { Card, CardHeader, CardBody } from '@/components/ui/Card'
import { Badge }                      from '@/components/ui/Badge'
import { LoadingSpinner }             from '@/components/ui/LoadingSpinner'
import type { Subscription }          from '@/types'

// ── Constantes ────────────────────────────────────────────────
const DEFAULT_USER  = 'admin@campus.ma'
const EVENT_TYPES   = [
  'co2_alert', 'parking_full', 'library_noisy',
  'library_filling_up', 'classroom_full', 'barrier_open',
  'rfid_denied', 'vehicle_unauthorized',
]
const ZONES = ['zone1', 'zone2', 'zone3']

// ── Helpers ───────────────────────────────────────────────────
function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString('fr-FR', {
      day: '2-digit', month: 'short', year: 'numeric',
    })
  } catch { return '—' }
}

function getEventTypeLabel(type: string) {
  const map: Record<string, string> = {
    co2_alert:            'Alerte CO₂',
    parking_full:         'Parking complet',
    library_noisy:        'Bibliothèque bruyante',
    library_filling_up:   'Bibliothèque se remplit',
    classroom_full:       'Salle pleine',
    barrier_open:         'Barrière ouverte',
    rfid_denied:          'Badge RFID refusé',
    vehicle_unauthorized: 'Véhicule non autorisé',
  }
  return map[type] ?? type
}

// ── Composant ligne souscription ──────────────────────────────
function SubRow({
  sub, onDelete, onToggle, loading,
}: {
  sub: Subscription
  onDelete: (id: string) => void
  onToggle: (id: string, active: boolean) => void
  loading: string | null
}) {
  return (
    <tr className={!sub.active ? 'opacity-50' : ''}>

      {/* Type événement */}
      <td>
        <div className="text-sm font-semibold text-[#0F172A]">
          {getEventTypeLabel(sub.eventType)}
        </div>
        <div className="text-xs text-[#9CA3AF] font-mono mt-0.5">
          {sub.eventType}
        </div>
      </td>

      {/* Zone */}
      <td>
        {sub.zone ? (
          <Badge variant={
            sub.zone === 'zone1' ? 'sky' :
            sub.zone === 'zone2' ? 'violet' : 'amber'
          }>
            {sub.zone.toUpperCase()}
          </Badge>
        ) : (
          <Badge variant="gray">Toutes zones</Badge>
        )}
      </td>

      {/* Utilisateur */}
      <td>
        <span className="code-tag text-xs">{sub.userId}</span>
      </td>

      {/* Conditions */}
      <td>
        <div className="flex gap-1 flex-wrap max-w-[200px]">
          {sub.conditions?.length > 0 ? (
            sub.conditions.map((c, i) => (
              <span key={i} className="text-[11.5px] px-1.5 py-0.5 rounded
                bg-[#F1F5F9] text-[#6B7280] border border-[#E5E7EB] font-mono">
                {c}
              </span>
            ))
          ) : (
            <span className="text-xs text-[#9CA3AF]">Aucune condition</span>
          )}
        </div>
      </td>

      {/* Date */}
      <td>
        <span className="text-xs text-[#9CA3AF] font-mono">
          {formatDate(sub.createdAt)}
        </span>
      </td>

      {/* Statut */}
      <td>
        <Badge variant={sub.active ? 'emerald' : 'gray'} dot={sub.active}>
          {sub.active ? 'Active' : 'Inactive'}
        </Badge>
      </td>

      {/* Actions */}
      <td>
        <div className="flex items-center gap-2">
          {/* Toggle */}
          <button
            onClick={() => onToggle(sub.id, !sub.active)}
            disabled={loading === sub.id}
            title={sub.active ? 'Désactiver' : 'Activer'}
            className={`
              w-8 h-8 rounded-lg flex items-center justify-center text-sm
              transition-all duration-150
              ${sub.active
                ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                : 'bg-[#F1F5F9] text-[#9CA3AF] hover:bg-[#E5E7EB]'}
            `}
          >
            <FontAwesomeIcon
              icon={sub.active ? faToggleOn : faToggleOff}
              className={loading === sub.id ? 'animate-spin' : ''}
            />
          </button>

          {/* Supprimer */}
          <button
            onClick={() => onDelete(sub.id)}
            disabled={loading === sub.id}
            title="Supprimer"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm
              bg-rose-50 text-rose-500 hover:bg-rose-100
              transition-all duration-150"
          >
            <FontAwesomeIcon icon={faTrash} className="text-xs" />
          </button>
        </div>
      </td>
    </tr>
  )
}

// ── Page principale ───────────────────────────────────────────
export function SubscriptionsPage() {
  const [subs,       setSubs]       = useState<Subscription[]>([])
  const [loading,    setLoading]    = useState(true)
  const [actionLoad, setActionLoad] = useState<string | null>(null)
  const [showForm,   setShowForm]   = useState(false)
  const [msg,        setMsg]        = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  // Formulaire
  const [formUserId,    setFormUserId]    = useState(DEFAULT_USER)
  const [formEventType, setFormEventType] = useState(EVENT_TYPES[0])
  const [formZone,      setFormZone]      = useState('')
  const [formSaving,    setFormSaving]    = useState(false)

  const fetchSubs = useCallback(async () => {
    try {
      const res = await subscriptionsApi.getByUser(DEFAULT_USER)
      if (res.success) setSubs(res.data)
    } catch { /* silencieux */ }
    finally { setLoading(false) }
  }, [])

  usePolling(fetchSubs, { interval: 15000 })

  function showMsg(text: string, type: 'success' | 'error') {
    setMsg({ text, type })
    setTimeout(() => setMsg(null), 3000)
  }

  // Créer souscription
  async function handleCreate() {
    setFormSaving(true)
    try {
      const res = await subscriptionsApi.create({
        userId:    formUserId,
        eventType: formEventType,
        zone:      formZone || undefined,
        active:    true,
      })
      if (res.success) {
        setSubs(prev => [res.data, ...prev])
        setShowForm(false)
        showMsg('Souscription créée avec succès', 'success')
      }
    } catch {
      showMsg('Erreur lors de la création', 'error')
    } finally { setFormSaving(false) }
  }

  // Toggle
  async function handleToggle(id: string, active: boolean) {
    setActionLoad(id)
    try {
      await subscriptionsApi.toggle(id, active)
      setSubs(prev =>
        prev.map(s => s.id === id ? { ...s, active } : s)
      )
    } catch {
      showMsg('Erreur lors de la modification', 'error')
    } finally { setActionLoad(null) }
  }

  // Supprimer
  async function handleDelete(id: string) {
    setActionLoad(id)
    try {
      await subscriptionsApi.delete(id)
      setSubs(prev => prev.filter(s => s.id !== id))
      showMsg('Souscription supprimée', 'success')
    } catch {
      showMsg('Erreur lors de la suppression', 'error')
    } finally { setActionLoad(null) }
  }

  const active   = subs.filter(s => s.active).length
  const inactive = subs.filter(s => !s.active).length

  if (loading) return <LoadingSpinner fullPage text="Chargement des souscriptions..." />

  return (
    <div className="page-enter">

      {/* Banner */}
      <Banner
        icon={<FontAwesomeIcon icon={faEnvelopeOpen} />}
        title="Souscriptions aux Événements IoT"
        subtitle="Pub/Sub · Créer · Gérer · Activer/Désactiver · Notifications automatiques"
        gradient="from-[#1E40AF] via-[#2563EB] to-[#0F766E]"
        stat={{ value: subs.length, label: 'Souscriptions total' }}
        action={
          <button
            onClick={() => setShowForm(!showForm)}
            className="btn-ghost text-white border-white/30 hover:bg-white/10 text-sm py-2"
          >
            <FontAwesomeIcon icon={faPlus} className="mr-2" />
            Nouvelle souscription
          </button>
        }
      />

      {/* Message feedback */}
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

      {/* KPIs */}
      <div className="grid-3">
        <KpiCard
          accent="indigo"
          icon={<FontAwesomeIcon icon={faLayerGroup} />}
          value={subs.length}
          label="Total Souscriptions"
          footer={<span>Enregistrées dans le système</span>}
        />
        <KpiCard
          accent="emerald"
          icon={<FontAwesomeIcon icon={faCircleCheck} />}
          value={active}
          label="Actives"
          footer={<span>Notifications activées</span>}
        />
        <KpiCard
          accent="gray"
          icon={<FontAwesomeIcon icon={faUsers} />}
          value={inactive}
          label="Inactives"
          footer={<span>Désactivées temporairement</span>}
        />
      </div>

      {/* Formulaire création */}
      {showForm && (
        <Card>
          <CardHeader
            title="Nouvelle Souscription"
            icon={<FontAwesomeIcon icon={faPlus} className="text-[#1E40AF] text-sm" />}
            iconBg="bg-[#dbeafe]"
          />
          <CardBody>
            <div className="grid grid-cols-3 gap-4">
              {/* Utilisateur */}
              <div>
                <label className="text-[13px] font-bold text-[#374151] mb-1.5 block">
                  Utilisateur
                </label>
                <input
                  type="text"
                  value={formUserId}
                  onChange={e => setFormUserId(e.target.value)}
                  className="smart-input py-2 text-sm"
                  placeholder="email@campus.ma"
                />
              </div>

              {/* Type événement */}
              <div>
                <label className="text-[13px] font-bold text-[#374151] mb-1.5 block">
                  Type d'événement
                </label>
                <select
                  value={formEventType}
                  onChange={e => setFormEventType(e.target.value)}
                  className="smart-input py-2 text-sm cursor-pointer"
                >
                  {EVENT_TYPES.map(t => (
                    <option key={t} value={t}>{getEventTypeLabel(t)}</option>
                  ))}
                </select>
              </div>

              {/* Zone */}
              <div>
                <label className="text-[13px] font-bold text-[#374151] mb-1.5 block">
                  Zone (optionnel)
                </label>
                <select
                  value={formZone}
                  onChange={e => setFormZone(e.target.value)}
                  className="smart-input py-2 text-sm cursor-pointer"
                >
                  <option value="">Toutes les zones</option>
                  {ZONES.map(z => (
                    <option key={z} value={z}>{z.toUpperCase()}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Boutons */}
            <div className="flex items-center gap-3 mt-4 pt-4 border-t border-[#F1F5F9]">
              <button
                onClick={handleCreate}
                disabled={formSaving}
                className="btn-primary py-2"
              >
                <FontAwesomeIcon
                  icon={formSaving ? faArrowsRotate : faCircleCheck}
                  className={formSaving ? 'animate-spin' : ''}
                />
                {formSaving ? 'Création...' : 'Créer la souscription'}
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="btn-ghost py-2"
              >
                Annuler
              </button>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Tableau souscriptions */}
      <Card hover={false}>
        <CardHeader
          title="Registre des Souscriptions"
          icon={<FontAwesomeIcon icon={faFilter} className="text-[#1E40AF] text-sm" />}
          iconBg="bg-[#dbeafe]"
          action={
            <div className="flex items-center gap-2">
              <Badge variant="emerald" dot pulse>{active} actives</Badge>
              {inactive > 0 && <Badge variant="gray">{inactive} inactives</Badge>}
            </div>
          }
        />
        <div className="overflow-x-auto">
          {subs.length === 0 ? (
            <div className="p-10 text-center">
              <FontAwesomeIcon icon={faEnvelopeOpen} className="text-[#9CA3AF] text-3xl mb-3" />
              <p className="text-sm text-[#6B7280]">Aucune souscription enregistrée</p>
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary mt-4 text-sm py-2"
              >
                <FontAwesomeIcon icon={faPlus} className="mr-2" />
                Créer la première souscription
              </button>
            </div>
          ) : (
            <table className="smart-table">
              <thead>
                <tr>
                  <th>Type d'événement</th>
                  <th>Zone</th>
                  <th>Utilisateur</th>
                  <th>Conditions</th>
                  <th>Créée le</th>
                  <th>Statut</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {subs.map(sub => (
                  <SubRow
                    key={sub.id}
                    sub={sub}
                    onDelete={handleDelete}
                    onToggle={handleToggle}
                    loading={actionLoad}
                  />
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  )
}

export default SubscriptionsPage