import usersSeed from '../../../../data/users.json'
import { mockRequest } from '../../../shared/lib/mock-api'

export type DemoUser = {
  id: string
  email: string
  password: string
  name: string
  role: string
  avatarInitials: string
}

export type AuthUser = Omit<DemoUser, 'password'>

const authStorageKey = 'erp-poc:v1:auth-user'

function sanitizeUser(user: DemoUser): AuthUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    avatarInitials: user.avatarInitials,
  }
}

export function getCurrentUser(): AuthUser | null {
  const stored = window.localStorage.getItem(authStorageKey)
  if (!stored) return null
  try {
    return JSON.parse(stored) as AuthUser
  } catch {
    window.localStorage.removeItem(authStorageKey)
    return null
  }
}

export function isAuthenticated() {
  return Boolean(getCurrentUser())
}

export async function authenticate(email: string, password: string) {
  return mockRequest(() => {
    const users = usersSeed as DemoUser[]
    const user = users.find(
      (candidate) => candidate.email.toLowerCase() === email.toLowerCase() && candidate.password === password,
    )
    if (!user) throw new Error('Credenciales inválidas')
    const safeUser = sanitizeUser(user)
    window.localStorage.setItem(authStorageKey, JSON.stringify(safeUser))
    return safeUser
  }, 360)
}

export function logout() {
  window.localStorage.removeItem(authStorageKey)
}
