import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import MedicalServicesRoundedIcon from '@mui/icons-material/MedicalServicesRounded'
import { LoginForm } from '../components/login-form'

export function LoginPage() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.05fr 1fr' }, bgcolor: 'background.default' }}>
      <Box sx={{ display: { xs: 'none', lg: 'flex' }, flexDirection: 'column', justifyContent: 'center', px: 8, bgcolor: '#0d1728', borderRight: 1, borderColor: 'divider' }}>
        <Box sx={{ width: 54, height: 54, borderRadius: 1.5, bgcolor: 'primary.main', color: '#07101d', display: 'grid', placeItems: 'center', mb: 3 }}>
          <MedicalServicesRoundedIcon fontSize="large" />
        </Box>
        <Typography variant="h4" sx={{ maxWidth: 520 }}>
          Plataforma de control para importación y distribución médica
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mt: 2, maxWidth: 540 }}>
          Gestión centralizada de almacén, pedidos comerciales y cartera de clientes con una experiencia operativa sobria y eficiente.
        </Typography>
      </Box>
      <Box sx={{ display: 'grid', placeItems: 'center', p: 3 }}>
        <LoginForm />
      </Box>
    </Box>
  )
}
