import { createContext } from 'react'
import type { AuthUser } from '../services/auth.service'

export type AuthContextValue = {
  user: AuthUser | null
  isAuthenticated: boolean
  signIn: (email: string, password: string) => Promise<AuthUser>
  signOut: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
