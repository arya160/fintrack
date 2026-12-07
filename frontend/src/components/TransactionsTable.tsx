import {
  ArrowDownLeft,
  ArrowUpRight,
  Pencil,
  Trash2,
  ReceiptText,
} from 'lucide-react'

import type {
  Transaction,
  Category,
} from '../types/finance'

import {
  formatMoney,
  formatDate,
} from '../utils/format'

interface TransactionsTableProps {
  transactions: Transaction[]
  categories: Category[]
  onEdit: (transaction: Transaction) => void
  onDelete: (transaction: Transaction) => void
}

export default function TransactionsTable({
  transactions,
  categories,
  onEdit,
  onDelete,
}: TransactionsTableProps) {
  const categoryNames = new Map(
    categories.map((category) => [
      category.id,
      category.name,
    ]),
  )

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900">

      <header className="flex items-center justify-between border-b border-slate-800 p-6">

        <h2 className="font-semibold">
          Transaction history
        </h2>

        <span className="text-sm text-slate-400">
          {transactions.length} shown
        </span>

      </header>

      {transactions.length === 0 ? (

        <div className="py-16 text-center">

          <ReceiptText
            size={40}
            className="mx-auto mb-4 text-slate-600"
          />

          <h3 className="mb-2 font-semibold">
            No transactions found
          </h3>

          <p className="text-sm text-slate-400">
            Add a transaction or change your filters.
          </p>

        </div>

      ) : (

        <div className="overflow-x-auto">

          <table className="w-full whitespace-nowrap text-left text-sm">

            <thead className="bg-slate-950/50 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800">

              {transactions.map((transaction) => {
                const isIncome =
                  transaction.type === 'income'

                const Icon = isIncome
                  ? ArrowDownLeft
                  : ArrowUpRight

                return (
                  <tr
                    key={transaction.id}
                    className="hover:bg-slate-800/40"
                  >

                    <td className="px-6 py-4">

                      <div className="flex items-center gap-3">

                        <div className={`rounded-xl p-3 ${
                          isIncome
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : 'bg-rose-500/10 text-rose-400'
                        }`}>
                          <Icon size={20} />
                        </div>

                        <div>
                          <p className="max-w-56 truncate font-medium">
                            {transaction.description ||
                              (isIncome ? 'Income' : 'Expense')}
                          </p>

                          <p className="mt-1 text-xs capitalize text-slate-500">
                            {transaction.type}
                          </p>
                        </div>

                      </div>

                    </td>

                    <td className="px-6 py-4 text-slate-300">
                      {categoryNames.get(transaction.category_id)
                        ?? 'Unknown category'}
                    </td>

                    <td className="px-6 py-4 text-slate-400">
                      {formatDate(transaction.date)}
                    </td>

                    <td className={`px-6 py-4 font-semibold ${
                      isIncome
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                    }`}>
                      {isIncome ? '+' : '−'}
                      {formatMoney(transaction.amount)}
                    </td>

                    <td className="px-6 py-4">

                      <div className="flex justify-end gap-2">

                        <button
                          onClick={() => onEdit(transaction)}
                          aria-label={`Edit transaction ${transaction.id}`}
                          className="rounded-lg p-2 text-slate-400 hover:bg-slate-700 hover:text-indigo-300"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => onDelete(transaction)}
                          aria-label={`Delete transaction ${transaction.id}`}
                          className="rounded-lg p-2 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"
                        >
                          <Trash2 size={17} />
                        </button>

                      </div>

                    </td>

                  </tr>
                )
              })}

            </tbody>

          </table>

        </div>

      )}

    </section>
  )
}