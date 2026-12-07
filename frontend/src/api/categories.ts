import api from './client'

import type {
  Category,
  TransactionType,
} from '../types/finance'

export async function getCategories(
  type?: TransactionType,
): Promise<Category[]> {
  const response = await api.get<Category[]>(
    '/categories',
    {
      params: { type },
    },
  )

  return response.data
}