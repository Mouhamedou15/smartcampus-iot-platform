// ============================================================
// API SUBSCRIPTIONS — /api/events/subscriptions/**
// ============================================================

import apiClient from './client'
import type { ApiResponse, Subscription, SubscriptionRequest } from '@/types'

export const subscriptionsApi = {

  // POST /api/events/subscriptions
  create: (body: SubscriptionRequest) =>
    apiClient.post<ApiResponse<Subscription>>(
      '/api/events/subscriptions',
      body
    ),

  // GET /api/events/subscriptions/{userId}
  getByUser: (userId: string) =>
    apiClient.get<ApiResponse<Subscription[]>>(
      `/api/events/subscriptions/${userId}`
    ),

  // GET /api/events/subscriptions/{userId}/active
  getActiveByUser: (userId: string) =>
    apiClient.get<ApiResponse<Subscription[]>>(
      `/api/events/subscriptions/${userId}/active`
    ),

  // DELETE /api/events/subscriptions/{subscriptionId}
  delete: (subscriptionId: string) =>
    apiClient.delete<ApiResponse<void>>(
      `/api/events/subscriptions/${subscriptionId}`
    ),

  // PATCH /api/events/subscriptions/{subscriptionId}/toggle?active=true
  toggle: (subscriptionId: string, active: boolean) =>
    apiClient.patch<ApiResponse<Subscription>>(
      `/api/events/subscriptions/${subscriptionId}/toggle?active=${active}`
    ),
}