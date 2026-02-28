// ============================================================
// API NOTIFICATIONS — /api/events/notifications/**
// ============================================================

import apiClient from './client'
import type { ApiResponse, Notification } from '@/types'

export const notificationsApi = {

  // GET /api/events/notifications/{userId}
  getAll: (userId: string) =>
    apiClient.get<ApiResponse<Notification[]>>(
      `/api/events/notifications/${userId}`
    ),

  // GET /api/events/notifications/{userId}/unread
  getUnread: (userId: string) =>
    apiClient.get<ApiResponse<Notification[]>>(
      `/api/events/notifications/${userId}/unread`
    ),

  // GET /api/events/notifications/{userId}/recent
  getRecent: (userId: string) =>
    apiClient.get<ApiResponse<Notification[]>>(
      `/api/events/notifications/${userId}/recent`
    ),

  // GET /api/events/notifications/{userId}/count
  countUnread: (userId: string) =>
    apiClient.get<ApiResponse<number>>(
      `/api/events/notifications/${userId}/count`
    ),

  // PATCH /api/events/notifications/{notificationId}/read
  markAsRead: (notificationId: string) =>
    apiClient.patch<ApiResponse<Notification>>(
      `/api/events/notifications/${notificationId}/read`
    ),

  // PATCH /api/events/notifications/{userId}/read-all
  markAllAsRead: (userId: string) =>
    apiClient.patch<ApiResponse<void>>(
      `/api/events/notifications/${userId}/read-all`
    ),

  // DELETE /api/events/notifications/{notificationId}
  delete: (notificationId: string) =>
    apiClient.delete<ApiResponse<void>>(
      `/api/events/notifications/${notificationId}`
    ),
}