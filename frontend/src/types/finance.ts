export type TransactionType = 'income' | 'expense'

export interface Category {
  id: number
  name: string
  type: TransactionType
  created_at: string
}

export interface Transaction {
  id: number
  category_id: number
  type: TransactionType
  amount: string
  date: string
  description: string | null
  created_at: string
}

export interface FinancialTotals {
  income: string
  expenses: string
  balance: string
  transaction_count: number
}

export type BudgetStatus =
  | 'not_set'
  | 'normal'
  | 'warning'
  | 'exceeded'

export interface Budget {
  id: number | null
  month: number
  year: number
  amount: string | null
  spent: string
  remaining: string | null
  percentage: string | null
  status: BudgetStatus
}

export interface ExpenseCategory {
  category_id: number
  category_name: string
  amount: string
  percentage: string
}

export interface DashboardData {
  currency: string
  total: FinancialTotals
  monthly: FinancialTotals
  budget: Budget
  expense_categories: ExpenseCategory[]
  recent_transactions: Transaction[]
}

export interface TransactionPayload {
  category_id: number
  type: TransactionType
  amount: string
  date: string
  description: string | null
}

export interface TransactionFilters {
  type?: TransactionType
  category_id?: number
  date_from?: string
  date_to?: string
  sort_by?: 'date' | 'amount'
  order?: 'asc' | 'desc'
  limit?: number
  offset?: number
}

export interface CategoryCreatePayload {
  name: string
  type: TransactionType
}

export interface CategoryUpdatePayload {
  name: string
}

export interface BudgetPayload {
  month: number
  year: number
  amount: string
}

export interface DailyStatistics {
  date: string
  income: string
  expenses: string
  balance: string
}

export interface AnalyticsReport {
  currency: string
  date_from: string
  date_to: string
  totals: FinancialTotals
  opening_balance: string
  closing_balance: string
  average_daily_expenses: string
  expense_categories: ExpenseCategory[]
  daily_statistics: DailyStatistics[]
}