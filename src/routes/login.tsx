import { createFileRoute } from '@tanstack/react-router'
import { LoginPage } from '../features/auth/pages/login-page'

export const Route = createFileRoute('/login')({
  validateSearch: (search) => ({
    redirect: typeof search.redirect === 'string' ? search.redirect : undefined,
  }),
  component: LoginPage,
})
