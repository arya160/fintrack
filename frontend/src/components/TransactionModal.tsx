import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  X,
  TrendingUp,
  TrendingDown,
  LoaderCircle,
} from 'lucide-react'

import type {
  Category,
  Transaction,
  TransactionType,
  TransactionPayload,
} from '../types/finance'

import { getErrorMessage } from '../utils/errors'

interface TransactionModalProps {
  transaction: Transaction | null
  categories: Category[]
  onClose: () => void
  onSave: (data: TransactionPayload) => Promise<void>
}

const fieldClass =
  'w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500'

function getToday(): string {
  const now = new Date()

  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export default function TransactionModal({
  transaction,
  categories,
  onClose,
  onSave,
}: TransactionModalProps) {
  const [type, setType] = useState<TransactionType>(
    transaction?.type ?? 'expense',
  )

  const [amount, setAmount] = useState(
    transaction?.amount ?? '',
  )

  const [categoryId, setCategoryId] = useState(
    transaction ? String(transaction.category_id) : '',
  )

  const [date, setDate] = useState(
    transaction?.date ?? getToday(),
  )

  const [description, setDescription] = useState(
    transaction?.description ?? '',
  )

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const availableCategories = categories.filter(
    (category) => category.type === type,
  )

  function changeType(value: TransactionType) {
    setType(value)
    setCategoryId('')
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()
    setError('')

    if (
      !/^\d{1,12}(\.\d{1,2})?$/.test(amount) ||
      Number(amount) <= 0
    ) {
      setError('Enter a valid positive amount with up to two decimal places.')
      return
    }

    if (
      !availableCategories.some(
        (category) => category.id === Number(categoryId),
      )
    ) {
      setError('Please select a valid category.')
      return
    }

    setSaving(true)

    try {
      await onSave({
        type,
        amount,
        category_id: Number(categoryId),
        date,
        description: description.trim() || null,
      })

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
        aria-labelledby="transaction-modal-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >

        <header className="mb-6 flex items-start justify-between">

          <div>
            <h2
              id="transaction-modal-title"
              className="text-xl font-bold"
            >
              {transaction
                ? 'Edit transaction'
                : 'Add transaction'}
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Enter your transaction details.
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

          <div className="grid grid-cols-2 gap-3">

            <button
              type="button"
              aria-pressed={type === 'income'}
              onClick={() => changeType('income')}
              className={`flex items-center justify-center gap-2 rounded-xl border p-3 ${
                type === 'income'
                  ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                  : 'border-slate-700 text-slate-400'
              }`}
            >
              <TrendingUp size={20} />
              Income
            </button>

            <button
              type="button"
              aria-pressed={type === 'expense'}
              onClick={() => changeType('expense')}
              className={`flex items-center justify-center gap-2 rounded-xl border p-3 ${
                type === 'expense'
                  ? 'border-rose-500 bg-rose-500/10 text-rose-400'
                  : 'border-slate-700 text-slate-400'
              }`}
            >
              <TrendingDown size={20} />
              Expense
            </button>

          </div>

          <div>
            <label
              htmlFor="transaction-amount"
              className="mb-2 block text-sm"
            >
              Amount (UAH)
            </label>

            <input
              id="transaction-amount"
              type="number"
              min="0.01"
              max="999999999999.99"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0.00"
              required
              className={fieldClass}
            />
          </div>

          <div>
            <label
              htmlFor="transaction-category"
              className="mb-2 block text-sm"
            >
              Category
            </label>

            <select
              id="transaction-category"
              value={categoryId}
              onChange={(event) =>
                setCategoryId(event.target.value)
              }
              required
              className={fieldClass}
            >
              <option value="">Select category</option>

              {availableCategories.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="transaction-date"
              className="mb-2 block text-sm"
            >
              Date
            </label>

            <input
              id="transaction-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              required
              className={fieldClass}
            />
          </div>

          <div>
            <label
              htmlFor="transaction-description"
              className="mb-2 block text-sm"
            >
              Description (optional)
            </label>

            <textarea
              id="transaction-description"
              value={description}
              onChange={(event) =>
                setDescription(event.target.value)
              }
              maxLength={500}
              rows={3}
              placeholder="Transaction description"
              className={fieldClass}
            />

            <p className="mt-1 text-right text-xs text-slate-500">
              {description.length}/500
            </p>
          </div>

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
                'Save transaction'
              )}
            </button>

          </div>

        </form>

      </section>

    </div>
  )
}