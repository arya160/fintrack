import { Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'

import type { Budget } from '../types/finance'
import { formatMoney } from '../utils/format'

export default function BudgetCard({
  budget,
}: {
  budget: Budget
}) {
  const percentage = Number(
    budget.percentage ?? 0
  )

  const progress = Math.min(
    100,
    Math.max(0, percentage)
  )

  const statusColors = {
    not_set: 'bg-slate-500',
    normal: 'bg-emerald-500',
    warning: 'bg-amber-500',
    exceeded: 'bg-rose-500',
  }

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

        <Link
          to="/budgets"
          className="text-sm text-indigo-400 hover:text-indigo-300"
        >
          Manage
        </Link>

      </div>

      {budget.status === 'not_set' ? (

        <div className="py-6 text-center">

          <p className="mb-4 text-slate-400">
            No budget set for this month.
          </p>

          <Link
            to="/budgets"
            className="inline-block rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium"
          >
            Set budget
          </Link>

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

          <div className="h-3 overflow-hidden rounded-full bg-slate-800">

            <div
              className={`h-full rounded-full transition-all ${statusColors[budget.status]}`}
              style={{ width: `${progress}%` }}
            />

          </div>

          <p className={`mt-4 text-sm ${
            budget.status === 'exceeded'
              ? 'text-rose-400'
              : budget.status === 'warning'
                ? 'text-amber-400'
                : 'text-emerald-400'
          }`}>

            {budget.status === 'exceeded'
              ? `${formatMoney(
                  Math.abs(Number(budget.remaining))
                )} over budget`
              : `${formatMoney(
                  budget.remaining ?? 0
                )} remaining`}

          </p>

        </>

      )}

    </section>
  )
}