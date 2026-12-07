import { useEffect, useState } from 'react'

import {
  Plus,
  RefreshCw,
  LoaderCircle,
  Tags,
  TrendingUp,
  TrendingDown,
} from 'lucide-react'

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../api/categories'

import type {
  Category,
  CategoryCreatePayload,
} from '../types/finance'

import { getErrorMessage } from '../utils/errors'

import StatCard from '../components/StatCard'
import CategoryGroup from '../components/CategoryGroup'
import CategoryModal from '../components/CategoryModal'

export default function CategoriesPage() {
  const [categories, setCategories] =
    useState<Category[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [success, setSuccess] = useState('')

  const [refreshKey, setRefreshKey] = useState(0)

  const [modalOpen, setModalOpen] = useState(false)

  const [editing, setEditing] =
    useState<Category | null>(null)

  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let active = true

    async function loadCategories() {
      setLoading(true)
      setError('')

      try {
        const result = await getCategories()

        if (active) {
          setCategories(result)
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

    void loadCategories()

    return () => {
      active = false
    }
  }, [refreshKey])

  const incomeCategories = categories.filter(
    (category) => category.type === 'income',
  )

  const expenseCategories = categories.filter(
    (category) => category.type === 'expense',
  )

  function refresh() {
    setRefreshKey((value) => value + 1)
  }

  function openCreate() {
    setEditing(null)
    setActionError('')
    setSuccess('')
    setModalOpen(true)
  }

  function openEdit(category: Category) {
    setEditing(category)
    setActionError('')
    setSuccess('')
    setModalOpen(true)
  }

  async function handleSave(
    data: CategoryCreatePayload,
  ) {
    if (editing) {
      await updateCategory(editing.id, {
        name: data.name,
      })

      setSuccess('Category updated successfully.')

    } else {
      await createCategory(data)

      setSuccess('Category created successfully.')
    }

    refresh()
  }

  async function handleDelete(category: Category) {
    if (deleting) return

    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`,
    )

    if (!confirmed) return

    setDeleting(true)
    setActionError('')
    setSuccess('')

    try {
      await deleteCategory(category.id)

      setSuccess('Category deleted successfully.')

      refresh()

    } catch (error) {
      setActionError(getErrorMessage(error))

    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>

          <h1 className="text-3xl font-bold tracking-tight">
            Categories
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Organize your income and expenses.
          </p>

        </div>

        <div className="flex gap-3">

          <button
            onClick={refresh}
            disabled={deleting}
            aria-label="Refresh categories"
            className="rounded-xl border border-slate-800 bg-slate-900 p-3 hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw size={20} />
          </button>

          <button
            onClick={openCreate}
            disabled={loading || deleting || Boolean(error)}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold hover:bg-indigo-500 disabled:opacity-50"
          >
            <Plus size={20} />
            Add category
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

      ) : (

        <>

          <div className="grid gap-4 sm:grid-cols-3">

            <StatCard
              title="Total categories"
              value={String(categories.length)}
              icon={Tags}
            />

            <StatCard
              title="Income categories"
              value={String(incomeCategories.length)}
              icon={TrendingUp}
              variant="income"
            />

            <StatCard
              title="Expense categories"
              value={String(expenseCategories.length)}
              icon={TrendingDown}
              variant="expense"
            />

          </div>

          <CategoryGroup
            type="income"
            categories={incomeCategories}
            onEdit={openEdit}
            onDelete={(category) => {
              void handleDelete(category)
            }}
            disabled={deleting}
          />

          <CategoryGroup
            type="expense"
            categories={expenseCategories}
            onEdit={openEdit}
            onDelete={(category) => {
              void handleDelete(category)
            }}
            disabled={deleting}
          />

        </>

      )}

      {modalOpen && (
        <CategoryModal
          category={editing}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      )}

    </div>
  )
}