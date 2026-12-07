import api from './client'

import type {
  DashboardData,
} from '../types/finance'

export async function getDashboard(
  month: number,
  year: number,
): Promise<DashboardData> {
  const response = await api.get<DashboardData>(
    '/analytics/dashboard',
    {
      params: { month, year },
    },
  )

  return response.data
}