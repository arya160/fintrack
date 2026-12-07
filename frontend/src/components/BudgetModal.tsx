import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  X,
  Wallet,
  LoaderCircle,
} from 'lucide-react'

import type { Budget } from '../types/finance'

import { formatMoney } from '../utils/format'
import { getErrorMessage } from '../utils/errors'

interface BudgetModalProps {
  budget: Budget
  onClose: () => void
  onSave: (amount: string) => Promise<void>
}

export default function BudgetModal({
  budget,
  onClose,
  onSave,
}: BudgetModalProps) {
  const [amount, setAmount] = useState(
    budget.amount ?? '',
  )

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const monthLabel = new Date(
    budget.year,
    budget.month - 1,
    1,
  ).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()
    setError('')

    if (
      !/^\d{1,12}(\.\d{1,2})?$/.test(amount) ||
      Number(amount) <= 0
    ) {
      setError(
        'Enter a valid positive amount with up to two decimal places.',
      )
      return
    }

    setSaving(true)

    try {
      await onSave(amount)
      onClose()
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">

      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="budget-modal-title"
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >

        <header className="mb-6 flex items-start justify-between">

          <div>
            <h2
              id="budget-modal-title"
              className="text-xl font-bold"
            >
              {budget.id === null
                ? 'Set monthly budget'
                : 'Edit monthly budget'}
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {monthLabel}
            </p>
          </div>

          <button
            onClick={onClose}
            disabled={saving}
            aria-label="Close dialog"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800"
          >
            <X size={20} />
          </button>

        </header>

        <form
          onSubmit={handleSubmit}
          className="space-y-5"
        >

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300"
            >
              {error}
            </div>
          )}

          <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-950/50 p-4">

            <div className="rounded-xl bg-indigo-500/10 p-3 text-indigo-400">
              <Wallet size={22} />
            </div>

            <div>
              <p className="text-sm text-slate-400">
                Already spent this month
              </p>

              <p className="mt-1 text-xl font-semibold">
                {formatMoney(budget.spent)}
              </p>
            </div>

          </div>

          <div>

            <label
              htmlFor="budget-amount"
              className="mb-2 block text-sm"
            >
              Budget amount (UAH)
            </label>

            <input
              id="budget-amount"
              type="number"
              min="0.01"
              max="999999999999.99"
              step="0.01"
              value={amount}
              onChange={(event) =>
                setAmount(event.target.value)
              }
              placeholder="10000.00"
              required
              disabled={saving}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500"
            />

            <p className="mt-2 text-xs text-slate-500">
              Set the maximum amount you plan to spend
              during this month.
            </p>

          </div>

          {Number(amount) > 0 &&
            Number(amount) < Number(budget.spent) && (

              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-300">
                Your expenses already exceed this budget.
              </div>

          )}

          <div className="flex gap-3 pt-2">

            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex-1 rounded-xl border border-slate-700 px-4 py-3 hover:bg-slate-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex flex-1 items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 font-medium hover:bg-indigo-500 disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle
                  size={20}
                  className="animate-spin"
                />
              ) : (
                'Save budget'
              )}
            </button>

          </div>

        </form>

      </section>

    </div>
  )
}