import { ListFilter, RotateCcw } from 'lucide-react'

import type {
  Category,
  TransactionFilters as Filters,
  TransactionType,
} from '../types/finance'

interface TransactionFiltersProps {
  filters: Filters
  categories: Category[]
  onChange: (filters: Filters) => void
  onReset: () => void
}

const fieldClass =
  'w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm outline-none focus:border-indigo-500'

export default function TransactionFilters({
  filters,
  categories,
  onChange,
  onReset,
}: TransactionFiltersProps) {
  const availableCategories = categories.filter(
    (category) =>
      !filters.type || category.type === filters.type,
  )

  function update(patch: Partial<Filters>) {
    onChange({
      ...filters,
      ...patch,
      offset: 0,
    })
  }

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-5">

      <div className="mb-5 flex items-center justify-between">

        <h2 className="flex items-center gap-2 font-semibold">
          <ListFilter
            size={20}
            className="text-indigo-400"
          />
          Filters
        </h2>

        <button
          onClick={onReset}
          className="flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <RotateCcw size={16} />
          Reset
        </button>

      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">

        <div>
          <label
            htmlFor="filter-type"
            className="mb-2 block text-xs text-slate-400"
          >
            Type
          </label>

          <select
            id="filter-type"
            value={filters.type ?? ''}
            onChange={(event) =>
              update({
                type: (
                  event.target.value || undefined
                ) as TransactionType | undefined,
                category_id: undefined,
              })
            }
            className={fieldClass}
          >
            <option value="">All types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="mb-2 block text-xs text-slate-400"
          >
            Category
          </label>

          <select
            id="filter-category"
            value={filters.category_id ?? ''}
            onChange={(event) =>
              update({
                category_id: event.target.value
                  ? Number(event.target.value)
                  : undefined,
              })
            }
            className={fieldClass}
          >
            <option value="">All categories</option>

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
            htmlFor="filter-date-from"
            className="mb-2 block text-xs text-slate-400"
          >
            From date
          </label>

          <input
            id="filter-date-from"
            type="date"
            value={filters.date_from ?? ''}
            onChange={(event) =>
              update({
                date_from: event.target.value || undefined,
              })
            }
            className={fieldClass}
          />
        </div>

        <div>
          <label
            htmlFor="filter-date-to"
            className="mb-2 block text-xs text-slate-400"
          >
            To date
          </label>

          <input
            id="filter-date-to"
            type="date"
            value={filters.date_to ?? ''}
            onChange={(event) =>
              update({
                date_to: event.target.value || undefined,
              })
            }
            className={fieldClass}
          />
        </div>

        <div>
          <label
            htmlFor="filter-sort"
            className="mb-2 block text-xs text-slate-400"
          >
            Sort by
          </label>

          <select
            id="filter-sort"
            value={filters.sort_by ?? 'date'}
            onChange={(event) =>
              update({
                sort_by: event.target.value as 'date' | 'amount',
              })
            }
            className={fieldClass}
          >
            <option value="date">Date</option>
            <option value="amount">Amount</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="filter-order"
            className="mb-2 block text-xs text-slate-400"
          >
            Order
          </label>

          <select
            id="filter-order"
            value={filters.order ?? 'desc'}
            onChange={(event) =>
              update({
                order: event.target.value as 'asc' | 'desc',
              })
            }
            className={fieldClass}
          >
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </div>

      </div>

    </section>
  )
}