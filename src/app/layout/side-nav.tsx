import Box from '@mui/material/Box'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import List from '@mui/material/List'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import Typography from '@mui/material/Typography'
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded'
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded'
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded'
import MedicalServicesRoundedIcon from '@mui/icons-material/MedicalServicesRounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import { useNavigate, useRouterState } from '@tanstack/react-router'

export const drawerWidth = 264

const navItems = [
  { label: 'Panel general', to: '/', icon: <DashboardRoundedIcon fontSize="small" /> },
  { label: 'Almacén', to: '/almacen', icon: <Inventory2RoundedIcon fontSize="small" /> },
  { label: 'Ventas', to: '/ventas', icon: <ReceiptLongRoundedIcon fontSize="small" /> },
  { label: 'Clientes', to: '/clientes', icon: <GroupsRoundedIcon fontSize="small" /> },
]

export function SideNav() {
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (state) => state.location.pathname })

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' },
      }}
    >
      <Box sx={{ px: 2.5, py: 2.2, display: 'flex', alignItems: 'center', gap: 1.3 }}>
        <Box sx={{ width: 36, height: 36, borderRadius: 1.2, bgcolor: 'primary.main', color: '#07101d', display: 'grid', placeItems: 'center' }}>
          <MedicalServicesRoundedIcon />
        </Box>
        <Box>
          <Typography variant="subtitle1" sx={{ lineHeight: 1.1 }}>MedImport ERP</Typography>
          <Typography variant="caption" color="text.secondary">Control operativo</Typography>
        </Box>
      </Box>
      <Divider />
      <Box sx={{ px: 1.2, py: 1.5 }}>
        <Typography variant="caption" color="text.secondary" sx={{ px: 1.2, letterSpacing: 0.8 }}>
          MÓDULOS
        </Typography>
        <List disablePadding sx={{ mt: 0.7 }}>
          {navItems.map((item) => {
            const selected = item.to === '/' ? pathname === '/' : pathname.startsWith(item.to)
            return (
              <ListItemButton key={item.to} selected={selected} onClick={() => navigate({ href: item.to })}>
                <ListItemIcon sx={{ minWidth: 36, color: selected ? 'primary.light' : 'text.secondary' }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText primary={item.label} slotProps={{ primary: { sx: { fontSize: '0.9rem' } } }} />
              </ListItemButton>
            )
          })}
        </List>
      </Box>
      <Box sx={{ mt: 'auto', p: 2 }}>
        <Typography variant="caption" color="text.secondary">
          POC frontend · datos locales
        </Typography>
      </Box>
    </Drawer>
  )
}
