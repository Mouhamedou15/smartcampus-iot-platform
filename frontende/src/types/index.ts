// ============================================================
// TYPES TYPESCRIPT — Miroir exact des modèles Java Spring Boot
// ============================================================

// ── ApiResponse wrapper (retourné par tous les endpoints) ──
export interface ApiResponse<T> {
    success: boolean
    message: string
    data: T
    timestamp: string
    error: string | null
  }
  
  // ── Device ──────────────────────────────────────────────────
  export interface Device {
    id: string
    deviceId: string
    type: 'sensor' | 'actuator'
    sensorType: string       // co2 | occupation | light | noise | rfid | camera | ventilation | lights | barrier
    zone: string             // zone1 | zone2 | zone3
    location: string         // ClassroomA101 | Library | Parking-Entrance
    unit: string             // ppm | lux | dB | persons | seats | %
    capabilities: string[]   // ['read'] | ['write'] | ['read','write']
    status: 'online' | 'offline' | 'error'
    registeredAt: string
    lastSeen: string
  }
  
  // ── SensorData ───────────────────────────────────────────────
  export interface SensorData {
    id: string
    deviceId: string
    value: number
    unit: string
    timestamp: string
    status: 'normal' | 'warning' | 'critical'
    zone: string
    location: string
  }
  
  // ── Event ────────────────────────────────────────────────────
  export interface Event {
    id: string
    eventType: string        // co2_alert | parking_full | library_noisy | library_filling_up | classroom_full
    deviceId: string
    zone: string
    location: string
    severity: 'info' | 'warning' | 'critical'
    timestamp: string
    description: string
    metadata: Record<string, unknown>
    processed: boolean
  }
  
  // ── Notification ─────────────────────────────────────────────
  export interface Notification {
    id: string
    userId: string
    eventId: string
    type: 'alert' | 'warning' | 'info'
    title: string
    message: string
    severity: 'info' | 'warning' | 'critical'
    sentAt: string
    read: boolean
    readAt: string | null
  }
  
  // ── Subscription ─────────────────────────────────────────────
  export interface Subscription {
    id: string
    userId: string
    eventType: string
    zone: string | null
    conditions: string[]
    createdAt: string
    active: boolean
  }
  
  // ── DTOs (pour les requêtes POST/PATCH) ──────────────────────
  export interface ActionRequest {
    deviceId: string
    action: string           // open | close | start | stop | on | off
    duration?: number
    intensity?: number
    parameters?: Record<string, unknown>
    requestedBy?: string
  }
  
  export interface DeviceRegistrationRequest {
    deviceId: string
    type: 'sensor' | 'actuator'
    sensorType?: string
    zone: string
    location: string
    unit?: string
    capabilities: string[]
    status?: string
  }
  
  export interface SubscriptionRequest {
    userId: string
    eventType: string
    zone?: string
    conditions?: string[]
    active?: boolean
  }
  
  // ── Dashboard / Overview ─────────────────────────────────────
  export interface SystemOverview {
    totalDevices: number
    onlineDevices: number
    offlineDevices: number
    devicesByZone: Record<string, number>
    devicesByType: Record<string, number>
  }
  
  export interface ZoneState {
    zone: string
    timestamp: string
    totalSensors: number
    sensors: ZoneSensor[]
  }
  
  export interface ZoneSensor {
    deviceId: string
    sensorType: string
    location: string
    value: number
    unit: string
    status: 'normal' | 'warning' | 'critical'
    timestamp: string
  }
  
  export interface DashboardData {
    zonesOverview: {
      zone1: ZoneState
      zone2: ZoneState
      zone3: ZoneState
      timestamp: string
    }
    devicesStats: SystemOverview
    activeAlerts: SensorData[]
    recentEvents: Event[]
  }
  
  export interface SystemHealth {
    status: string
    devicesOnline: number
    devicesOffline: number
    activeAlerts: number
    unprocessedEvents: number
  }
  
  // ── Scénarios (contrôle simulation MQTT) ────────────────────
  export type ScenarioKey = 'morning' | 'lunch' | 'afternoon' | 'night'
  
  export interface ScenarioCommand {
    action: 'set_scenario' | 'set_mode' | 'set_zone1_occupation' | 'set_zone2_occupation' | 'set_parking_rate' | 'get_status'
    scenario?: ScenarioKey
    mode?: 'auto' | 'manual'
    value?: number
  }
  
  // ── Navigation ───────────────────────────────────────────────
  export type PageId =
    | 'dashboard'
    | 'devices'
    | 'zone1'
    | 'zone2'
    | 'zone3'
    | 'events'
    | 'actions'
    | 'subscriptions'
    | 'notifications'
    | 'scenarios'
    | 'services'