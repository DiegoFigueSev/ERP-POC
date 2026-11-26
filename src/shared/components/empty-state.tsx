import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded'

type EmptyStateProps = {
  title?: string
  description?: string
}

export function EmptyState({
  title = 'Sin resultados',
  description = 'No se encontraron registros con los filtros aplicados.',
}: EmptyStateProps) {
  return (
    <Box sx={{ py: 6, textAlign: 'center', color: 'text.secondary' }}>
      <SearchOffRoundedIcon sx={{ fontSize: 36, mb: 1, opacity: 0.65 }} />
      <Typography variant="subtitle1" color="text.primary">{title}</Typography>
      <Typography variant="body2">{description}</Typography>
    </Box>
  )
}
