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
  TransactionType,
  CategoryCreatePayload,
} from '../types/finance'

import { getErrorMessage } from '../utils/errors'

interface CategoryModalProps {
  category: Category | null
  onClose: () => void
  onSave: (data: CategoryCreatePayload) => Promise<void>
}

export default function CategoryModal({
  category,
  onClose,
  onSave,
}: CategoryModalProps) {
  const [name, setName] = useState(
    category?.name ?? '',
  )

  const [type, setType] = useState<TransactionType>(
    category?.type ?? 'expense',
  )

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()
    setError('')

    const trimmedName = name.trim()

    if (!trimmedName || trimmedName.length > 100) {
      setError('Category name must contain 1–100 characters.')
      return
    }

    setSaving(true)

    try {
      await onSave({
        name: trimmedName,
        type,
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
        aria-labelledby="category-modal-title"
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl border border-slate-700 bg-slate-900 p-6 shadow-2xl"
      >

        <header className="mb-6 flex items-start justify-between">

          <div>
            <h2
              id="category-modal-title"
              className="text-xl font-bold"
            >
              {category
                ? 'Edit category'
                : 'Add category'}
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {category
                ? 'Update your category name.'
                : 'Create a category to organize your finances.'}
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

          <div>

            <p className="mb-2 text-sm">
              Category type
            </p>

            <div className="grid grid-cols-2 gap-3">

              <button
                type="button"
                disabled={Boolean(category) || saving}
                aria-pressed={type === 'income'}
                onClick={() => setType('income')}
                className={`flex items-center justify-center gap-2 rounded-xl border p-3 ${
                  type === 'income'
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-400'
                    : 'border-slate-700 text-slate-400'
                } disabled:cursor-not-allowed`}
              >
                <TrendingUp size={20} />
                Income
              </button>

              <button
                type="button"
                disabled={Boolean(category) || saving}
                aria-pressed={type === 'expense'}
                onClick={() => setType('expense')}
                className={`flex items-center justify-center gap-2 rounded-xl border p-3 ${
                  type === 'expense'
                    ? 'border-rose-500 bg-rose-500/10 text-rose-400'
                    : 'border-slate-700 text-slate-400'
                } disabled:cursor-not-allowed`}
              >
                <TrendingDown size={20} />
                Expense
              </button>

            </div>

            {category && (
              <p className="mt-2 text-xs text-slate-500">
                Category type cannot be changed after creation.
              </p>
            )}

          </div>

          <div>

            <label
              htmlFor="category-name"
              className="mb-2 block text-sm"
            >
              Category name
            </label>

            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="e.g. Travel"
              maxLength={100}
              disabled={saving}
              required
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500"
            />

            <p className="mt-1 text-right text-xs text-slate-500">
              {name.length}/100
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
                'Save category'
              )}
            </button>

          </div>

        </form>

      </section>

    </div>
  )
}