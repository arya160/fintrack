import { useState } from 'react'
import type { FormEvent } from 'react'

import {
  Wallet,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
} from 'lucide-react'

import { Link, Navigate, useNavigate } from 'react-router-dom'

import { useAuth } from '../hooks/useAuth'
import { getErrorMessage } from '../utils/errors'

interface AuthPageProps {
  mode: 'login' | 'register'
}

export default function AuthPage({
  mode,
}: AuthPageProps) {
  const isRegister = mode === 'register'

  const { user, login, register } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] =
    useState(false)

  const [error, setError] = useState('')
  const [submitting, setSubmitting] =
    useState(false)

  if (user) {
    return <Navigate to="/dashboard" replace />
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault()

    setError('')
    setSubmitting(true)

    try {
      if (isRegister) {
        await register({ email, password })
      } else {
        await login({ email, password })
      }

      navigate('/dashboard', { replace: true })
    } catch (error) {
      setError(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">

      <div className="w-full max-w-md">

        <div className="mb-8 text-center">

          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-500">
            <Wallet size={32} />
          </div>

          <h1 className="text-3xl font-bold">
            FinTrack
          </h1>

          <p className="mt-2 text-slate-400">
            Your money. Your control.
          </p>

        </div>

        <section className="rounded-3xl border border-slate-800 bg-slate-900 p-8">

          <h2 className="text-2xl font-bold">
            {isRegister
              ? 'Create your account'
              : 'Welcome back'}
          </h2>

          <p className="mb-6 mt-2 text-sm text-slate-400">
            {isRegister
              ? 'Start managing your personal finances.'
              : 'Sign in to manage your finances.'}
          </p>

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

            <div>

              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium"
              >
                Email address
              </label>

              <div className="relative">

                <Mail
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-500"
                />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  autoComplete="email"
                  placeholder="you@example.com"
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 outline-none focus:border-indigo-500"
                />

              </div>

            </div>

            <div>

              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium"
              >
                Password
              </label>

              <div className="relative">

                <Lock
                  size={18}
                  className="absolute left-3 top-3.5 text-slate-500"
                />

                <input
                  id="password"
                  type={
                    showPassword
                      ? 'text'
                      : 'password'
                  }
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  autoComplete={
                    isRegister
                      ? 'new-password'
                      : 'current-password'
                  }
                  placeholder="Enter your password"
                  required
                  minLength={isRegister ? 8 : undefined}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-12 outline-none focus:border-indigo-500"
                />

                <button
                  type="button"
                  aria-label={
                    showPassword
                      ? 'Hide password'
                      : 'Show password'
                  }
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  className="absolute right-3 top-3.5 text-slate-500 hover:text-white"
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>

              </div>

            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 font-semibold transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {submitting ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <>
                  {isRegister
                    ? 'Create account'
                    : 'Sign in'}
                  <ArrowRight size={18} />
                </>
              )}
            </button>

          </form>

          <div className="mt-6 text-center text-sm text-slate-400">

            {isRegister
              ? 'Already have an account? '
              : "Don't have an account? "}

            <Link
              to={isRegister ? '/login' : '/register'}
              className="font-medium text-indigo-400 hover:text-indigo-300"
            >
              {isRegister
                ? 'Sign in'
                : 'Create account'}
            </Link>

          </div>

        </section>

        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-500">
          <ShieldCheck size={16} />
          Your personal finance space
        </div>

      </div>

    </main>
  )
}