import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  CalendarDays,
  Search,
} from 'lucide-react'

import {
  toDateString,
  getCurrentMonthRange,
} from '../utils/dateRange'

import type {
  DateRange,
} from '../utils/dateRange'

interface AnalyticsFiltersProps {
  initialRange: DateRange
  onApply: (range: DateRange) => void
  loading: boolean
}

export default function AnalyticsFilters({
  initialRange,
  onApply,
  loading,
}: AnalyticsFiltersProps) {
  const [dateFrom, setDateFrom] = useState(
    initialRange.dateFrom,
  )

  const [dateTo, setDateTo] = useState(
    initialRange.dateTo,
  )

  const [error, setError] = useState('')

  function applyRange(range: DateRange) {
    setDateFrom(range.dateFrom)
    setDateTo(range.dateTo)
    setError('')
    onApply(range)
  }

  function selectPreset(
    preset: 'current' | 'previous' | '30days',
  ) {
    const today = new Date()

    if (preset === 'current') {
      applyRange(getCurrentMonthRange())
      return
    }

    if (preset === 'previous') {
      applyRange({
        dateFrom: toDateString(
          new Date(
            today.getFullYear(),
            today.getMonth() - 1,
            1,
          ),
        ),
        dateTo: toDateString(
          new Date(
            today.getFullYear(),
            today.getMonth(),
            0,
          ),
        ),
      })

      return
    }

    const start = new Date(today)
    start.setDate(start.getDate() - 29)

    applyRange({
      dateFrom: toDateString(start),
      dateTo: toDateString(today),
    })
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault()
    setError('')

    if (!dateFrom || !dateTo) {
      setError('Select both dates.')
      return
    }

    if (dateFrom > dateTo) {
      setError(
        'Start date cannot be after end date.',
      )
      return
    }

    const days =
      (
        Date.parse(dateTo) -
        Date.parse(dateFrom)
      ) / 86400000 + 1

    if (days > 366) {
      setError(
        'Date range cannot exceed 366 days.',
      )
      return
    }

    onApply({ dateFrom, dateTo })
  }

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

      <h2 className="mb-5 flex items-center gap-2 font-semibold">
        <CalendarDays
          size={20}
          className="text-indigo-400"
        />
        Report period
      </h2>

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

        <div className="grid gap-4 sm:grid-cols-2">

          <div>
            <label
              htmlFor="analytics-date-from"
              className="mb-2 block text-sm text-slate-400"
            >
              From date
            </label>

            <input
              id="analytics-date-from"
              type="date"
              value={dateFrom}
              onChange={(event) =>
                setDateFrom(event.target.value)
              }
              required
              disabled={loading}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label
              htmlFor="analytics-date-to"
              className="mb-2 block text-sm text-slate-400"
            >
              To date
            </label>

            <input
              id="analytics-date-to"
              type="date"
              value={dateTo}
              onChange={(event) =>
                setDateTo(event.target.value)
              }
              required
              disabled={loading}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 outline-none focus:border-indigo-500"
            />
          </div>

        </div>

        <div className="flex flex-wrap items-center gap-3">

          {([
            ['current', 'This month'],
            ['previous', 'Last month'],
            ['30days', 'Last 30 days'],
          ] as const).map(([value, label]) => (

            <button
              key={value}
              type="button"
              disabled={loading}
              onClick={() => selectPreset(value)}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
            >
              {label}
            </button>

          ))}

          <button
            type="submit"
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium hover:bg-indigo-500 disabled:opacity-50 sm:ml-auto"
          >
            <Search size={17} />
            Generate report
          </button>

        </div>

      </form>

    </section>
  )
}