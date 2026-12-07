import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import type {
  ExpenseCategory,
} from '../types/finance'

import { formatMoney } from '../utils/format'

const COLORS = [
  '#818cf8',
  '#2dd4bf',
  '#fbbf24',
  '#f472b6',
  '#38bdf8',
  '#a78bfa',
  '#34d399',
  '#fb7185',
  '#94a3b8',
]

export default function ExpensesChart({
  categories,
}: {
  categories: ExpenseCategory[]
}) {
  const data = categories.map((category) => ({
    name: category.category_name,
    value: Number(category.amount),
    percentage: category.percentage,
  }))

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

      <h2 className="mb-4 font-semibold">
        Expenses by category
      </h2>

      {data.length === 0 ? (

        <div className="flex h-60 items-center justify-center text-sm text-slate-400">
          No expenses for this period.
        </div>

      ) : (

        <>

          <div className="h-56 w-full">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <PieChart>

                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                  stroke="none"
                >

                  {data.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}

                </Pie>

                <Tooltip
                  formatter={(value) =>
                    formatMoney(Number(value ?? 0))
                  }
                  contentStyle={{
                    backgroundColor: '#1e293b',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#f8fafc',
                  }}
                  itemStyle={{
                    color: '#f8fafc',
                  }}
                />

              </PieChart>

            </ResponsiveContainer>

          </div>

          <div className="space-y-3">

            {data.map((item, index) => (

              <div
                key={item.name}
                className="flex items-center gap-3 text-sm"
              >

                <span
                  className="h-3 w-3 shrink-0 rounded-full"
                  style={{
                    backgroundColor:
                      COLORS[index % COLORS.length],
                  }}
                />

                <span className="flex-1 text-slate-300">
                  {item.name}
                </span>

                <span className="text-slate-400">
                  {item.percentage}%
                </span>

                <span className="font-medium">
                  {formatMoney(item.value)}
                </span>

              </div>

            ))}

          </div>

        </>

      )}

    </section>
  )
}