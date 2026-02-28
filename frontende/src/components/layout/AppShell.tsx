'use client'

import { useState } from 'react'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { useNotifications } from '@/lib/hooks/useNotifications'
import type { PageId } from '@/types'

const PAGE_META: Record<PageId, { title: string; subtitle: string }> = {
  dashboard:     { title: 'Tableau de <b style="color:#818cf8">Bord</b>',          subtitle: 'Vue d\'ensemble globale · Toutes zones · Données temps réel' },
  devices:       { title: 'Devices <b style="color:#818cf8">IoT</b>',              subtitle: 'Registre · 60 dispositifs connectés · Découverte & monitoring' },
  zone1:         { title: 'Zone 1 — <b style="color:#38bdf8">Salles de Cours</b>', subtitle: '5 salles · CO₂ · Occupation · Lumière · Ventilation · Éclairage' },
  zone2:         { title: 'Zone 2 — <b style="color:#a78bfa">Bibliothèque</b>',    subtitle: '60 places · Occupation · Niveau sonore · Flux RFID temps réel' },
  zone3:         { title: 'Zone 3 — <b style="color:#fbbf24">Parking</b>',         subtitle: '30 places · Caméra OCR · Barrière automatique · Temps réel' },
  events:        { title: 'Journal des <b style="color:#818cf8">Événements</b>',   subtitle: 'Historique complet · Filtres · Traitement & résolution' },
  actions:       { title: 'Actions & <b style="color:#818cf8">Contrôle</b>',       subtitle: 'Commandes actionneurs · Ventilation · Lumières · Barrière · MQTT' },
  subscriptions: { title: '<b style="color:#818cf8">Souscriptions</b>',            subtitle: 'Pub/Sub · Abonnements événements · Notifications automatiques' },
  notifications: { title: 'Centre de <b style="color:#818cf8">Notifications</b>',  subtitle: 'Alertes temps réel · Messages automatiques · Gestion utilisateur' },
  scenarios:     { title: 'Moteur de <b style="color:#818cf8">Scénarios</b>',      subtitle: 'Simulation temporelle · 4 scénarios · Transitions automatiques · MQTT' },
  services:      { title: 'Services <b style="color:#818cf8">API</b>',             subtitle: 'Spring Boot · 51 endpoints REST · État des services IoT' },
}

interface AppShellProps {
  children: (activePage: PageId) => React.ReactNode
}

export function AppShell({ children }: AppShellProps) {
  const [activePage, setActivePage] = useState<PageId>('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const { unreadCount, refresh: refreshNotifs } = useNotifications()

  const meta = PAGE_META[activePage]

  const handleNavigate = (page: PageId) => {
    setActivePage(page)
    refreshNotifs()
  }

  const handleNotifClick = () => {
    setActivePage('notifications')
  }

  return (
    <div className="app-shell">
      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        unreadCount={unreadCount}
        open={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      {/* Main area */}
      <div className="main-content">
        {/* Topbar */}
        <Topbar
          pageTitle={meta.title}
          pageSubtitle={meta.subtitle}
          unreadCount={unreadCount}
          onNotifClick={handleNotifClick}
          onRefresh={refreshNotifs}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        />

        {/* Scrollable content */}
        <div className="page-scroll">
          {children(activePage)}
        </div>
      </div>
    </div>
  )
}

export default AppShell
