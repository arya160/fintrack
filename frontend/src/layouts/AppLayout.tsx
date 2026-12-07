import { useState } from 'react'

import {
  Wallet,
  LayoutDashboard,
  ArrowLeftRight,
  Tags,
  ChartNoAxesCombined,
  LogOut,
  Menu,
  X,
  CircleUserRound,
} from 'lucide-react'

import {
  NavLink,
  Outlet,
} from 'react-router-dom'

import { useAuth } from '../hooks/useAuth'

const navigation = [
  {
    name: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    name: 'Transactions',
    path: '/transactions',
    icon: ArrowLeftRight,
  },
  {
    name: 'Categories',
    path: '/categories',
    icon: Tags,
  },
  {
    name: 'Budgets',
    path: '/budgets',
    icon: Wallet,
  },
  {
    name: 'Analytics',
    path: '/analytics',
    icon: ChartNoAxesCombined,
  },
]

export default function AppLayout() {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-950">

      {menuOpen && (
        <button
          aria-label="Close navigation"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-800 bg-slate-900 transition-transform lg:translate-x-0 ${
          menuOpen
            ? 'translate-x-0'
            : '-translate-x-full'
        }`}
      >

        <div className="flex items-center gap-3 border-b border-slate-800 px-6 py-7">

          <div className="rounded-xl bg-indigo-600 p-3">
            <Wallet size={24} />
          </div>

          <div>
            <h1 className="text-xl font-bold">
              FinTrack
            </h1>

            <p className="text-xs text-slate-400">
              Personal Finance
            </p>
          </div>

          <button
            onClick={() => setMenuOpen(false)}
            aria-label="Close menu"
            className="ml-auto text-slate-400 lg:hidden"
          >
            <X size={20} />
          </button>

        </div>

        <nav className="flex-1 space-y-2 p-4">

          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-slate-500">
            Workspace
          </p>

          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-500/15 text-indigo-300'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <item.icon size={20} />
              {item.name}
            </NavLink>
          ))}

        </nav>

        <div className="border-t border-slate-800 p-4">

          <div className="mb-4 flex items-center gap-3 px-2">

            <CircleUserRound
              size={32}
              className="shrink-0 text-slate-400"
            />

            <div className="min-w-0">
              <p className="text-sm font-medium">
                Personal account
              </p>

              <p className="truncate text-xs text-slate-400">
                {user?.email}
              </p>
            </div>

          </div>

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-rose-400"
          >
            <LogOut size={20} />
            Sign out
          </button>

        </div>

      </aside>

      <div className="lg:ml-64">

        <header className="flex items-center gap-3 border-b border-slate-800 px-6 py-4 lg:hidden">

          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
          >
            <Menu size={24} />
          </button>

          <span className="font-bold">
            FinTrack
          </span>

        </header>

        <main className="mx-auto max-w-7xl p-4 sm:p-8">
          <Outlet />
        </main>

      </div>

    </div>
  )
}