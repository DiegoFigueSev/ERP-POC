import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { AuthUser } from '../services/auth.service'
import { authenticate, getCurrentUser, logout } from '../services/auth.service'
import { AuthContext } from './auth-context-definition'
import type { AuthContextValue } from './auth-context-definition'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser())

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      signIn: async (email, password) => {
        const nextUser = await authenticate(email, password)
        setUser(nextUser)
        return nextUser
      },
      signOut: () => {
        logout()
        setUser(null)
      },
    }),
    [user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
