import {
  Wallet,
  TrendingUp,
  TrendingDown,
  ShieldCheck,
  Activity,
} from 'lucide-react'

function App() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-12">
      <div className="mx-auto max-w-5xl">

        <header className="mb-12 flex items-center gap-3">
          <div className="rounded-2xl bg-indigo-500 p-3">
            <Wallet size={28} className="text-white" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-white">
              FinTrack
            </h1>

            <p className="text-sm text-slate-400">
              Personal Finance Management
            </p>
          </div>
        </header>

        <section className="mb-10">
          <p className="mb-3 font-medium text-indigo-400">
            Welcome to FinTrack
          </p>

          <h2 className="mb-4 text-4xl font-bold tracking-tight text-white">
            Take control of your finances.
          </h2>

          <p className="max-w-xl text-slate-400">
            Track your income, manage expenses,
            set monthly budgets and explore
            your financial activity.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <FeatureCard
            icon={<TrendingUp className="text-emerald-400" />}
            title="Income"
            description="Track your earnings"
          />

          <FeatureCard
            icon={<TrendingDown className="text-rose-400" />}
            title="Expenses"
            description="Manage your spending"
          />

          <FeatureCard
            icon={<ShieldCheck className="text-indigo-400" />}
            title="Budgets"
            description="Control monthly limits"
          />

          <FeatureCard
            icon={<Activity className="text-cyan-400" />}
            title="Analytics"
            description="Explore financial insights"
          />

        </section>

        <footer className="mt-12 flex items-center gap-2 text-sm text-slate-500">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Frontend development environment
        </footer>

      </div>
    </main>
  )
}

type FeatureCardProps = {
  icon: React.ReactNode
  title: string
  description: string
}

function FeatureCard({
  icon,
  title,
  description,
}: FeatureCardProps) {
  return (
    <article className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
      <div className="mb-4">{icon}</div>

      <h3 className="mb-2 font-semibold text-white">
        {title}
      </h3>

      <p className="text-sm text-slate-400">
        {description}
      </p>
    </article>
  )
}

export default App