import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded'
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import { useNavigate } from '@tanstack/react-router'

const modules = [
  {
    title: 'Almacén',
    description: 'Control de existencias, valorización, ubicaciones y movimientos de inventario.',
    to: '/almacen',
    icon: <Inventory2RoundedIcon color="primary" />,
  },
  {
    title: 'Ventas',
    description: 'Gestión de pedidos, estados comerciales, totales y validación de stock.',
    to: '/ventas',
    icon: <ReceiptLongRoundedIcon color="primary" />,
  },
  {
    title: 'Clientes',
    description: 'Cartera de hospitales, clínicas, laboratorios y distribuidores.',
    to: '/clientes',
    icon: <GroupsRoundedIcon color="primary" />,
  },
]

export function ModuleShortcuts() {
  const navigate = useNavigate()
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
      {modules.map((module) => (
        <Paper key={module.to} sx={{ p: 2.2, display: 'flex', flexDirection: 'column', gap: 1.2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {module.icon}
            <Typography variant="h6">{module.title}</Typography>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ minHeight: 42 }}>
            {module.description}
          </Typography>
          <Box>
            <Button variant="outlined" onClick={() => navigate({ href: module.to })}>Abrir módulo</Button>
          </Box>
        </Paper>
      ))}
    </Box>
  )
}
