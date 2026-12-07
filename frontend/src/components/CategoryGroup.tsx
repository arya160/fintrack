import {
  TrendingUp,
  TrendingDown,
  Tag,
  Pencil,
  Trash2,
} from 'lucide-react'

import type {
  Category,
  TransactionType,
} from '../types/finance'

interface CategoryGroupProps {
  type: TransactionType
  categories: Category[]
  onEdit: (category: Category) => void
  onDelete: (category: Category) => void
  disabled?: boolean
}

export default function CategoryGroup({
  type,
  categories,
  onEdit,
  onDelete,
  disabled = false,
}: CategoryGroupProps) {
  const isIncome = type === 'income'

  const Icon = isIncome
    ? TrendingUp
    : TrendingDown

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

      <header className="mb-6 flex items-center justify-between">

        <h2 className={`flex items-center gap-3 font-semibold ${
          isIncome
            ? 'text-emerald-400'
            : 'text-rose-400'
        }`}>

          <Icon size={22} />

          {isIncome
            ? 'Income categories'
            : 'Expense categories'}

        </h2>

        <span className="text-sm text-slate-400">
          {categories.length} categories
        </span>

      </header>

      {categories.length === 0 ? (

        <div className="py-12 text-center">

          <Tag
            size={36}
            className="mx-auto mb-3 text-slate-600"
          />

          <p className="text-sm text-slate-400">
            No categories available.
          </p>

        </div>

      ) : (

        <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">

          {categories.map((category) => (

            <article
              key={category.id}
              className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4"
            >

              <div className={`shrink-0 rounded-xl p-3 ${
                isIncome
                  ? 'bg-emerald-500/10 text-emerald-400'
                  : 'bg-rose-500/10 text-rose-400'
              }`}>
                <Tag size={19} />
              </div>

              <span
                title={category.name}
                className="min-w-0 flex-1 truncate text-sm font-medium"
              >
                {category.name}
              </span>

              <div className="flex shrink-0 gap-1">

                <button
                  onClick={() => onEdit(category)}
                  disabled={disabled}
                  aria-label={`Edit category ${category.name}`}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-indigo-300 disabled:opacity-40"
                >
                  <Pencil size={16} />
                </button>

                <button
                  onClick={() => onDelete(category)}
                  disabled={disabled}
                  aria-label={`Delete category ${category.name}`}
                  className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400 disabled:opacity-40"
                >
                  <Trash2 size={16} />
                </button>

              </div>

            </article>

          ))}

        </div>

      )}

    </section>
  )
}