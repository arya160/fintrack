export interface User {
  id: number
  email: string
  created_at: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  email: string
  password: string
}

export interface TokenResponse {
  access_token: string
  token_type: string
}