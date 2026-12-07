import api from './client'

import type {
  Budget,
  BudgetPayload,
} from '../types/finance'

export async function getBudget(
  month: number,
  year: number,
): Promise<Budget> {
  const response = await api.get<Budget>(
    '/budgets',
    {
      params: { month, year },
    },
  )

  return response.data
}

export async function setBudget(
  data: BudgetPayload,
): Promise<Budget> {
  const response = await api.put<Budget>(
    '/budgets',
    data,
  )

  return response.data
}

export async function deleteBudget(
  month: number,
  year: number,
): Promise<void> {
  await api.delete('/budgets', {
    params: { month, year },
  })
}