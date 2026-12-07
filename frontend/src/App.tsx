import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import { AuthProvider } from './context/AuthProvider'

import AuthPage from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import PlaceholderPage from './pages/PlaceholderPage'

import ProtectedRoute from './components/ProtectedRoute'
import AppLayout from './layouts/AppLayout'

function App() {
  return (
    <BrowserRouter>

      <AuthProvider>

        <Routes>

          <Route
            path="/"
            element={
              <Navigate to="/dashboard" replace />
            }
          />

          <Route
            path="/login"
            element={
              <AuthPage key="login" mode="login" />
            }
          />

          <Route
            path="/register"
            element={
              <AuthPage
                key="register"
                mode="register"
              />
            }
          />

          <Route element={<ProtectedRoute />}>

            <Route element={<AppLayout />}>

              <Route
                path="/dashboard"
                element={<DashboardPage />}
              />

              <Route
                path="/transactions"
                element={
                  <PlaceholderPage title="Transactions" />
                }
              />

              <Route
                path="/categories"
                element={
                  <PlaceholderPage title="Categories" />
                }
              />

              <Route
                path="/budgets"
                element={
                  <PlaceholderPage title="Budgets" />
                }
              />

              <Route
                path="/analytics"
                element={
                  <PlaceholderPage title="Analytics" />
                }
              />

            </Route>

          </Route>

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>

      </AuthProvider>

    </BrowserRouter>
  )
}

export default App