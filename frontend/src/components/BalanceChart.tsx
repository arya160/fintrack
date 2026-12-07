import {
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import type {
  DailyStatistics,
} from '../types/finance'

import {
  formatMoney,
  formatDate,
} from '../utils/format'

export default function BalanceChart({
  statistics,
}: {
  statistics: DailyStatistics[]
}) {
  const data = statistics.map((item) => ({
    date: item.date,
    balance: Number(item.balance),
  }))

  return (
    <section className="min-w-0 rounded-2xl border border-slate-800 bg-slate-900 p-6">

      <h2 className="font-semibold">
        Balance over time
      </h2>

      <p className="mb-6 mt-1 text-sm text-slate-400">
        Track how your balance changes over
        the selected period.
      </p>

      {data.length === 0 ? (

        <div className="flex h-72 items-center justify-center text-sm text-slate-400">
          No balance data available.
        </div>

      ) : (

        <div className="h-72 w-full">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <AreaChart
              data={data}
              margin={{
                top: 10,
                right: 10,
                left: 10,
                bottom: 0,
              }}
            >

              <defs>
                <linearGradient
                  id="balanceGradient"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#818cf8"
                    stopOpacity={0.35}
                  />

                  <stop
                    offset="100%"
                    stopColor="#818cf8"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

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
                itemStyle={{
                  color: '#818cf8',
                }}
              />

              <Area
                type="linear"
                dataKey="balance"
                name="Balance"
                stroke="#818cf8"
                strokeWidth={2.5}
                fill="url(#balanceGradient)"
                baseValue={0}
                dot={data.length <= 15}
              />

            </AreaChart>

          </ResponsiveContainer>

        </div>

      )}

    </section>
  )
}