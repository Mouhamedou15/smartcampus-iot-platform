// ============================================================
// API SCENARIOS — /api/scenarios/**
// ============================================================

import apiClient from './client'
import type { ApiResponse } from '@/types'

export interface ScenarioStatus {
  currentScenario: 'morning' | 'lunch' | 'afternoon' | 'night'
  mode: 'auto' | 'manual'
  lastUpdate: string
  systemTime: string
  autoScenario: 'morning' | 'lunch' | 'afternoon' | 'night'
}

export const scenariosApi = {

  // GET /api/scenarios/status — Obtenir le statut actuel
  getStatus: () =>
    apiClient.get<ApiResponse<ScenarioStatus>>('/api/scenarios/status'),

  // POST /api/scenarios/set — Définir un scénario manuellement
  setScenario: (scenario: 'morning' | 'lunch' | 'afternoon' | 'night') =>
    apiClient.post<ApiResponse<{ scenario: string; mode: string; timestamp: string }>>(
      '/api/scenarios/set',
      { scenario }
    ),

  // POST /api/scenarios/mode — Changer le mode (auto/manual)
  setMode: (mode: 'auto' | 'manual') =>
    apiClient.post<ApiResponse<{ mode: string; currentScenario: string; timestamp: string }>>(
      '/api/scenarios/mode',
      { mode }
    ),
}