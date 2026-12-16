import { useContext } from 'react'
import { AuthContext } from './AuthContext'
import type { AuthSource } from './types'

export function useAuth(): AuthSource {
  return useContext(AuthContext)
}
