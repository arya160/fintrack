import api from './client'

import type {
  User,
  LoginCredentials,
  RegisterCredentials,
  TokenResponse,
} from '../types/auth'

export async function login(
  credentials: LoginCredentials
): Promise<TokenResponse> {
  const formData = new URLSearchParams()

  formData.append('username', credentials.email)
  formData.append('password', credentials.password)
  formData.append('grant_type', 'password')

  const response = await api.post<TokenResponse>(
    '/auth/login',
    formData,
    {
      headers: {
        'Content-Type':
          'application/x-www-form-urlencoded',
      },
    },
  )

  return response.data
}

export async function register(
  credentials: RegisterCredentials
): Promise<User> {
  const response = await api.post<User>(
    '/auth/register',
    credentials,
  )

  return response.data
}

export async function getMe(): Promise<User> {
  const response = await api.get<User>('/auth/me')

  return response.data
}