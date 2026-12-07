import {
  ArrowDownLeft,
  ArrowUpRight,
  ReceiptText,
} from 'lucide-react'

import { Link } from 'react-router-dom'

import type {
  Transaction,
} from '../types/finance'

import {
  formatMoney,
  formatDate,
} from '../utils/format'

export default function RecentTransactions({
  transactions,
}: {
  transactions: Transaction[]
}) {
  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

      <div className="mb-6 flex items-center justify-between">

        <h2 className="font-semibold">
          Recent transactions
        </h2>

        <Link
          to="/transactions"
          className="text-sm text-indigo-400"
        >
          View all
        </Link>

      </div>

      {transactions.length === 0 ? (

        <div className="py-10 text-center">

          <ReceiptText
            size={36}
            className="mx-auto mb-3 text-slate-600"
          />

          <p className="text-sm text-slate-400">
            No transactions yet.
          </p>

        </div>

      ) : (

        <div className="divide-y divide-slate-800">

          {transactions.map((transaction) => {

            const isIncome =
              transaction.type === 'income'

            const Icon = isIncome
              ? ArrowDownLeft
              : ArrowUpRight

            return (

              <div
                key={transaction.id}
                className="flex items-center gap-3 py-4"
              >

                <div className={`rounded-xl p-3 ${
                  isIncome
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'bg-rose-500/10 text-rose-400'
                }`}>
                  <Icon size={20} />
                </div>

                <div className="min-w-0 flex-1">

                  <p className="truncate text-sm font-medium">
                    {transaction.description ||
                      (isIncome ? 'Income' : 'Expense')}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {formatDate(transaction.date)}
                  </p>

                </div>

                <span className={`shrink-0 text-sm font-semibold ${
                  isIncome
                    ? 'text-emerald-400'
                    : 'text-rose-400'
                }`}>

                  {isIncome ? '+' : '−'}
                  {formatMoney(transaction.amount)}

                </span>

              </div>

            )

          })}

        </div>

      )}

    </section>
  )
}