'use client'

import { useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBars,
  faXmark,
  faBell,
  faRotate,
} from '@fortawesome/free-solid-svg-icons'

interface TopbarProps {
  pageTitle: string
  pageSubtitle: string
  unreadCount?: number
  onNotifClick?: () => void
  onRefresh?: () => void
  lastUpdate?: Date | null
  sidebarOpen?: boolean
  onToggleSidebar?: () => void
}

export function Topbar({
  pageTitle,
  pageSubtitle,
  unreadCount = 0,
  onNotifClick,
  onRefresh,
  lastUpdate,
  sidebarOpen = true,
  onToggleSidebar,
}: TopbarProps) {
  const [refreshing, setRefreshing] = useState(false)

  const handleRefresh = async () => {
    if (refreshing) return
    setRefreshing(true)
    onRefresh?.()
    setTimeout(() => setRefreshing(false), 1000)
  }

  return (
    <header className="
      h-[72px] flex-shrink-0 flex items-center px-6 gap-4
      bg-white border-b border-[#E5E7EB]
      shadow-[0_1px_6px_rgba(0,0,0,0.06)]
    ">
      {/* Bouton hamburger — toggle sidebar */}
      <button
        onClick={onToggleSidebar}
        className="
          w-10 h-10 rounded-xl flex items-center justify-center
          bg-[#F1F5F9] border border-[#E5E7EB]
          text-[#475569] hover:text-indigo-600
          hover:bg-indigo-50 hover:border-indigo-200
          transition-all duration-150 flex-shrink-0
        "
        title={sidebarOpen ? 'Masquer le menu' : 'Afficher le menu'}
      >
        <FontAwesomeIcon
          icon={sidebarOpen ? faXmark : faBars}
          className="text-[16px]"
        />
      </button>

      {/* Titre page */}
      <div className="flex-1 min-w-0">
        <h2
          className="text-[19px] font-black text-[#0F172A] tracking-tight leading-none"
          dangerouslySetInnerHTML={{ __html: pageTitle }}
        />
        <p className="text-[13px] text-[#6B7280] mt-1 truncate font-medium">
          {pageSubtitle}
        </p>
      </div>

      {/* Chips droite */}
      <div className="flex items-center gap-3 flex-shrink-0">

        {/* Dernière MAJ */}
        {lastUpdate && (
          <div className="text-[11.5px] text-[#9CA3AF] font-medium hidden xl:block">
            MAJ {lastUpdate.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
        )}

        {/* Refresh */}
        <button
          onClick={handleRefresh}
          className="
            w-10 h-10 rounded-xl flex items-center justify-center
            bg-[#F1F5F9] border border-[#E5E7EB]
            text-[#6B7280] hover:text-[#1E40AF]
            hover:bg-[#dbeafe] transition-all duration-150
          "
          title="Actualiser"
        >
          <FontAwesomeIcon
            icon={faRotate}
            className={`text-[15px] ${refreshing ? 'animate-spin' : ''}`}
          />
        </button>

        {/* Notifications */}
        <button
          onClick={onNotifClick}
          className="
            relative w-10 h-10 rounded-xl flex items-center justify-center
            bg-[#F1F5F9] border border-[#E5E7EB]
            text-[#6B7280] hover:text-[#1E40AF]
            hover:bg-[#dbeafe] hover:border-[#bfdbfe]
            transition-all duration-150
          "
          title="Notifications"
        >
          <FontAwesomeIcon icon={faBell} className="text-[15px]" />
          {unreadCount > 0 && (
            <span className="
              absolute -top-1 -right-1
              min-w-[18px] h-[18px] px-1
              bg-rose-500 text-white text-[10px] font-bold
              rounded-full flex items-center justify-center
              border-2 border-white
            ">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  )
}

export default Topbar
