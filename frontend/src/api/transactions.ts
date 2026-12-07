import api from './client'

import type {
  Transaction,
  TransactionPayload,
  TransactionFilters,
} from '../types/finance'

export async function getTransactions(
  filters: TransactionFilters = {},
): Promise<Transaction[]> {
  const response = await api.get<Transaction[]>(
    '/transactions',
    { params: filters },
  )

  return response.data
}

export async function createTransaction(
  data: TransactionPayload,
): Promise<Transaction> {
  const response = await api.post<Transaction>(
    '/transactions',
    data,
  )

  return response.data
}

export async function updateTransaction(
  id: number,
  data: TransactionPayload,
): Promise<Transaction> {
  const response = await api.put<Transaction>(
    `/transactions/${id}`,
    data,
  )

  return response.data
}

export async function deleteTransaction(
  id: number,
): Promise<void> {
  await api.delete(`/transactions/${id}`)
}