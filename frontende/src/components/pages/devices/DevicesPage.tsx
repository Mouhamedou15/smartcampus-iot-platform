'use client'

import { useState } from 'react'
import { useDevices } from '@/lib/hooks/useDevices'
import { devicesApi } from '@/lib/api/devices'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faMicrochip, faPlugCircleCheck, faWaveSquare, faGears,
  faMagnifyingGlass, faFilter, faCircle, faTriangleExclamation,
  faWind, faUsers, faSun, faVolumeHigh, faIdCard, faCameraRetro,
  faFan, faLightbulb, faRoad, faCar, faPlus, faArrowsRotate,
  faXmark, faCheck, faTrash, faEye, faToggleOn, faToggleOff,
  faLocationDot, faBolt, faCircleCheck, faCircleXmark,
  faClockRotateLeft, faTag, faFloppyDisk,
} from '@fortawesome/free-solid-svg-icons'
import { KpiCard }        from '@/components/ui/KpiCard'
import { Card, CardHeader } from '@/components/ui/Card'
import { Badge }          from '@/components/ui/Badge'
import { StatusDot }      from '@/components/ui/StatusDot'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { Banner }         from '@/components/ui/Banner'
import type { Device, DeviceRegistrationRequest } from '@/types'

// ─────────────────────────────────────────────────────────────
// CONSTANTES
// ─────────────────────────────────────────────────────────────

const SENSOR_TYPES = [
  { value: 'co2',         label: 'CO2',         unit: 'ppm'     },
  { value: 'occupation',  label: 'Occupation',  unit: 'persons' },
  { value: 'light',       label: 'Luminosite',  unit: 'lux'     },
  { value: 'noise',       label: 'Bruit',       unit: 'dB'      },
  { value: 'rfid',        label: 'RFID',        unit: 'id'      },
  { value: 'camera',      label: 'Camera OCR',  unit: ''        },
  { value: 'presence',    label: 'Presence',    unit: ''        },
  { value: 'ventilation', label: 'Ventilation', unit: '%'       },
  { value: 'lights',      label: 'Lumieres',    unit: '%'       },
  { value: 'barrier',     label: 'Barriere',    unit: ''        },
]

const ZONES = [
  { value: 'zone1', label: 'Zone 1 - Salles de Cours' },
  { value: 'zone2', label: 'Zone 2 - Bibliotheque'    },
  { value: 'zone3', label: 'Zone 3 - Parking'         },
]

const CAPS_OPTS = ['read', 'write', 'read-write']

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────

function getSensorIcon(t: string) {
  const m: Record<string, typeof faWind> = {
    co2: faWind, occupation: faUsers, light: faSun,
    noise: faVolumeHigh, rfid: faIdCard, camera: faCameraRetro,
    ventilation: faFan, lights: faLightbulb, barrier: faRoad, presence: faCar,
  }
  return m[t] ?? faMicrochip
}

function getSensorColor(t: string) {
  const m: Record<string, string> = {
    co2: 'text-sky-500 bg-sky-50',           occupation: 'text-indigo-500 bg-indigo-50',
    light: 'text-amber-500 bg-amber-50',     noise: 'text-violet-500 bg-violet-50',
    rfid: 'text-teal-500 bg-teal-50',        camera: 'text-orange-500 bg-orange-50',
    ventilation: 'text-cyan-500 bg-cyan-50', lights: 'text-yellow-500 bg-yellow-50',
    barrier: 'text-rose-500 bg-rose-50',     presence: 'text-emerald-500 bg-emerald-50',
  }
  return m[t] ?? 'text-gray-500 bg-gray-100'
}

function getZoneBadge(z: string): { label: string; variant: 'sky' | 'violet' | 'amber' } {
  const m: Record<string, { label: string; variant: 'sky' | 'violet' | 'amber' }> = {
    zone1: { label: 'Zone 1', variant: 'sky'    },
    zone2: { label: 'Zone 2', variant: 'violet' },
    zone3: { label: 'Zone 3', variant: 'amber'  },
  }
  return m[z] ?? { label: z, variant: 'sky' }
}

function fmtSince(d: string) {
  try {
    const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000)
    if (s < 60)   return `${s}s`
    if (s < 3600) return `${Math.floor(s / 60)}min`
    return `${Math.floor(s / 3600)}h`
  } catch { return '--' }
}

function fmtDate(d: string) {
  try {
    return new Date(d).toLocaleString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit',
    })
  } catch { return '--' }
}

// ─────────────────────────────────────────────────────────────
// DEVICE ROW
// ─────────────────────────────────────────────────────────────

function DeviceRow({ device, onView, onToggle, onDelete, busy }: {
  device:   Device
  onView:   (d: Device) => void
  onToggle: (d: Device) => void
  onDelete: (d: Device) => void
  busy:     boolean
}) {
  const icon  = getSensorIcon(device.sensorType)
  const color = getSensorColor(device.sensorType)
  const zone  = getZoneBadge(device.zone)

  return (
    <tr className="group">
      <td><span className="code-tag">{device.deviceId}</span></td>
      <td>
        <Badge variant={device.type === 'sensor' ? 'sky' : 'amber'}>
          {device.type === 'sensor' ? 'Capteur' : 'Actionneur'}
        </Badge>
      </td>
      <td>
        <span className="flex items-center gap-2">
          <span className={`w-6 h-6 rounded-md flex items-center justify-center text-xs flex-shrink-0 ${color}`}>
            <FontAwesomeIcon icon={icon} />
          </span>
          <span className="text-[13px] text-[#374151] capitalize">{device.sensorType}</span>
        </span>
      </td>
      <td><Badge variant={zone.variant}>{zone.label}</Badge></td>
      <td><span className="text-[13px] text-[#374151]">{device.location}</span></td>
      <td>
        <div className="flex gap-1 flex-wrap">
          {device.capabilities.map(c => (
            <span key={c} className="text-[11px] font-semibold px-2 py-0.5 rounded-full
                                     bg-[#F1F5F9] text-[#64748B] border border-[#E2E8F0]">
              {c}
            </span>
          ))}
        </div>
      </td>
      <td><StatusDot status={device.status} /></td>
      <td><span className="text-[11.5px] font-mono text-[#94A3B8]">{fmtSince(device.lastSeen)}</span></td>
      <td>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => onView(device)} title="Voir details"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#94A3B8]
                       hover:text-[#1E40AF] hover:bg-blue-50 transition-all">
            <FontAwesomeIcon icon={faEye} className="text-xs" />
          </button>
          <button onClick={() => onToggle(device)} disabled={busy} title="Changer statut"
            className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all
              ${device.status === 'online'
                ? 'text-emerald-500 hover:text-emerald-700 hover:bg-emerald-50'
                : 'text-[#94A3B8] hover:text-emerald-600 hover:bg-emerald-50'}`}>
            {busy
              ? <FontAwesomeIcon icon={faArrowsRotate} className="text-xs animate-spin" />
              : <FontAwesomeIcon icon={device.status === 'online' ? faToggleOn : faToggleOff} className="text-sm" />
            }
          </button>
          <button onClick={() => onDelete(device)} title="Desactiver"
            className="w-7 h-7 rounded-lg flex items-center justify-center text-[#94A3B8]
                       hover:text-rose-600 hover:bg-rose-50 transition-all">
            <FontAwesomeIcon icon={faTrash} className="text-xs" />
          </button>
        </div>
      </td>
    </tr>
  )
}

// ─────────────────────────────────────────────────────────────
// MODAL SHELL  (remplace DrawerShell)
// ─────────────────────────────────────────────────────────────

function ModalShell({ title, onClose, size = 'md', children }: {
  title:    string
  onClose:  () => void
  size?:    'sm' | 'md' | 'lg'
  children: React.ReactNode
}) {
  const widths = { sm: 'w-[420px]', md: 'w-[580px]', lg: 'w-[760px]' }

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" onClick={onClose} />
      {/* Boite modale centree */}
      <div className={`fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50
                       ${widths[size]} max-w-[95vw] max-h-[90vh]
                       bg-white rounded-2xl shadow-2xl border border-[#E2E8F0]
                       flex flex-col overflow-hidden`}>
        {/* Header modal */}
        <div className="flex items-center justify-between px-6 py-4
                        border-b border-[#E2E8F0] bg-white flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
              <FontAwesomeIcon icon={faMicrochip} className="text-[#1E40AF] text-sm" />
            </div>
            <span className="text-[15px] font-black text-[#0F172A]">{title}</span>
          </div>
          <button onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#94A3B8]
                       hover:text-[#374151] hover:bg-[#F1F5F9] transition-all">
            <FontAwesomeIcon icon={faXmark} />
          </button>
        </div>
        {children}
      </div>
    </>
  )
}

// ─────────────────────────────────────────────────────────────
// FORM HELPERS
// ─────────────────────────────────────────────────────────────

function FormSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="text-[11px] font-black uppercase tracking-widest text-[#94A3B8]
                      pb-2 border-b border-[#F1F5F9]">
        {title}
      </div>
      {children}
    </div>
  )
}

function FormField({ label, hint, children }: {
  label: string; hint?: string; children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline gap-2">
        <label className="text-[12.5px] font-bold text-[#374151]">{label}</label>
        {hint && <span className="text-[11px] text-[#94A3B8]">{hint}</span>}
      </div>
      {children}
    </div>
  )
}

function DetailRow({ icon, label, value }: {
  icon: typeof faTag; label: string; value: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-[#F8FAFC] last:border-0">
      <div className="w-7 h-7 rounded-lg bg-[#F1F5F9] flex items-center justify-center flex-shrink-0 mt-0.5">
        <FontAwesomeIcon icon={icon} className="text-[#64748B] text-xs" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[11.5px] font-semibold text-[#94A3B8] mb-0.5">{label}</div>
        <div className="text-[13px] font-semibold text-[#1E293B]">{value}</div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// MODAL DETAIL
// ─────────────────────────────────────────────────────────────

function DetailModal({ device, onClose }: { device: Device; onClose: () => void }) {
  const icon  = getSensorIcon(device.sensorType)
  const color = getSensorColor(device.sensorType)
  const zone  = getZoneBadge(device.zone)

  return (
    <ModalShell title="Details du Device" onClose={onClose} size="md">

      {/* Header identite device */}
      <div className="flex items-center gap-4 px-6 py-5 bg-[#F8FAFC] border-b border-[#E2E8F0] flex-shrink-0">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl flex-shrink-0 ${color}`}>
          <FontAwesomeIcon icon={icon} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[15px] font-black text-[#0F172A]">{device.deviceId}</div>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <Badge variant={device.type === 'sensor' ? 'sky' : 'amber'}>
              {device.type === 'sensor' ? 'Capteur' : 'Actionneur'}
            </Badge>
            <Badge variant={zone.variant}>{zone.label}</Badge>
            <StatusDot status={device.status} />
          </div>
        </div>
      </div>

      {/* Corps scrollable - grille 2 colonnes */}
      <div className="flex-1 overflow-y-auto px-6 py-2">
        <div className="grid grid-cols-2 gap-x-8">
          <div>
            <DetailRow icon={faTag}         label="Type capteur" value={device.sensorType} />
            <DetailRow icon={faLocationDot} label="Localisation" value={device.location}   />
            <DetailRow icon={faMicrochip}   label="Zone"         value={zone.label}         />
            {device.unit && <DetailRow icon={faTag} label="Unite" value={device.unit} />}
          </div>
          <div>
            <DetailRow icon={faBolt} label="Capacites"
              value={
                <div className="flex gap-1.5 flex-wrap mt-0.5">
                  {device.capabilities.map(c => (
                    <span key={c} className="text-[11.5px] font-semibold px-2 py-0.5 rounded-full
                                             bg-[#EFF6FF] text-[#1E40AF] border border-[#BFDBFE]">
                      {c}
                    </span>
                  ))}
                </div>
              }
            />
            <DetailRow icon={faCircleCheck} label="Statut"
              value={
                <span className={`font-bold ${
                  device.status === 'online'  ? 'text-emerald-600' :
                  device.status === 'offline' ? 'text-[#94A3B8]'   : 'text-rose-600'}`}>
                  {device.status === 'online'  ? '● En ligne'   :
                   device.status === 'offline' ? '○ Hors ligne' : '⚠ Erreur'}
                </span>
              }
            />
            <DetailRow icon={faClockRotateLeft} label="Enregistre le" value={fmtDate(device.registeredAt)} />
            <DetailRow icon={faClockRotateLeft} label="Derniere MAJ"  value={fmtDate(device.lastSeen)}     />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-[#E2E8F0] flex justify-end flex-shrink-0">
        <button onClick={onClose} className="btn-ghost px-6">
          <FontAwesomeIcon icon={faXmark} className="mr-2" />
          Fermer
        </button>
      </div>

    </ModalShell>
  )
}

// ─────────────────────────────────────────────────────────────
// MODAL CREER
// ─────────────────────────────────────────────────────────────

const EMPTY: DeviceRegistrationRequest = {
  deviceId: '', type: 'sensor', sensorType: 'co2',
  zone: 'zone1', location: '', unit: 'ppm',
  capabilities: ['read'], status: 'online',
}

function CreateModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [form,   setForm]   = useState<DeviceRegistrationRequest>({ ...EMPTY })
  const [saving, setSaving] = useState(false)
  const [msg,    setMsg]    = useState<{ ok: boolean; text: string } | null>(null)

  const setF = (k: keyof DeviceRegistrationRequest, v: string) =>
    setForm(f => ({ ...f, [k]: v }))

  const toggleCap = (cap: string) =>
    setForm(f => ({
      ...f,
      capabilities: f.capabilities.includes(cap)
        ? f.capabilities.filter(c => c !== cap)
        : [...f.capabilities, cap],
    }))

  const handleSensorType = (v: string) => {
    const st = SENSOR_TYPES.find(s => s.value === v)
    setForm(f => ({ ...f, sensorType: v, unit: st?.unit ?? '' }))
  }

  const handleSubmit = async () => {
    if (!form.deviceId.trim() || !form.location.trim()) {
      setMsg({ ok: false, text: 'Device ID et Localisation sont obligatoires.' })
      return
    }
    if (form.capabilities.length === 0) {
      setMsg({ ok: false, text: 'Selectionnez au moins une capacite.' })
      return
    }
    setSaving(true)
    setMsg(null)
    try {
      await devicesApi.register(form)
      setMsg({ ok: true, text: `Device "${form.deviceId}" enregistre avec succes !` })
      setTimeout(() => { onSaved(); onClose() }, 1200)
    } catch {
      setMsg({ ok: false, text: "Erreur lors de l'enregistrement. Verifiez les champs." })
    } finally {
      setSaving(false)
    }
  }

  return (
    <ModalShell title="Nouveau Device IoT" onClose={onClose} size="lg">

      {/* Corps scrollable - grille 2 colonnes */}
      <div className="flex-1 overflow-y-auto px-6 py-5">

        {/* Message feedback */}
        {msg && (
          <div className={`flex items-start gap-3 p-4 rounded-xl text-[13px] font-semibold border mb-5
            ${msg.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                     : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
            <FontAwesomeIcon icon={msg.ok ? faCircleCheck : faCircleXmark} className="mt-0.5 flex-shrink-0" />
            {msg.text}
          </div>
        )}

        <div className="grid grid-cols-2 gap-x-8 gap-y-5">

          {/* ── Colonne gauche ── */}
          <div className="space-y-5">
            <FormSection title="Identite">
              <FormField label="Device ID *" hint="Ex: CO2_A101">
                <input type="text" value={form.deviceId}
                  onChange={e => setF('deviceId', e.target.value.toUpperCase().replace(/\s/g, '_'))}
                  placeholder="CO2_A101" className="smart-input" />
              </FormField>
              <FormField label="Type *">
                <div className="flex gap-3">
                  {(['sensor', 'actuator'] as const).map(t => (
                    <label key={t} className={`flex-1 flex items-center gap-2.5 p-3 rounded-xl
                      border-2 cursor-pointer transition-all font-semibold text-[13px]
                      ${form.type === t
                        ? 'border-[#1E40AF] bg-blue-50 text-[#1E40AF]'
                        : 'border-[#E2E8F0] text-[#64748B] hover:border-[#CBD5E1]'}`}>
                      <input type="radio" name="type" value={t} checked={form.type === t}
                        onChange={() => setF('type', t)} className="sr-only" />
                      <FontAwesomeIcon icon={t === 'sensor' ? faWaveSquare : faGears} />
                      {t === 'sensor' ? 'Capteur' : 'Actionneur'}
                    </label>
                  ))}
                </div>
              </FormField>
            </FormSection>

            <FormSection title="Localisation">
              <FormField label="Zone *">
                <select value={form.zone} onChange={e => setF('zone', e.target.value)} className="smart-input">
                  {ZONES.map(z => <option key={z.value} value={z.value}>{z.label}</option>)}
                </select>
              </FormField>
              <FormField label="Localisation *" hint="Ex: ClassroomA101">
                <input type="text" value={form.location}
                  onChange={e => setF('location', e.target.value)}
                  placeholder="ClassroomA101" className="smart-input" />
              </FormField>
            </FormSection>
          </div>

          {/* ── Colonne droite ── */}
          <div className="space-y-5">
            <FormSection title="Capteur / Actionneur">
              <FormField label="Type de capteur">
                <select value={form.sensorType}
                  onChange={e => handleSensorType(e.target.value)} className="smart-input">
                  {SENSOR_TYPES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </FormField>
              <FormField label="Unite de mesure" hint="Auto-rempli">
                <input type="text" value={form.unit}
                  onChange={e => setF('unit', e.target.value)}
                  placeholder="ppm, lux, dB..." className="smart-input" />
              </FormField>
            </FormSection>

            <FormSection title="Capacites *">
              <div className="flex gap-3">
                {CAPS_OPTS.map(cap => (
                  <label key={cap} className={`flex-1 flex items-center justify-center gap-2 p-2.5
                    rounded-xl border-2 cursor-pointer transition-all font-semibold text-[12.5px]
                    ${form.capabilities.includes(cap)
                      ? 'border-[#1E40AF] bg-blue-50 text-[#1E40AF]'
                      : 'border-[#E2E8F0] text-[#64748B] hover:border-[#CBD5E1]'}`}>
                    <input type="checkbox" checked={form.capabilities.includes(cap)}
                      onChange={() => toggleCap(cap)} className="sr-only" />
                    {form.capabilities.includes(cap) &&
                      <FontAwesomeIcon icon={faCheck} className="text-xs" />}
                    {cap}
                  </label>
                ))}
              </div>
            </FormSection>

            <FormSection title="Statut initial">
              <div className="flex gap-3">
                {(['online', 'offline'] as const).map(s => (
                  <label key={s} className={`flex-1 flex items-center gap-2.5 p-3 rounded-xl
                    border-2 cursor-pointer transition-all font-semibold text-[13px]
                    ${form.status === s
                      ? s === 'online'
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                        : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B]'
                      : 'border-[#E2E8F0] text-[#94A3B8] hover:border-[#CBD5E1]'}`}>
                    <input type="radio" name="status" value={s} checked={form.status === s}
                      onChange={() => setF('status', s)} className="sr-only" />
                    <span className={`w-2 h-2 rounded-full ${s === 'online' ? 'bg-emerald-500' : 'bg-[#CBD5E1]'}`} />
                    {s === 'online' ? 'En ligne' : 'Hors ligne'}
                  </label>
                ))}
              </div>
            </FormSection>
          </div>

        </div>
      </div>

      {/* Footer boutons */}
      <div className="px-6 py-4 border-t border-[#E2E8F0] flex justify-end gap-3 flex-shrink-0">
        <button onClick={onClose} className="btn-ghost px-6">
          <FontAwesomeIcon icon={faXmark} className="mr-2" />
          Annuler
        </button>
        <button onClick={handleSubmit} disabled={saving} className="btn-primary px-7">
          {saving
            ? <><FontAwesomeIcon icon={faArrowsRotate} className="mr-2 animate-spin" />Enregistrement...</>
            : <><FontAwesomeIcon icon={faFloppyDisk}   className="mr-2" />Enregistrer</>
          }
        </button>
      </div>

    </ModalShell>
  )
}

// ─────────────────────────────────────────────────────────────
// CONFIRM DIALOG
// ─────────────────────────────────────────────────────────────

function ConfirmDialog({ device, onConfirm, onCancel, loading }: {
  device: Device; onConfirm: () => void; onCancel: () => void; loading: boolean
}) {
  return (
    <>
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50" onClick={onCancel} />
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50
                      w-[380px] max-w-[90vw] bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] p-6">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center mx-auto mb-4">
          <FontAwesomeIcon icon={faTrash} className="text-rose-600 text-lg" />
        </div>
        <h3 className="text-[15px] font-black text-[#0F172A] text-center mb-2">
          Desactiver ce device ?
        </h3>
        <p className="text-[13px] text-[#64748B] text-center mb-1">
          Le device <span className="font-bold text-[#374151]">{device.deviceId}</span> sera marque
          comme <span className="font-bold text-rose-600">hors ligne</span>.
        </p>
        <p className="text-[12px] text-[#94A3B8] text-center mb-6">
          Action reversible via changement de statut.
        </p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn-ghost flex-1" disabled={loading}>
            Annuler
          </button>
          <button onClick={onConfirm} disabled={loading}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl
                       font-semibold text-[13.5px] bg-rose-600 hover:bg-rose-700 text-white
                       border-none cursor-pointer transition-all shadow-[0_2px_8px_rgba(220,38,38,0.3)]">
            {loading
              ? <FontAwesomeIcon icon={faArrowsRotate} className="animate-spin" />
              : <FontAwesomeIcon icon={faTrash} />}
            {loading ? 'En cours...' : 'Confirmer'}
          </button>
        </div>
      </div>
    </>
  )
}

// ─────────────────────────────────────────────────────────────
// PAGE PRINCIPALE
// ─────────────────────────────────────────────────────────────

export function DevicesPage() {
  const { devices, overview, loading, error, refresh } = useDevices()

  const [search,     setSearch]     = useState('')
  const [filterZone, setFilterZone] = useState('all')
  const [filterType, setFilterType] = useState('all')

  const [modal,         setModal]         = useState<'create' | 'detail' | null>(null)
  const [selectedDev,   setSelectedDev]   = useState<Device | null>(null)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [toast,         setToast]         = useState<{ ok: boolean; text: string } | null>(null)
  const [deleteTarget,  setDeleteTarget]  = useState<Device | null>(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  const showToast = (ok: boolean, text: string) => {
    setToast({ ok, text })
    setTimeout(() => setToast(null), 3500)
  }

  const filtered = devices.filter(d => {
    const q = search.toLowerCase()
    return (q === '' ||
      d.deviceId.toLowerCase().includes(q) ||
      d.sensorType.toLowerCase().includes(q) ||
      d.location.toLowerCase().includes(q))
      && (filterZone === 'all' || d.zone === filterZone)
      && (filterType === 'all' || d.type === filterType)
  })

  const handleToggle = async (device: Device) => {
    const next = device.status === 'online' ? 'offline' : 'online'
    setActionLoading(device.deviceId)
    try {
      await devicesApi.updateStatus(device.deviceId, next)
      showToast(true, `${device.deviceId} → ${next === 'online' ? 'en ligne' : 'hors ligne'}`)
      await refresh()
    } catch {
      showToast(false, `Impossible de modifier le statut de ${device.deviceId}`)
    } finally {
      setActionLoading(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleteLoading(true)
    try {
      await devicesApi.unregister(deleteTarget.deviceId)
      showToast(true, `Device "${deleteTarget.deviceId}" desactive.`)
      setDeleteTarget(null)
      await refresh()
    } catch {
      showToast(false, `Impossible de desactiver ${deleteTarget.deviceId}`)
      setDeleteTarget(null)
    } finally {
      setDeleteLoading(false)
    }
  }

  const total   = overview?.totalDevices   ?? devices.length
  const online  = overview?.onlineDevices  ?? devices.filter(d => d.status === 'online').length
  const offline = overview?.offlineDevices ?? devices.filter(d => d.status !== 'online').length
  const sensors = devices.filter(d => d.type === 'sensor').length
  const acts    = devices.filter(d => d.type === 'actuator').length

  if (loading) return <LoadingSpinner fullPage text="Chargement des devices..." />

  return (
    <>
      <div className="page-enter">

        {/* ── Banner ── */}
        <Banner
          icon={<FontAwesomeIcon icon={faMicrochip} />}
          title="Registre des Devices IoT"
          subtitle="Decouverte · Enregistrement · Monitoring · 60 dispositifs connectes sur 3 zones"
          gradient="from-[#1E40AF] via-[#2563EB] to-[#0F766E]"
          stat={{ value: `${online}/${total}`, label: 'En ligne' }}
          action={
            <button
              onClick={() => { setSelectedDev(null); setModal('create') }}
              className="btn-primary text-[13px] py-2.5 px-5">
              <FontAwesomeIcon icon={faPlus} className="mr-2" />
              Nouveau Device
            </button>
          }
        />

        {/* ── Toast ── */}
        {toast && (
          <div className={`flex items-center gap-3 px-5 py-3.5 rounded-xl text-[13px] font-semibold border
            ${toast.ok ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                       : 'bg-rose-50 border-rose-200 text-rose-800'}`}>
            <FontAwesomeIcon icon={toast.ok ? faCircleCheck : faCircleXmark} className="flex-shrink-0" />
            {toast.text}
            <button onClick={() => setToast(null)} className="ml-auto opacity-60 hover:opacity-100">
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>
        )}

        {/* ── KPIs ── */}
        <div className="grid-4">
          <KpiCard accent="indigo" icon={<FontAwesomeIcon icon={faMicrochip} />}
            value={total} label="Total Dispositifs"
            footer={<span>Tous enregistres</span>} />
          <KpiCard accent="emerald" icon={<FontAwesomeIcon icon={faPlugCircleCheck} />}
            value={online} label="En Ligne"
            footer={
              <span className="flex items-center gap-1.5">
                <FontAwesomeIcon icon={faCircle} className="text-emerald-500 text-[8px] animate-pulse" />
                {total > 0 ? Math.round((online / total) * 100) : 0}% connectes
              </span>
            } />
          <KpiCard accent="violet" icon={<FontAwesomeIcon icon={faWaveSquare} />}
            value={sensors} label="Capteurs Actifs"
            footer={<span>CO2 · Occupation · Bruit · RFID</span>} />
          <KpiCard accent="amber" icon={<FontAwesomeIcon icon={faGears} />}
            value={acts} label="Actionneurs"
            footer={<span>Ventilation · Lumieres · Barriere</span>} />
        </div>

        {/* ── Tableau ── */}
        <Card hover={false}>
          <CardHeader
            title="Registre Complet des Dispositifs IoT"
            icon={<FontAwesomeIcon icon={faMicrochip} className="text-[#1E40AF] text-xs" />}
            iconBg="bg-[#dbeafe]"
            action={
              <div className="flex items-center gap-2">
                <Badge variant="emerald" dot pulse>{online} en ligne</Badge>
                {offline > 0 && (
                  <Badge variant="rose">
                    <FontAwesomeIcon icon={faTriangleExclamation} className="mr-1" />
                    {offline} hors ligne
                  </Badge>
                )}
              </div>
            }
          />

          {/* Filtres */}
          <div className="px-6 py-3.5 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center gap-3 flex-wrap">
            <div className="relative flex-1 min-w-[200px]">
              <FontAwesomeIcon icon={faMagnifyingGlass}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8] text-xs" />
              <input type="text" placeholder="Rechercher un device..."
                value={search} onChange={e => setSearch(e.target.value)}
                className="smart-input pl-8 py-2 text-[13px]" />
            </div>
            <div className="relative">
              <FontAwesomeIcon icon={faFilter}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8] text-xs" />
              <select value={filterZone} onChange={e => setFilterZone(e.target.value)}
                className="smart-input pl-8 py-2 text-[13px] w-[145px] cursor-pointer">
                <option value="all">Toutes zones</option>
                <option value="zone1">Zone 1</option>
                <option value="zone2">Zone 2</option>
                <option value="zone3">Zone 3</option>
              </select>
            </div>
            <select value={filterType} onChange={e => setFilterType(e.target.value)}
              className="smart-input py-2 text-[13px] w-[145px] cursor-pointer">
              <option value="all">Tous les types</option>
              <option value="sensor">Capteurs</option>
              <option value="actuator">Actionneurs</option>
            </select>
            <button onClick={refresh} className="btn-ghost py-2 px-3 text-[13px]" title="Actualiser">
              <FontAwesomeIcon icon={faArrowsRotate} />
            </button>
            <span className="text-[12px] text-[#94A3B8] ml-auto font-medium">
              {filtered.length} resultat{filtered.length > 1 ? 's' : ''}
            </span>
          </div>

          {/* Corps tableau */}
          <div className="overflow-x-auto">
            {error ? (
              <div className="p-10 text-center">
                <FontAwesomeIcon icon={faTriangleExclamation} className="text-amber-400 text-3xl mb-3" />
                <p className="text-[13.5px] text-[#6B7280]">Impossible de charger les devices</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-10 text-center">
                <FontAwesomeIcon icon={faMagnifyingGlass} className="text-[#CBD5E1] text-3xl mb-3" />
                <p className="text-[13.5px] text-[#6B7280]">Aucun device trouve</p>
              </div>
            ) : (
              <table className="smart-table">
                <thead>
                  <tr>
                    <th>Device ID</th><th>Type</th><th>Capteur</th><th>Zone</th>
                    <th>Localisation</th><th>Capacites</th><th>Statut</th>
                    <th>MAJ</th><th style={{ width: 90 }}></th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(d => (
                    <DeviceRow
                      key={d.deviceId}
                      device={d}
                      onView={dev  => { setSelectedDev(dev); setModal('detail') }}
                      onToggle={handleToggle}
                      onDelete={dev => setDeleteTarget(dev)}
                      busy={actionLoading === d.deviceId}
                    />
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Footer tableau */}
          {filtered.length > 0 && (
            <div className="px-6 py-3 border-t border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
              <span className="text-[12px] text-[#94A3B8]">
                {filtered.length} dispositif{filtered.length > 1 ? 's' : ''}
                {(filterZone !== 'all' || filterType !== 'all' || search)
                  ? ` sur ${devices.length} total` : ''}
              </span>
              <span className="flex items-center gap-1.5 text-[12px] text-emerald-600 font-medium">
                <FontAwesomeIcon icon={faCircle} className="text-[8px] animate-pulse" />
                Polling actif · 10s
              </span>
            </div>
          )}
        </Card>

      </div>

      {/* ── Modals (en dehors de page-enter pour eviter le bug transform/fixed) ── */}
      {modal === 'create' && (
        <CreateModal
          onClose={() => setModal(null)}
          onSaved={() => { refresh(); showToast(true, 'Device enregistre avec succes !') }}
        />
      )}

      {modal === 'detail' && selectedDev && (
        <DetailModal
          device={selectedDev}
          onClose={() => { setModal(null); setSelectedDev(null) }}
        />
      )}

      {deleteTarget && (
        <ConfirmDialog
          device={deleteTarget}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteLoading}
        />
      )}
    </>
  )
}

export default DevicesPage
