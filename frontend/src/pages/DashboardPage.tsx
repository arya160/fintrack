import { useEffect, useState } from 'react'

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react'

import { getDashboard } from '../api/analytics'

import type {
  DashboardData,
} from '../types/finance'

import { getErrorMessage } from '../utils/errors'

import {
  formatMoney,
  formatMonth,
} from '../utils/format'

import StatCard from '../components/StatCard'
import BudgetCard from '../components/BudgetCard'
import ExpensesChart from '../components/ExpensesChart'
import RecentTransactions from '../components/RecentTransactions'

export default function DashboardPage() {
  const [period, setPeriod] = useState(() => {
    const now = new Date()

    return {
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    }
  })

  const [data, setData] =
    useState<DashboardData | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      setLoading(true)
      setError('')

      try {
        const result = await getDashboard(
          period.month,
          period.year,
        )

        if (active) {
          setData(result)
        }
      } catch (error) {
        if (active) {
          setError(getErrorMessage(error))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void loadDashboard()

    return () => {
      active = false
    }
  }, [
    period.month,
    period.year,
    refreshKey,
  ])

  function changeMonth(direction: number) {
    setPeriod((current) => {
      const date = new Date(
        current.year,
        current.month - 1 + direction,
        1,
      )

      return {
        month: date.getMonth() + 1,
        year: date.getFullYear(),
      }
    })
  }

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold tracking-tight">
            Dashboard
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Overview of your personal finances.
          </p>

        </div>

        <div className="flex items-center gap-3">

          <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 p-2">

            <button
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="rounded-lg p-2 hover:bg-slate-800"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="min-w-32 text-center text-sm font-medium">
              {formatMonth(
                period.month,
                period.year
              )}
            </span>

            <button
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="rounded-lg p-2 hover:bg-slate-800"
            >
              <ChevronRight size={18} />
            </button>

          </div>

          <button
            onClick={() =>
              setRefreshKey((value) => value + 1)
            }
            aria-label="Refresh dashboard"
            className="rounded-xl border border-slate-800 bg-slate-900 p-3 hover:bg-slate-800"
          >
            <RefreshCw size={20} />
          </button>

        </div>

      </header>

      {loading ? (

        <div className="flex h-64 items-center justify-center">

          <LoaderCircle
            size={32}
            className="animate-spin text-indigo-400"
          />

        </div>

      ) : error ? (

        <div
          role="alert"
          className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6"
        >

          <p className="mb-4 text-rose-300">
            {error}
          </p>

          <button
            onClick={() =>
              setRefreshKey((value) => value + 1)
            }
            className="rounded-lg bg-rose-500/20 px-4 py-2 text-sm"
          >
            Try again
          </button>

        </div>

      ) : data ? (

        <>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
                title="Total balance"
                value={formatMoney(data.total.balance)}
                icon={Wallet}
            />

            <StatCard
                title="Monthly income"
                value={formatMoney(data.monthly.income)}
                icon={TrendingUp}
                variant="income"
            />

            <StatCard
                title="Monthly expenses"
                value={formatMoney(data.monthly.expenses)}
                icon={TrendingDown}
                variant="expense"
            />

            <StatCard
                title="Monthly transactions"
                value={String(data.monthly.transaction_count)}
                icon={ArrowLeftRight}
            />

          </div>

          <div className="grid gap-6 xl:grid-cols-2">

            <ExpensesChart
              categories={data.expense_categories}
            />

            <BudgetCard budget={data.budget} />

          </div>

          <RecentTransactions
            transactions={data.recent_transactions}
          />

        </>

      ) : null}

    </div>
  )
}