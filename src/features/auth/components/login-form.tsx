import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useForm } from '@tanstack/react-form'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useState } from 'react'
import { firstZodError } from '../../../shared/lib/validation'
import { loginSchema } from '../schemas/login.schema'
import { useAuth } from '../store/use-auth'

export function LoginForm() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const search = useSearch({ strict: false }) as { redirect?: string }
  const [error, setError] = useState('')

  const form = useForm({
    defaultValues: {
      email: 'demo@medimport.local',
      password: 'demo123',
    },
    onSubmit: async ({ value }) => {
      setError('')
      const parsed = loginSchema.safeParse(value)
      if (!parsed.success) {
        setError(firstZodError(parsed.error))
        return
      }
      try {
        await signIn(parsed.data.email, parsed.data.password)
        await navigate({ href: search.redirect ?? '/', replace: true })
      } catch (submitError) {
        setError(submitError instanceof Error ? submitError.message : 'No fue posible iniciar sesión')
      }
    },
  })

  return (
    <Paper sx={{ width: '100%', maxWidth: 430, p: 4 }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5">Acceso al sistema</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.8 }}>
          Ingrese con las credenciales demo para revisar el flujo del ERP.
        </Typography>
      </Box>
      {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
      <Box
        component="form"
        onSubmit={(event) => {
          event.preventDefault()
          event.stopPropagation()
          void form.handleSubmit()
        }}
        sx={{ display: 'grid', gap: 2 }}
      >
        <form.Field name="email">
          {(field) => (
            <TextField
              label="Email"
              type="email"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              fullWidth
              autoComplete="email"
            />
          )}
        </form.Field>
        <form.Field name="password">
          {(field) => (
            <TextField
              label="Contraseña"
              type="password"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
              fullWidth
              autoComplete="current-password"
            />
          )}
        </form.Field>
        <form.Subscribe selector={(state) => state.isSubmitting}>
          {(isSubmitting) => (
            <Button type="submit" variant="contained" size="large" disabled={isSubmitting} sx={{ mt: 0.5 }}>
              {isSubmitting ? 'Validando…' : 'Ingresar'}
            </Button>
          )}
        </form.Subscribe>
      </Box>
      <Box sx={{ mt: 3, p: 1.5, bgcolor: 'rgba(83,159,229,0.08)', borderRadius: 1 }}>
        <Typography variant="caption" color="text.secondary">
          Demo: demo@medimport.local / demo123
        </Typography>
      </Box>
    </Paper>
  )
}
