import { Navigate, Outlet } from 'react-router-dom'
import { LoaderCircle } from 'lucide-react'

import { useAuth } from '../hooks/useAuth'

export default function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <LoaderCircle
          size={32}
          className="animate-spin text-indigo-400"
        />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}