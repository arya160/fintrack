import {
  useEffect,
  useState,
} from 'react'

import type { ReactNode } from 'react'

import { AuthContext } from './auth-context'
import { TOKEN_KEY } from '../api/client'
import * as authApi from '../api/auth'

import type {
  User,
  LoginCredentials,
  RegisterCredentials,
} from '../types/auth'

export function AuthProvider({
  children,
}: {
  children: ReactNode
}) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    function handleUnauthorized() {
      setUser(null)
    }

    window.addEventListener(
      'fintrack:unauthorized',
      handleUnauthorized,
    )

    async function initialize() {
      try {
        const token =
          sessionStorage.getItem(TOKEN_KEY)

        if (token) {
          const currentUser = await authApi.getMe()

          if (active) {
            setUser(currentUser)
          }
        }
      } catch {
        if (active) {
          sessionStorage.removeItem(TOKEN_KEY)
          setUser(null)
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void initialize()

    return () => {
      active = false

      window.removeEventListener(
        'fintrack:unauthorized',
        handleUnauthorized,
      )
    }
  }, [])

  async function login(data: LoginCredentials) {
    const token = await authApi.login(data)

    sessionStorage.setItem(
      TOKEN_KEY,
      token.access_token,
    )

    try {
      const currentUser = await authApi.getMe()
      setUser(currentUser)
    } catch (error) {
      sessionStorage.removeItem(TOKEN_KEY)
      setUser(null)
      throw error
    }
  }

  async function register(
    data: RegisterCredentials
  ) {
    await authApi.register(data)
    await login(data)
  }

  function logout() {
    sessionStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}