export type UserRole = 'coach' | 'client'

export interface AuthUser {
  readonly id: string
  readonly fullName: string
  readonly email: string
  readonly role: UserRole
  readonly isActive: boolean
  readonly mustChangePassword: boolean
}

export type AuthState =
  | { readonly status: 'pending'; readonly user: null }
  | { readonly status: 'authenticated'; readonly user: AuthUser; readonly accessToken: string }
  | { readonly status: 'unauthenticated'; readonly user: null; readonly accessToken: null }

export interface AuthSource {
  readonly state: AuthState
  login(email: string, password: string): Promise<AuthUser>
  logout(): Promise<void>
  refreshSession(): Promise<boolean>
}
