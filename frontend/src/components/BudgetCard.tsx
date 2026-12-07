import {
  Wallet,
  Pencil,
  Trash2,
  Plus,
} from 'lucide-react'

import { Link } from 'react-router-dom'

import type {
  Budget,
  BudgetStatus,
} from '../types/finance'

import { formatMoney } from '../utils/format'

interface BudgetCardProps {
  budget: Budget
  onEdit?: () => void
  onDelete?: () => void
  disabled?: boolean
}

const statusColors: Record<BudgetStatus, string> = {
  not_set: 'bg-slate-500',
  normal: 'bg-emerald-500',
  warning: 'bg-amber-500',
  exceeded: 'bg-rose-500',
}

const statusLabels: Record<BudgetStatus, string> = {
  not_set: 'Not set',
  normal: 'On track',
  warning: 'Near limit',
  exceeded: 'Exceeded',
}

const statusTextColors: Record<BudgetStatus, string> = {
  not_set: 'text-slate-400',
  normal: 'text-emerald-400',
  warning: 'text-amber-400',
  exceeded: 'text-rose-400',
}

export default function BudgetCard({
  budget,
  onEdit,
  onDelete,
  disabled = false,
}: BudgetCardProps) {
  const percentage = Number(
    budget.percentage ?? 0,
  )

  const progress = Math.min(
    100,
    Math.max(0, percentage),
  )

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

      <div className="mb-6 flex items-center justify-between">

        <h2 className="flex items-center gap-2 font-semibold">

          <Wallet
            size={20}
            className="text-indigo-400"
          />

          Monthly budget

        </h2>

        {onEdit ? (

          <span className={`text-sm font-medium ${
            statusTextColors[budget.status]
          }`}>
            {statusLabels[budget.status]}
          </span>

        ) : (

          <Link
            to={`/budgets?month=${budget.month}&year=${budget.year}`}
            className="text-sm text-indigo-400 hover:text-indigo-300"
          >
            Manage
          </Link>

        )}

      </div>

      {budget.status === 'not_set' ? (

        <div className="py-6 text-center">

          <p className="mb-2 text-slate-400">
            No budget set for this month.
          </p>

          <p className="mb-5 text-sm text-slate-500">
            Current expenses: {formatMoney(budget.spent)}
          </p>

          {onEdit ? (

            <button
              onClick={onEdit}
              disabled={disabled}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium hover:bg-indigo-500 disabled:opacity-50"
            >
              <Plus size={18} />
              Set budget
            </button>

          ) : (

            <Link
              to={`/budgets?month=${budget.month}&year=${budget.year}`}
              className="inline-block rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium"
            >
              Set budget
            </Link>

          )}

        </div>

      ) : (

        <>

          <p className="mb-1 text-3xl font-bold">
            {formatMoney(budget.spent)}
          </p>

          <p className="text-sm text-slate-400">
            of {formatMoney(budget.amount ?? 0)}
          </p>

          <div className="mb-2 mt-6 flex justify-between text-sm">

            <span className="text-slate-400">
              Budget used
            </span>

            <span className="font-semibold">
              {percentage.toFixed(2)}%
            </span>

          </div>

          <div
            role="progressbar"
            aria-label="Budget used"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progress}
            aria-valuetext={`${percentage.toFixed(2)}%`}
            className="h-3 overflow-hidden rounded-full bg-slate-800"
          >

            <div
              className={`h-full rounded-full transition-all ${
                statusColors[budget.status]
              }`}
              style={{ width: `${progress}%` }}
            />

          </div>

          <p className={`mt-4 text-sm ${
            statusTextColors[budget.status]
          }`}>

            {budget.status === 'exceeded'
              ? `${formatMoney(
                  Math.abs(Number(budget.remaining)),
                )} over budget`
              : `${formatMoney(
                  budget.remaining ?? 0,
                )} remaining`}

          </p>

          {onEdit && (

            <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-800 pt-5">

              <button
                onClick={onEdit}
                disabled={disabled}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium hover:bg-indigo-500 disabled:opacity-50"
              >
                <Pencil size={17} />
                Edit budget
              </button>

              {onDelete && (

                <button
                  onClick={onDelete}
                  disabled={disabled}
                  className="flex items-center justify-center gap-2 rounded-xl border border-rose-500/30 px-5 py-3 text-sm text-rose-400 hover:bg-rose-500/10 disabled:opacity-50"
                >
                  <Trash2 size={17} />
                  Delete budget
                </button>

              )}

            </div>

          )}

        </>

      )}

    </section>
  )
}