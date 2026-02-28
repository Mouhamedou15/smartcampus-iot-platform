// ============================================================
// API EVENTS — /api/events/**
// ============================================================

import apiClient from './client'
import type { ApiResponse, Event } from '@/types'

export const eventsApi = {

  // GET /api/events
  getAll: () =>
    apiClient.get<ApiResponse<Event[]>>('/api/events'),

  // GET /api/events/recent
  getRecent: () =>
    apiClient.get<ApiResponse<Event[]>>('/api/events/recent'),

  // GET /api/events/type/{eventType}
  getByType: (eventType: string) =>
    apiClient.get<ApiResponse<Event[]>>(`/api/events/type/${eventType}`),

  // GET /api/events/zone/{zone}
  getByZone: (zone: string) =>
    apiClient.get<ApiResponse<Event[]>>(`/api/events/zone/${zone}`),

  // GET /api/events/severity/{severity}
  getBySeverity: (severity: 'info' | 'warning' | 'critical') =>
    apiClient.get<ApiResponse<Event[]>>(`/api/events/severity/${severity}`),

  // GET /api/events/unprocessed
  getUnprocessed: () =>
    apiClient.get<ApiResponse<Event[]>>('/api/events/unprocessed'),

  // GET /api/events/between?start=...&end=...
  getBetween: (start: string, end: string) =>
    apiClient.get<ApiResponse<Event[]>>(
      `/api/events/between?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`
    ),

  // PATCH /api/events/{eventId}/process
  markAsProcessed: (eventId: string) =>
    apiClient.patch<ApiResponse<Event>>(`/api/events/${eventId}/process`),
}