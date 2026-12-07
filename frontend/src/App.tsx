
import { lazy, Suspense } from 'react'

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import { AuthProvider } from './context/AuthProvider'
import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './layouts/AppLayout'

const AuthPage = lazy(() => import('./pages/AuthPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const TransactionsPage = lazy(() => import('./pages/TransactionsPage'))
const CategoriesPage = lazy(() => import('./pages/CategoriesPage'))
const BudgetsPage = lazy(() => import('./pages/BudgetsPage'))
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage'))

function PageLoader() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-indigo-500" />

      <p className="text-sm text-slate-400">
        Loading...
      </p>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route
              path="/"
              element={<Navigate to="/dashboard" replace />}
            />

            <Route
              path="/login"
              element={<AuthPage key="login" mode="login" />}
            />

            <Route
              path="/register"
              element={<AuthPage key="register" mode="register" />}
            />

            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route
                  path="/dashboard"
                  element={<DashboardPage />}
                />

                <Route
                  path="/transactions"
                  element={<TransactionsPage />}
                />

                <Route
                  path="/categories"
                  element={<CategoriesPage />}
                />

                <Route
                  path="/budgets"
                  element={<BudgetsPage />}
                />

                <Route
                  path="/analytics"
                  element={<AnalyticsPage />}
                />
              </Route>
            </Route>

            <Route
              path="*"
              element={<Navigate to="/" replace />}
            />
          </Routes>
        </Suspense>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
