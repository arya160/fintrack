import api from './client'

import type {
  DashboardData,
  AnalyticsReport,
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

export async function getAnalyticsReport(
  dateFrom: string,
  dateTo: string,
): Promise<AnalyticsReport> {
  const response = await api.get<AnalyticsReport>(
    '/analytics/report',
    {
      params: {
        date_from: dateFrom,
        date_to: dateTo,
      },
    },
  )

  return response.data
}