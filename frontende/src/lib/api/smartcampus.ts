// ============================================================
// API SMARTCAMPUS — /api/smartcampus/**
// ============================================================

import apiClient from './client'
import type {
  ApiResponse,
  DashboardData,
  ZoneState,
  SensorData,
  SystemHealth,
} from '@/types'

export const smartcampusApi = {

  // GET /api/smartcampus/dashboard
  getDashboard: () =>
    apiClient.get<ApiResponse<DashboardData>>('/api/smartcampus/dashboard'),

  // GET /api/smartcampus/classrooms/availability
  getClassroomsAvailability: () =>
    apiClient.get<ApiResponse<ZoneState>>(
      '/api/smartcampus/classrooms/availability'
    ),

  // GET /api/smartcampus/library/status
  getLibraryStatus: () =>
    apiClient.get<ApiResponse<ZoneState>>('/api/smartcampus/library/status'),

  // GET /api/smartcampus/parking/availability
  getParkingAvailability: () =>
    apiClient.get<ApiResponse<ZoneState>>(
      '/api/smartcampus/parking/availability'
    ),

  // GET /api/smartcampus/alerts
  getAlerts: () =>
    apiClient.get<ApiResponse<SensorData[]>>('/api/smartcampus/alerts'),

  // GET /api/smartcampus/health
  getHealth: () =>
    apiClient.get<ApiResponse<SystemHealth>>('/api/smartcampus/health'),
}