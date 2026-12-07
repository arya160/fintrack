import api from './client'

import type {
  Category,
  TransactionType,
  CategoryCreatePayload,
  CategoryUpdatePayload,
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

export async function createCategory(
  data: CategoryCreatePayload,
): Promise<Category> {
  const response = await api.post<Category>(
    '/categories',
    data,
  )

  return response.data
}

export async function updateCategory(
  id: number,
  data: CategoryUpdatePayload,
): Promise<Category> {
  const response = await api.put<Category>(
    `/categories/${id}`,
    data,
  )

  return response.data
}

export async function deleteCategory(
  id: number,
): Promise<void> {
  await api.delete(`/categories/${id}`)
}