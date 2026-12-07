import type { LucideIcon } from 'lucide-react'

interface StatCardProps {
  title: string
  value: string
  icon: LucideIcon
  variant?: 'default' | 'income' | 'expense'
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  variant = 'default',
}: StatCardProps) {
  const colors = {
    default: 'bg-indigo-500/10 text-indigo-400',
    income: 'bg-emerald-500/10 text-emerald-400',
    expense: 'bg-rose-500/10 text-rose-400',
  }

  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">

      <div className="mb-5 flex items-center justify-between">

        <p className="text-sm text-slate-400">
          {title}
        </p>

        <div className={`rounded-xl p-3 ${colors[variant]}`}>
          <Icon size={22} />
        </div>

      </div>

      <p className="break-words text-2xl font-bold tracking-tight text-white">
        {value}
      </p>

    </article>
  )
}