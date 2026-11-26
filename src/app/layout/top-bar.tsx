import AppBar from '@mui/material/AppBar'
import Avatar from '@mui/material/Avatar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Snackbar from '@mui/material/Snackbar'
import Toolbar from '@mui/material/Toolbar'
import Typography from '@mui/material/Typography'
import Alert from '@mui/material/Alert'
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded'
import RestartAltRoundedIcon from '@mui/icons-material/RestartAltRounded'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate, useRouterState } from '@tanstack/react-router'
import { useState } from 'react'
import { useAuth } from '../../features/auth/store/use-auth'
import { resetMockData } from '../../shared/lib/mock-database'
import { ConfirmDialog } from '../../shared/components/confirm-dialog'

const titles: Record<string, string> = {
  '/': 'Panel general',
  '/almacen': 'Almacén',
  '/ventas': 'Ventas',
  '/clientes': 'Clientes',
}

export function TopBar() {
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null)
  const [resetOpen, setResetOpen] = useState(false)
  const [feedback, setFeedback] = useState('')

  const title = titles[pathname] ?? 'MedImport ERP'

  const handleReset = () => {
    resetMockData()
    void queryClient.invalidateQueries()
    setResetOpen(false)
    setFeedback('Datos demo restaurados desde los JSON semilla')
  }

  const handleLogout = () => {
    signOut()
    setMenuAnchor(null)
    void navigate({ href: '/login', replace: true })
  }

  return (
    <>
      <AppBar position="sticky" elevation={0}>
        <Toolbar sx={{ minHeight: 58, px: 3, gap: 2 }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="subtitle1">{title}</Typography>
            <Typography variant="caption" color="text.secondary">
              Gestión interna · inventario, ventas y clientes
            </Typography>
          </Box>
          <Box sx={{ flexGrow: 1 }} />
          <Button startIcon={<RestartAltRoundedIcon />} color="inherit" onClick={() => setResetOpen(true)}>
            Reset demo
          </Button>
          <IconButton onClick={(event) => setMenuAnchor(event.currentTarget)} sx={{ ml: 0.5 }}>
            <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.main', color: '#07101d', fontSize: 14 }}>
              {user?.avatarInitials ?? 'US'}
            </Avatar>
          </IconButton>
          <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}>
            <Box sx={{ px: 2, py: 1 }}>
              <Typography variant="body2">{user?.name}</Typography>
              <Typography variant="caption" color="text.secondary">{user?.role}</Typography>
            </Box>
            <MenuItem onClick={handleLogout}>
              <LogoutRoundedIcon fontSize="small" style={{ marginRight: 8 }} /> Cerrar sesión
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>
      <ConfirmDialog
        open={resetOpen}
        title="Restaurar datos demo"
        description="Se descartarán los cambios locales y se volverá a cargar la información inicial de los archivos JSON."
        confirmLabel="Restaurar"
        onClose={() => setResetOpen(false)}
        onConfirm={handleReset}
      />
      <Snackbar open={Boolean(feedback)} autoHideDuration={3500} onClose={() => setFeedback('')} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert severity="success" variant="filled" onClose={() => setFeedback('')}>{feedback}</Alert>
      </Snackbar>
    </>
  )
}
