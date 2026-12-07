import { useEffect, useState } from 'react'

import {
  Plus,
  RefreshCw,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

import {
  getTransactions,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from '../api/transactions'

import { getCategories } from '../api/categories'

import type {
  Transaction,
  Category,
  TransactionPayload,
  TransactionFilters as Filters,
} from '../types/finance'

import { getErrorMessage } from '../utils/errors'

import TransactionModal from '../components/TransactionModal'
import TransactionFilters from '../components/TransactionFilters'
import TransactionsTable from '../components/TransactionsTable'

const PAGE_SIZE = 10

const defaultFilters: Filters = {
  sort_by: 'date',
  order: 'desc',
  offset: 0,
}

export default function TransactionsPage() {
  const [transactions, setTransactions] =
    useState<Transaction[]>([])

  const [categories, setCategories] =
    useState<Category[]>([])

  const [filters, setFilters] =
    useState<Filters>(defaultFilters)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [success, setSuccess] = useState('')
  const [hasNextPage, setHasNextPage] = useState(false)

  const [refreshKey, setRefreshKey] = useState(0)

  const [modalOpen, setModalOpen] = useState(false)

  const [editing, setEditing] =
    useState<Transaction | null>(null)

  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    let active = true

    async function loadData() {
      setLoading(true)
      setError('')

      try {
        if (
          filters.date_from &&
          filters.date_to &&
          filters.date_from > filters.date_to
        ) {
          throw new Error('Invalid date range')
        }

        const [transactionData, categoryData] =
          await Promise.all([
            getTransactions({
              ...filters,
              limit: PAGE_SIZE + 1,
            }),
            getCategories(),
          ])

        if (active) {
          setTransactions(
            transactionData.slice(0, PAGE_SIZE),
          )

          setHasNextPage(
            transactionData.length > PAGE_SIZE,
          )

          setCategories(categoryData)
        }

      } catch (error) {
        if (active) {
          setError(
            error instanceof Error &&
            error.message === 'Invalid date range'
              ? error.message
              : getErrorMessage(error),
          )
        }

      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void loadData()

    return () => {
      active = false
    }
  }, [filters, refreshKey])

  function refresh() {
    setRefreshKey((value) => value + 1)
  }

  function openCreate() {
    setEditing(null)
    setActionError('')
    setSuccess('')
    setModalOpen(true)
  }

  function openEdit(transaction: Transaction) {
    setEditing(transaction)
    setActionError('')
    setSuccess('')
    setModalOpen(true)
  }

  async function handleSave(data: TransactionPayload) {
    if (editing) {
      await updateTransaction(editing.id, data)
      setSuccess('Transaction updated successfully.')
    } else {
      await createTransaction(data)
      setSuccess('Transaction created successfully.')
    }

    setFilters((current) => ({
      ...current,
      offset: 0,
    }))

    refresh()
  }

  async function handleDelete(transaction: Transaction) {
    if (deleting) return

    const confirmed = window.confirm(
      'Are you sure you want to delete this transaction?',
    )

    if (!confirmed) return

    setDeleting(true)
    setActionError('')
    setSuccess('')

    try {
      await deleteTransaction(transaction.id)

      setSuccess('Transaction deleted successfully.')

      setFilters((current) => ({
        ...current,
        offset: 0,
      }))

      refresh()

    } catch (error) {
      setActionError(getErrorMessage(error))

    } finally {
      setDeleting(false)
    }
  }

  const currentOffset = filters.offset ?? 0

  const currentPage =
    Math.floor(currentOffset / PAGE_SIZE) + 1

  return (
    <div className="space-y-6">

      <header className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Transactions
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage your income and expenses.
          </p>
        </div>

        <div className="flex gap-3">

          <button
            onClick={refresh}
            aria-label="Refresh transactions"
            className="rounded-xl border border-slate-800 bg-slate-900 p-3 hover:bg-slate-800"
          >
            <RefreshCw size={20} />
          </button>

          <button
            onClick={openCreate}
            disabled={loading || categories.length === 0}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold hover:bg-indigo-500 disabled:opacity-50"
          >
            <Plus size={20} />
            Add transaction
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

      <TransactionFilters
        filters={filters}
        categories={categories}
        onChange={setFilters}
        onReset={() => setFilters({ ...defaultFilters })}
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
          <p className="mb-4 text-rose-300">{error}</p>

          <button
            onClick={refresh}
            className="rounded-lg bg-rose-500/20 px-4 py-2 text-sm"
          >
            Try again
          </button>
        </div>

      ) : (

        <>

          <TransactionsTable
            transactions={transactions}
            categories={categories}
            onEdit={openEdit}
            onDelete={(transaction) => {
              void handleDelete(transaction)
            }}
          />

          <div className="flex items-center justify-between">

            <span className="text-sm text-slate-400">
              Page {currentPage}
            </span>

            <div className="flex gap-2">

              <button
                disabled={currentOffset === 0 || deleting}
                onClick={() =>
                  setFilters((current) => ({
                    ...current,
                    offset: Math.max(
                      0,
                      (current.offset ?? 0) - PAGE_SIZE,
                    ),
                  }))
                }
                aria-label="Previous page"
                className="rounded-xl border border-slate-800 bg-slate-900 p-3 hover:bg-slate-800 disabled:opacity-30"
              >
                <ChevronLeft size={20} />
              </button>

              <button
                disabled={!hasNextPage || deleting}
                onClick={() =>
                  setFilters((current) => ({
                    ...current,
                    offset: (current.offset ?? 0) + PAGE_SIZE,
                  }))
                }
                aria-label="Next page"
                className="rounded-xl border border-slate-800 bg-slate-900 p-3 hover:bg-slate-800 disabled:opacity-30"
              >
                <ChevronRight size={20} />
              </button>

            </div>

          </div>

        </>

      )}

      {modalOpen && (
        <TransactionModal
          transaction={editing}
          categories={categories}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      )}

    </div>
  )
}