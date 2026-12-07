import { Wallet, LogOut, CheckCircle } from 'lucide-react'

import { useAuth } from '../hooks/useAuth'

export default function DashboardPage() {
  const { user, logout } = useAuth()

  return (
    <main className="min-h-screen bg-slate-950 p-8">

      <div className="mx-auto max-w-5xl">

        <header className="mb-10 flex items-center justify-between">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-indigo-600 p-3">
              <Wallet />
            </div>

            <h1 className="text-2xl font-bold">
              FinTrack
            </h1>

          </div>

          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-xl border border-slate-700 px-4 py-2 hover:bg-slate-800"
          >
            <LogOut size={18} />
            Sign out
          </button>

        </header>

        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-8">

          <CheckCircle
            size={32}
            className="mb-4 text-emerald-400"
          />

          <h2 className="mb-2 text-2xl font-bold">
            Welcome to your dashboard!
          </h2>

          <p className="text-slate-400">
            Signed in as {user?.email}
          </p>

          <p className="mt-4 text-sm text-emerald-400">
            Authentication successful
          </p>

        </section>

      </div>

    </main>
  )
}