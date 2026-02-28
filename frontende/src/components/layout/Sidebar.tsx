'use client'

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faGaugeHigh,
  faMicrochip,
  faChalkboardUser,
  faBookBookmark,
  faSquareParking,
  faBell,
  faSliders,
  faEnvelopeOpen,
  faClockRotateLeft,
  faServer,
  faCircle,
  faWifi,
} from '@fortawesome/free-solid-svg-icons'
import type { PageId } from '@/types'

interface NavItem {
  id: PageId
  label: string
  hint: string
  icon: typeof faGaugeHigh
  iconBg: string
  iconColor: string
  activeBg: string
  activeBorder: string
  activeBar: string
}

interface NavGroup {
  label: string
  items: NavItem[]
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Vue Globale',
    items: [
      {
        id: 'dashboard',
        label: 'Tableau de Bord',
        hint: 'Vue d\'ensemble',
        icon: faGaugeHigh,
        iconBg: 'bg-indigo-100',
        iconColor: 'text-indigo-600',
        activeBg: 'bg-indigo-50',
        activeBorder: 'border-indigo-200',
        activeBar: 'from-indigo-500 to-indigo-600',
      },
      {
        id: 'devices',
        label: 'Devices IoT',
        hint: '60 dispositifs',
        icon: faMicrochip,
        iconBg: 'bg-sky-100',
        iconColor: 'text-sky-600',
        activeBg: 'bg-sky-50',
        activeBorder: 'border-sky-200',
        activeBar: 'from-sky-500 to-sky-600',
      },
    ],
  },
  {
    label: 'Zones Campus',
    items: [
      {
        id: 'zone1',
        label: 'Salles de Cours',
        hint: '5 salles · 25 devices',
        icon: faChalkboardUser,
        iconBg: 'bg-cyan-100',
        iconColor: 'text-cyan-600',
        activeBg: 'bg-cyan-50',
        activeBorder: 'border-cyan-200',
        activeBar: 'from-cyan-500 to-cyan-600',
      },
      {
        id: 'zone2',
        label: 'Bibliothèque',
        hint: '60 places · RFID',
        icon: faBookBookmark,
        iconBg: 'bg-violet-100',
        iconColor: 'text-violet-600',
        activeBg: 'bg-violet-50',
        activeBorder: 'border-violet-200',
        activeBar: 'from-violet-500 to-violet-600',
      },
      {
        id: 'zone3',
        label: 'Parking',
        hint: '30 places · Caméra',
        icon: faSquareParking,
        iconBg: 'bg-amber-100',
        iconColor: 'text-amber-600',
        activeBg: 'bg-amber-50',
        activeBorder: 'border-amber-200',
        activeBar: 'from-amber-500 to-amber-600',
      },
    ],
  },
  {
    label: 'Services IoT',
    items: [
      {
        id: 'events',
        label: 'Événements',
        hint: 'Journal complet',
        icon: faClockRotateLeft,
        iconBg: 'bg-orange-100',
        iconColor: 'text-orange-600',
        activeBg: 'bg-orange-50',
        activeBorder: 'border-orange-200',
        activeBar: 'from-orange-500 to-orange-600',
      },
      {
        id: 'actions',
        label: 'Actions & Contrôle',
        hint: 'Actionneurs MQTT',
        icon: faSliders,
        iconBg: 'bg-teal-100',
        iconColor: 'text-teal-600',
        activeBg: 'bg-teal-50',
        activeBorder: 'border-teal-200',
        activeBar: 'from-teal-500 to-teal-600',
      },
      {
        id: 'subscriptions',
        label: 'Souscriptions',
        hint: 'Pub/Sub · Abonnements',
        icon: faEnvelopeOpen,
        iconBg: 'bg-emerald-100',
        iconColor: 'text-emerald-600',
        activeBg: 'bg-emerald-50',
        activeBorder: 'border-emerald-200',
        activeBar: 'from-emerald-500 to-emerald-600',
      },
      {
        id: 'notifications',
        label: 'Notifications',
        hint: 'Alertes temps réel',
        icon: faBell,
        iconBg: 'bg-rose-100',
        iconColor: 'text-rose-600',
        activeBg: 'bg-rose-50',
        activeBorder: 'border-rose-200',
        activeBar: 'from-rose-500 to-rose-600',
      },
    ],
  },
  {
    label: 'Système',
    items: [
      {
        id: 'scenarios',
        label: 'Scénarios',
        hint: '4 scénarios temporels',
        icon: faClockRotateLeft,
        iconBg: 'bg-purple-100',
        iconColor: 'text-purple-600',
        activeBg: 'bg-purple-50',
        activeBorder: 'border-purple-200',
        activeBar: 'from-purple-500 to-purple-600',
      },
      {
        id: 'services',
        label: 'Services API',
        hint: '51 endpoints REST',
        icon: faServer,
        iconBg: 'bg-slate-100',
        iconColor: 'text-slate-600',
        activeBg: 'bg-slate-50',
        activeBorder: 'border-slate-200',
        activeBar: 'from-slate-500 to-slate-600',
      },
    ],
  },
]

interface SidebarProps {
  activePage: PageId
  onNavigate: (page: PageId) => void
  unreadCount?: number
  open?: boolean
  onToggle?: () => void
}

export function Sidebar({ activePage, onNavigate, unreadCount = 0, open = true, onToggle }: SidebarProps) {

  return (
    <>
      {/* Overlay sombre quand sidebar ouverte (mobile-friendly) */}
      {open && (
        <div
          className="fixed inset-0 bg-black/20 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      <aside
        className={`
          flex-shrink-0 flex flex-col h-screen
          bg-[#111827] border-r border-[#E2E8F0]
          overflow-y-auto overflow-x-hidden
          z-50 relative
          transition-all duration-300 ease-in-out
          ${open ? 'w-[260px] translate-x-0' : 'w-0 -translate-x-full overflow-hidden border-r-0'}
        `}
      >
        {/* Contenu interne avec largeur fixe pour éviter le shrink */}
        <div className="w-[260px] flex flex-col h-full flex-shrink-0">

          {/* ── Logo ── */}
          <div className="px-5 py-5 border-b border-[#E2E8F0] flex items-center gap-3.5 flex-shrink-0">
            <div className="
              w-11 h-11 rounded-xl flex-shrink-0
              bg-gradient-to-br from-indigo-500 to-violet-600
              flex items-center justify-center
              shadow-[0_4px_14px_rgba(99,102,241,0.30)]
              animate-[float_4s_ease-in-out_infinite]
            ">
              <FontAwesomeIcon icon={faWifi} className="text-white text-lg" />
            </div>
            <div>
              <div className="text-[18px] font-black text-[#1E293B] tracking-tight leading-none">
                Smart<span className="text-indigo-600">Campus</span>
              </div>
              <div className="text-[11px] text-[#94A3B8] mt-1.5 tracking-wide font-medium">
                IoT Platform · M2I2S
              </div>
            </div>
          </div>

          {/* ── Live indicator ── */}
          <div className="mx-4 mt-5 mb-1 px-3.5 py-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 flex-shrink-0">
            <span className="relative flex-shrink-0">
              <FontAwesomeIcon
                icon={faCircle}
                className="text-emerald-500 text-[9px] animate-pulse"
              />
            </span>
            <div>
              <div className="text-[13px] font-bold text-emerald-700 leading-none">
                Système en ligne
              </div>
              <div className="text-[11px] text-emerald-600/70 mt-0.5">
                60 devices connectés
              </div>
            </div>
          </div>

          {/* ── Navigation ── */}
          <nav className="flex-1 px-3 py-5 space-y-6">
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                {/* Label groupe */}
                <div className="px-3 mb-3 text-[10.5px] font-bold tracking-[1.4px] uppercase text-[#94A3B8]">
                  {group.label}
                </div>

                {/* Items */}
                <div className="space-y-1.5">
                  {group.items.map((item) => {
                    const isActive = activePage === item.id
                    const hasNotif = item.id === 'notifications' && unreadCount > 0

                    return (
                      <button
                        key={item.id}
                        onClick={() => onNavigate(item.id)}
                        className={`
                          w-full flex items-center gap-3 px-3 py-3
                          rounded-xl cursor-pointer transition-all duration-150
                          text-left relative group
                          ${isActive
                            ? `${item.activeBg} border ${item.activeBorder} shadow-sm`
                            : 'hover:bg-white/70 border border-transparent'
                          }
                        `}
                      >
                        {/* Barre active */}
                        {isActive && (
                          <span className={`
                            absolute left-0 top-1/4 bottom-1/4
                            w-[3px] rounded-r-full
                            bg-gradient-to-b ${item.activeBar}
                          `} />
                        )}

                        {/* Icône colorée */}
                        <div className={`
                          w-10 h-10 rounded-xl flex items-center justify-center
                          text-sm flex-shrink-0 transition-all duration-150
                          ${item.iconBg} ${item.iconColor}
                        `}>
                          <FontAwesomeIcon icon={item.icon} />
                        </div>

                        {/* Texte */}
                        <div className="flex-1 min-w-0">
                          <div className={`
                            text-[13px] font-semibold leading-none truncate
                            transition-colors duration-150
                            ${isActive ? 'text-[#1E293B]' : 'text-[#475569] group-hover:text-[#1E293B]'}
                          `}>
                            {item.label}
                          </div>
                          <div className={`text-[11px] mt-1.5 truncate ${isActive ? 'text-[#64748B]' : 'text-[#94A3B8]'}`}>
                            {item.hint}
                          </div>
                        </div>

                        {/* Badge notifications */}
                        {hasNotif && (
                          <span className="
                            flex-shrink-0 min-w-[20px] h-[20px] px-1.5
                            bg-rose-500 text-white text-[10px] font-bold
                            rounded-full flex items-center justify-center
                          ">
                            {unreadCount > 9 ? '9+' : unreadCount}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* ── Footer ── */}
          <div className="px-4 py-4 border-t border-[#E2E8F0] flex-shrink-0">
            <div className="flex items-center gap-3 px-3 py-3 rounded-xl border border-[#E2E8F0] bg-white/60">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center flex-shrink-0">
                <FontAwesomeIcon icon={faServer} className="text-indigo-600 text-xs" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-[#64748B] leading-none">
                  Spring Boot · MongoDB
                </div>
                <div className="text-[11px] mt-1 font-medium text-emerald-600">
                  Backend connecté
                </div>
              </div>
            </div>
          </div>

        </div>
      </aside>
    </>
  )
}

export default Sidebar
