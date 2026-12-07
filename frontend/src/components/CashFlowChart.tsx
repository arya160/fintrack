import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

import type {
  DailyStatistics,
} from '../types/finance'

import {
  formatMoney,
  formatDate,
} from '../utils/format'

export default function CashFlowChart({
  statistics,
}: {
  statistics: DailyStatistics[]
}) {
  const data = statistics.map((item) => ({
    date: item.date,
    income: Number(item.income),
    expenses: Number(item.expenses),
  }))

  const hasActivity = data.some(
    (item) =>
      item.income !== 0 ||
      item.expenses !== 0,
  )

  return (
    <section className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900 p-6">

      <h2 className="font-semibold">
        Income & expenses
      </h2>

      <p className="mb-6 mt-1 text-sm text-slate-400">
        Compare your daily income and spending.
      </p>

      {!hasActivity ? (

        <div className="flex h-72 items-center justify-center text-sm text-slate-400">
          No financial activity for this period.
        </div>

      ) : (

        <div className="h-72 w-full">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <BarChart
              data={data}
              margin={{
                top: 10,
                right: 10,
                left: 10,
                bottom: 0,
              }}
            >

              <CartesianGrid
                stroke="#334155"
                strokeDasharray="3 3"
                vertical={false}
              />

              <XAxis
                dataKey="date"
                tickFormatter={(value) =>
                  formatDate(String(value))
                }
                tick={{
                  fill: '#94a3b8',
                  fontSize: 11,
                }}
                minTickGap={35}
                axisLine={false}
                tickLine={false}
              />

              <YAxis
                tick={{
                  fill: '#94a3b8',
                  fontSize: 11,
                }}
                tickFormatter={(value) =>
                  Number(value).toLocaleString(
                    'en-US',
                    {
                      notation: 'compact',
                    },
                  )
                }
                axisLine={false}
                tickLine={false}
              />

              <Tooltip
                labelFormatter={(value) =>
                  formatDate(String(value))
                }
                formatter={(value) =>
                  formatMoney(Number(value ?? 0))
                }
                contentStyle={{
                  backgroundColor: '#1e293b',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  color: '#f8fafc',
                }}
                cursor={{
                  fill: '#334155',
                  opacity: 0.3,
                }}
              />

              <Legend />

              <Bar
                dataKey="income"
                name="Income"
                fill="#10b981"
                radius={[4, 4, 0, 0]}
                maxBarSize={32}
              />

              <Bar
                dataKey="expenses"
                name="Expenses"
                fill="#f43f5e"
                radius={[4, 4, 0, 0]}
                maxBarSize={32}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

      )}

    </section>
  )
}