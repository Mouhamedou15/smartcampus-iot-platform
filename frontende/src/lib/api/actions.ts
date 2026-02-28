// ============================================================
// API ACTIONS — /api/actions/**
// ============================================================

import apiClient from './client'
import type { ApiResponse, ActionRequest } from '@/types'

export const actionsApi = {

  // POST /api/actions/execute
  execute: (body: ActionRequest) =>
    apiClient.post<ApiResponse<Record<string, unknown>>>(
      '/api/actions/execute',
      body
    ),

  // POST /api/actions/ventilation?classroomId=...&duration=...
  activateVentilation: (classroomId: string, duration = 10) =>
    apiClient.post<ApiResponse<void>>(
      `/api/actions/ventilation?classroomId=${classroomId}&duration=${duration}`,
      {}
    ),

  // POST /api/actions/lights?classroomId=...&action=...&intensity=...
  controlLights: (classroomId: string, action: 'on' | 'off', intensity?: number) => {
    const params = new URLSearchParams({
      classroomId,
      action,
      ...(intensity !== undefined && { intensity: String(intensity) }),
    })
    return apiClient.post<ApiResponse<void>>(
      `/api/actions/lights?${params.toString()}`,
      {}
    )
  },

  // POST /api/actions/barrier/open?vehicleId=...
  openBarrier: (vehicleId?: string) => {
    const params = vehicleId ? `?vehicleId=${vehicleId}` : ''
    return apiClient.post<ApiResponse<void>>(
      `/api/actions/barrier/open${params}`,
      {}
    )
  },

  // POST /api/actions/barrier/close
  closeBarrier: () =>
    apiClient.post<ApiResponse<void>>('/api/actions/barrier/close', {}),
}