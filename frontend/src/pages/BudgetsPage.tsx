import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import {
  Wallet,
  TrendingDown,
  Banknote,
  ChartPie,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  LoaderCircle,
  Info,
} from 'lucide-react'

import {
  getBudget,
  setBudget,
  deleteBudget,
} from '../api/budgets'

import type { Budget } from '../types/finance'

import { formatMoney } from '../utils/format'
import { getErrorMessage } from '../utils/errors'

import StatCard from '../components/StatCard'
import BudgetCard from '../components/BudgetCard'
import BudgetModal from '../components/BudgetModal'

export default function BudgetsPage() {
  const [searchParams, setSearchParams] =
    useSearchParams()

  const today = new Date()

  const requestedMonth = Number(
    searchParams.get('month'),
  )

  const requestedYear = Number(
    searchParams.get('year'),
  )

  const month =
    Number.isInteger(requestedMonth) &&
    requestedMonth >= 1 &&
    requestedMonth <= 12
      ? requestedMonth
      : today.getMonth() + 1

  const year =
    Number.isInteger(requestedYear) &&
    requestedYear >= 1900 &&
    requestedYear <= 9999
      ? requestedYear
      : today.getFullYear()

  const [budget, setBudgetData] =
    useState<Budget | null>(null)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [success, setSuccess] = useState('')

  const [refreshKey, setRefreshKey] = useState(0)

  const [modalOpen, setModalOpen] = useState(false)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true

    async function loadBudget() {
      setLoading(true)
      setError('')

      try {
        const result = await getBudget(month, year)

        if (active) {
          setBudgetData(result)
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

    void loadBudget()

    return () => {
      active = false
    }
  }, [month, year, refreshKey])

  const monthLabel = new Date(
    year,
    month - 1,
    1,
  ).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  function changeMonth(direction: number) {
    const nextDate = new Date(
      year,
      month - 1 + direction,
      1,
    )

    const nextYear = nextDate.getFullYear()

    if (nextYear < 1900 || nextYear > 9999) {
      return
    }

    setSuccess('')
    setActionError('')
    setBudgetData(null)

    setSearchParams({
      month: String(nextDate.getMonth() + 1),
      year: String(nextYear),
    })
  }

  function refresh() {
    setRefreshKey((value) => value + 1)
  }

  function openModal() {
    setSuccess('')
    setActionError('')
    setModalOpen(true)
  }

  async function handleSave(amount: string) {
    setBusy(true)

    try {
      const result = await setBudget({
        month,
        year,
        amount,
      })

      setBudgetData(result)

      setSuccess(
        budget?.id === null
          ? 'Budget created successfully.'
          : 'Budget updated successfully.',
      )

      refresh()

    } finally {
      setBusy(false)
    }
  }

  async function handleDelete() {
    if (busy) return

    const confirmed = window.confirm(
      `Delete the budget for ${monthLabel}?`,
    )

    if (!confirmed) return

    setBusy(true)
    setSuccess('')
    setActionError('')

    try {
      await deleteBudget(month, year)

      setSuccess('Budget deleted successfully.')

      refresh()

    } catch (error) {
      setActionError(getErrorMessage(error))

    } finally {
      setBusy(false)
    }
  }

  const currentBudget =
    budget?.month === month && budget?.year === year
      ? budget
      : null

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold tracking-tight">
            Budgets
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Plan and control your monthly spending.
          </p>

        </div>

        <div className="flex items-center gap-3">

          <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900 p-2">

            <button
              onClick={() => changeMonth(-1)}
              disabled={
                busy || modalOpen ||
                (year === 1900 && month === 1)
              }
              aria-label="Previous month"
              className="rounded-lg p-2 hover:bg-slate-800 disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>

            <span className="min-w-32 text-center text-sm font-medium">
              {monthLabel}
            </span>

            <button
              onClick={() => changeMonth(1)}
              disabled={
                busy || modalOpen ||
                (year === 9999 && month === 12)
              }
              aria-label="Next month"
              className="rounded-lg p-2 hover:bg-slate-800 disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>

          </div>

          <button
            onClick={refresh}
            disabled={busy || modalOpen}
            aria-label="Refresh budget"
            className="rounded-xl border border-slate-800 bg-slate-900 p-3 hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw size={20} />
          </button>

        </div>

      </header>

      {success && (
        <div
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-300"
        >
          {success}
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300"
        >
          {actionError}
        </div>
      )}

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

      ) : currentBudget ? (

        <>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

            <StatCard
              title="Monthly budget"
              value={
                currentBudget.amount === null
                  ? 'Not set'
                  : formatMoney(currentBudget.amount)
              }
              icon={Wallet}
            />

            <StatCard
              title="Total spent"
              value={formatMoney(currentBudget.spent)}
              icon={TrendingDown}
              variant="expense"
            />

            <StatCard
              title="Remaining budget"
              value={
                currentBudget.remaining === null
                  ? '—'
                  : formatMoney(currentBudget.remaining)
              }
              icon={Banknote}
              variant={
                currentBudget.remaining !== null &&
                Number(currentBudget.remaining) < 0
                  ? 'expense'
                  : 'income'
              }
            />

            <StatCard
              title="Budget used"
              value={
                currentBudget.percentage === null
                  ? '—'
                  : `${Number(
                      currentBudget.percentage,
                    ).toFixed(2)}%`
              }
              icon={ChartPie}
            />

          </div>

          <BudgetCard
            budget={currentBudget}
            onEdit={openModal}
            onDelete={() => {
              void handleDelete()
            }}
            disabled={busy}
          />

          <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

            <h2 className="mb-5 flex items-center gap-2 font-semibold">

              <Info
                size={20}
                className="text-indigo-400"
              />

              Understanding your budget

            </h2>

            <div className="grid gap-4 sm:grid-cols-3">

              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">

                <p className="font-medium text-emerald-400">
                  On track
                </p>

                <p className="mt-2 text-sm text-slate-400">
                  Less than 80% of your budget used.
                </p>

              </div>

              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">

                <p className="font-medium text-amber-400">
                  Near limit
                </p>

                <p className="mt-2 text-sm text-slate-400">
                  Between 80% and 100% used.
                </p>

              </div>

              <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4">

                <p className="font-medium text-rose-400">
                  Exceeded
                </p>

                <p className="mt-2 text-sm text-slate-400">
                  Expenses exceed your monthly limit.
                </p>

              </div>

            </div>

            <p className="mt-5 text-sm text-slate-500">
              Your spending is calculated automatically
              from transactions in the selected month.
              Deleting a budget does not delete any
              transactions.
            </p>

          </section>

        </>

      ) : null}

      {modalOpen && currentBudget && (

        <BudgetModal
          budget={currentBudget}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />

      )}

    </div>
  )
}