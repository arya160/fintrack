import { useEffect, useState } from 'react'

import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Banknote,
  CalendarDays,
  ArrowLeftRight,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react'

import { getAnalyticsReport } from '../api/analytics'

import type {
  AnalyticsReport,
} from '../types/finance'

import {
  formatMoney,
  formatDate,
} from '../utils/format'

import { getErrorMessage } from '../utils/errors'

import StatCard from '../components/StatCard'
import ExpensesChart from '../components/ExpensesChart'
import BalanceChart from '../components/BalanceChart'
import CashFlowChart from '../components/CashFlowChart'

import AnalyticsFilters from '../components/AnalyticsFilters'

import {
  getCurrentMonthRange,
} from '../utils/dateRange'

import type {
  DateRange,
} from '../utils/dateRange'

export default function AnalyticsPage() {
  const [range, setRange] = useState<DateRange>(
    getCurrentMonthRange,
  )

  const [report, setReport] =
    useState<AnalyticsReport | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true

    async function loadReport() {
      setLoading(true)
      setError('')

      try {
        const result = await getAnalyticsReport(
          range.dateFrom,
          range.dateTo,
        )

        if (active) {
          setReport(result)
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

    void loadReport()

    return () => {
      active = false
    }

  }, [
    range.dateFrom,
    range.dateTo,
    refreshKey,
  ])

  function refresh() {
    setRefreshKey((value) => value + 1)
  }

  function applyRange(nextRange: DateRange) {
    setRange(nextRange)
    refresh()
  }

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Analytics
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Explore your financial activity and
            spending patterns.
          </p>
        </div>

        <button
          onClick={refresh}
          disabled={loading}
          aria-label="Refresh analytics"
          className="rounded-xl border border-slate-800 bg-slate-900 p-3 hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw size={20} />
        </button>

      </header>

      <AnalyticsFilters
        initialRange={range}
        onApply={applyRange}
        loading={loading}
      />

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
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6"
        >

          <p className="mb-4 text-rose-300">
            {error}
          </p>

          <button
            onClick={refresh}
            className="rounded-lg bg-rose-500/20 px-4 py-2 text-sm"
          >
            Try again
          </button>

        </div>

      ) : report ? (

        <>

          <div className="flex flex-wrap items-center justify-between gap-3">

            <p className="text-sm text-slate-400">
              Financial report: {' '}
              <span className="font-medium text-slate-200">
                {formatDate(report.date_from)}
                {' — '}
                {formatDate(report.date_to)}
              </span>
            </p>

            <div className="flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm text-slate-400">
              <ArrowLeftRight size={16} />

              {report.totals.transaction_count}
              {' transactions'}
            </div>

          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

            <StatCard
              title="Total income"
              value={formatMoney(
                report.totals.income,
              )}
              icon={TrendingUp}
              variant="income"
            />

            <StatCard
              title="Total expenses"
              value={formatMoney(
                report.totals.expenses,
              )}
              icon={TrendingDown}
              variant="expense"
            />

            <StatCard
              title="Net cash flow"
              value={formatMoney(
                report.totals.balance,
              )}
              icon={Wallet}
              variant={
                Number(report.totals.balance) < 0
                  ? 'expense'
                  : 'income'
              }
            />

            <StatCard
              title="Opening balance"
              value={formatMoney(
                report.opening_balance,
              )}
              icon={Banknote}
            />

            <StatCard
              title="Closing balance"
              value={formatMoney(
                report.closing_balance,
              )}
              icon={Wallet}
              variant={
                Number(report.closing_balance) < 0
                  ? 'expense'
                  : 'income'
              }
            />

            <StatCard
              title="Average daily expenses"
              value={formatMoney(
                report.average_daily_expenses,
              )}
              icon={CalendarDays}
              variant="expense"
            />

          </div>

          {report.totals.transaction_count === 0 && (

            <div className="rounded-xl border border-slate-700 bg-slate-900 p-4 text-sm text-slate-400">
              No transactions were recorded during
              the selected period.
            </div>

          )}

          <BalanceChart
            statistics={report.daily_statistics}
          />

          <CashFlowChart
            statistics={report.daily_statistics}
          />

          <ExpensesChart
            categories={report.expense_categories}
          />

        </>

      ) : null}

    </div>
  )
}