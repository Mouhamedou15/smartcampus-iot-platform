// ============================================================
// API DATA — /api/data/**
// ============================================================

import apiClient from './client'
import type { ApiResponse, SensorData, ZoneState } from '@/types'

export const dataApi = {

  // GET /api/data/{deviceId}/latest?limit=10
  getLatest: (deviceId: string, limit = 10) =>
    apiClient.get<ApiResponse<SensorData[]>>(
      `/api/data/${deviceId}/latest?limit=${limit}`
    ),

  // GET /api/data/{deviceId}/last
  getLast: (deviceId: string) =>
    apiClient.get<ApiResponse<SensorData>>(`/api/data/${deviceId}/last`),

  // GET /api/data/{deviceId}/history?start=...&end=...
  getHistory: (deviceId: string, start: string, end: string) =>
    apiClient.get<ApiResponse<SensorData[]>>(
      `/api/data/${deviceId}/history?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`
    ),

  // GET /api/data/zone/{zone}
  getByZone: (zone: string) =>
    apiClient.get<ApiResponse<SensorData[]>>(`/api/data/zone/${zone}`),

  // GET /api/data/zone/{zone}/current
  getCurrentZoneState: (zone: string) =>
    apiClient.get<ApiResponse<ZoneState>>(`/api/data/zone/${zone}/current`),

  // GET /api/data/overview
  getOverview: () =>
    apiClient.get<ApiResponse<{
      zone1: ZoneState
      zone2: ZoneState
      zone3: ZoneState
      timestamp: string
    }>>('/api/data/overview'),

  // GET /api/data/{deviceId}/average?start=...&end=...
  getAverage: (deviceId: string, start: string, end: string) =>
    apiClient.get<ApiResponse<number>>(
      `/api/data/${deviceId}/average?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`
    ),

  // GET /api/data/alerts
  getAlerts: () =>
    apiClient.get<ApiResponse<SensorData[]>>('/api/data/alerts'),

  // GET /api/data/status/{status}
  getByStatus: (status: 'normal' | 'warning' | 'critical') =>
    apiClient.get<ApiResponse<SensorData[]>>(`/api/data/status/${status}`),
}