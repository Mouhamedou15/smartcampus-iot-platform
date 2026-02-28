'use client'

import { AppShell } from '@/components/layout/AppShell'

import { DashboardPage }     from '@/components/pages/dashboard/DashboardPage'
import { DevicesPage }       from '@/components/pages/devices/DevicesPage'
import { Zone1Page }         from '@/components/pages/zone1/Zone1Page'
import { Zone2Page }         from '@/components/pages/zone2/Zone2Page'
import { Zone3Page }         from '@/components/pages/zone3/Zone3Page'
import { EventsPage }        from '@/components/pages/events/EventsPage'
import { ActionsPage }       from '@/components/pages/actions/ActionsPage'
import { SubscriptionsPage } from '@/components/pages/subscriptions/SubscriptionsPage'
import { NotificationsPage } from '@/components/pages/notifications/NotificationsPage'
import { ScenariosPage }     from '@/components/pages/scenarios/ScenariosPage'
import { ServicesPage }      from '@/components/pages/services/ServicesPage'

import type { PageId } from '@/types'

const PAGES: Record<PageId, React.ReactNode> = {
  dashboard:     <DashboardPage />,
  devices:       <DevicesPage />,
  zone1:         <Zone1Page />,
  zone2:         <Zone2Page />,
  zone3:         <Zone3Page />,
  events:        <EventsPage />,
  actions:       <ActionsPage />,
  subscriptions: <SubscriptionsPage />,
  notifications: <NotificationsPage />,
  scenarios:     <ScenariosPage />,
  services:      <ServicesPage />,
}

export default function Home() {
  return (
    <AppShell>
      {(activePage: PageId) => PAGES[activePage]}
    </AppShell>
  )
}
