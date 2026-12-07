import { createContext } from 'react'

import type {
  User,
  LoginCredentials,
  RegisterCredentials,
} from '../types/auth'

export interface AuthContextValue {
  user: User | null
  loading: boolean
  login: (data: LoginCredentials) => Promise<void>
  register: (data: RegisterCredentials) => Promise<void>
  logout: () => void
}

export const AuthContext =
  createContext<AuthContextValue | undefined>(
    undefined
  )