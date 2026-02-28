// ============================================================
// API DEVICES — /api/devices/**
// ============================================================

import apiClient from './client'
import type { ApiResponse, Device, DeviceRegistrationRequest, SystemOverview } from '@/types'

export const devicesApi = {

  // GET /api/devices — Tous les devices
  getAll: () =>
    apiClient.get<ApiResponse<Device[]>>('/api/devices'),

  // GET /api/devices/{deviceId}
  getById: (deviceId: string) =>
    apiClient.get<ApiResponse<Device>>(`/api/devices/${deviceId}`),

  // GET /api/devices/zone/{zone}
  getByZone: (zone: string) =>
    apiClient.get<ApiResponse<Device[]>>(`/api/devices/zone/${zone}`),

  // GET /api/devices/type/{type}
  getByType: (type: string) =>
    apiClient.get<ApiResponse<Device[]>>(`/api/devices/type/${type}`),

  // GET /api/devices/status/online
  getOnline: () =>
    apiClient.get<ApiResponse<Device[]>>('/api/devices/status/online'),

  // GET /api/devices/status/offline
  getOffline: () =>
    apiClient.get<ApiResponse<Device[]>>('/api/devices/status/offline'),

  // GET /api/devices/{deviceId}/info
  getInfo: (deviceId: string) =>
    apiClient.get<ApiResponse<Record<string, unknown>>>(`/api/devices/${deviceId}/info`),

  // GET /api/devices/stats/overview
  getOverview: () =>
    apiClient.get<ApiResponse<SystemOverview>>('/api/devices/stats/overview'),

  // POST /api/devices/register
  register: (body: DeviceRegistrationRequest) =>
    apiClient.post<ApiResponse<Device>>('/api/devices/register', body),

  // PATCH /api/devices/{deviceId}/status
  updateStatus: (deviceId: string, status: string) =>
    apiClient.patch<ApiResponse<void>>(
      `/api/devices/${deviceId}/status?status=${status}`
    ),

  // DELETE /api/devices/{deviceId}
  unregister: (deviceId: string) =>
    apiClient.delete<ApiResponse<void>>(`/api/devices/${deviceId}`),
}